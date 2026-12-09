// Class lists (with student names) are encrypted in the browser before they
// are saved, using a key made from the teacher's password. The server only
// stores the encrypted text, so it never sees names. The key is kept on each
// signed-in device so the teacher doesn't have to type the password again.
// If the password is forgotten, the saved lists can't be read.
const KEY_STORAGE = "mma_teacher_key_v1";

const toB64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export async function deriveKey(password: string, encSalt: string): Promise<string> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: fromB64(encSalt), iterations: 310_000 },
    base,
    256,
  );
  return toB64(bits);
}

export function rememberKey(username: string, key: string) {
  localStorage.setItem(KEY_STORAGE, JSON.stringify({ username, key }));
}

export function storedKey(username: string): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_STORAGE) ?? "null");
    return saved?.username === username ? saved.key : null;
  } catch {
    return null;
  }
}

export function forgetKey() {
  localStorage.removeItem(KEY_STORAGE);
}

const aesKey = (key: string) => crypto.subtle.importKey("raw", fromB64(key), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function encrypt(key: string, value: unknown): Promise<{ iv: string; data: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(key), new TextEncoder().encode(JSON.stringify(value)));
  return { iv: toB64(iv), data: toB64(data) };
}

export async function decrypt<T>(key: string, vault: { iv: string; data: string }): Promise<T> {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(vault.iv) }, await aesKey(key), fromB64(vault.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
