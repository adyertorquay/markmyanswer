"use client";

import { useState } from "react";
import { decrypt, deriveKey, encrypt, rememberKey, storedKey } from "./vaultCrypto";

type Mode = "signin" | "signup" | "reset";

const ENDPOINT: Record<Mode, string> = {
  signin: "/api/teacher/login",
  signup: "/api/teacher/signup",
  reset: "/api/teacher/reset",
};

// After a password reset, re-lock the saved class lists with the new
// password. That needs the old key, which this device keeps if it was
// signed in before. Without it the lists can't be read, so start empty.
async function relockVault(username: string, oldKey: string | null, newKey: string): Promise<boolean> {
  const res = await fetch("/api/teacher/vault", { cache: "no-store" });
  const { vault } = await res.json();
  let data: unknown = { classes: [], questions: [] };
  let kept = !vault;
  if (vault && oldKey) {
    try {
      data = await decrypt(oldKey, vault);
      kept = true;
    } catch {
      // Old key doesn't fit: lists are lost.
    }
  }
  await fetch("/api/teacher/vault", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(await encrypt(newKey, data)),
  });
  return kept;
}

export default function TeacherLogin() {
  const [mode, setMode] = useState<Mode>("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const name = username.trim().toLowerCase();
      const oldKey = storedKey(name);
      const res = await fetch(ENDPOINT[mode], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signin" ? { username: name, password } : { username: name, password, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "That didn't work. Please try again.");
        return;
      }
      // The key that unlocks this teacher's class lists, made from their password.
      const key = await deriveKey(password, data.encSalt);
      if (mode === "reset" && !(await relockVault(data.username, oldKey, key))) {
        alert("Your password has been changed. Your saved class lists were locked with the old password, so please import them again.");
      }
      rememberKey(data.username, key);
      window.location.reload();
    } catch {
      setError("Couldn't reach MarkMyAnswer. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const choose = (m: Mode) => {
    setMode(m);
    setError(null);
  };
  const needsCode = mode !== "signin";
  return (
    <main className="page">
      <form className="card" onSubmit={submit}>
        <h1 className="teacher-title">Teacher mode</h1>
        <p className="hint">Scan a student&apos;s QR code, photograph their answer, and print the feedback on a label.</p>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "tab active" : "tab"} onClick={() => choose("signin")}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "tab active" : "tab"} onClick={() => choose("signup")}>Create account</button>
        </div>
        {mode === "reset" && <h2>Set a new password</h2>}
        {needsCode && (
          <label className="field">
            <span>School sign-up code</span>
            <input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
        )}
        <label className="field">
          <span>Username</span>
          <input type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          <span>{mode === "reset" ? "New password" : "Password"}</span>
          <input
            type={show ? "text" : "password"}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="show-password">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password
        </label>
        {mode === "signup" && (
          <p className="hint">
            Your password also locks your class lists, so choose one that&apos;s hard to guess. If your browser offers a
            &ldquo;strong password&rdquo;, it saves it for you, so use the same browser to sign in.
          </p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy || !username || !password || (needsCode && !code)}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Set new password"}
        </button>
        {mode === "signin" && (
          <p className="hint center">
            <button type="button" className="link" onClick={() => choose("reset")}>Forgotten your password?</button>
          </p>
        )}
      </form>
    </main>
  );
}
