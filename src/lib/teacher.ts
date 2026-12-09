import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getTeacherStore } from "./teacherStore";

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

// Teacher mode needs TEACHER_PASSWORD set in Vercel. It is the sign-up code
// for new teacher accounts, and signs the sign-in cookies (so changing it
// signs every device out). Each teacher then signs in with their own
// username and password.
export const TEACHER_COOKIE = "mma_teacher";
const SESSION_DAYS = 30;

// Student codes on the QR stickers: six characters with no look-alikes
// (no 0/O, 1/I/L), or a Toilet Pass Tracker code like TP-X7K9M2P4, so
// students can use the QR code they already have. Both are random and hold
// no personal information.
export const STUDENT_CODE = /^(?:[A-HJ-KM-NP-Z2-9]{6}|TP-[A-Z0-9]{4,16})$/;
export const USERNAME = /^[a-z0-9._-]{2,32}$/;
export const MIN_PASSWORD = 8;

export function teacherModeEnabled(): boolean {
  return (process.env.TEACHER_PASSWORD ?? "").length >= 8;
}

function safeEqual(a: string | Buffer, b: string | Buffer): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function signUpCodeMatches(code: string): boolean {
  if (!teacherModeEnabled()) return false;
  const sign = (p: string) => createHmac("sha256", "mma-teacher-signup").update(p).digest("hex");
  return safeEqual(sign(code), sign(process.env.TEACHER_PASSWORD ?? ""));
}

export function normaliseUsername(name: string): string {
  return name.trim().toLowerCase();
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 32);
  return { salt: salt.toString("base64"), hash: hash.toString("base64") };
}

export async function verifyPassword(password: string, salt: string, hash: string): Promise<boolean> {
  const actual = await scrypt(password, Buffer.from(salt, "base64"), 32);
  return safeEqual(actual, Buffer.from(hash, "base64"));
}

function sign(value: string): string {
  return createHmac("sha256", process.env.TEACHER_PASSWORD ?? "").update(`mma-teacher-session-v2:${value}`).digest("hex");
}

// Returns the signed-in teacher's username, or null.
export async function currentTeacher(): Promise<string | null> {
  if (!teacherModeEnabled()) return null;
  const value = (await cookies()).get(TEACHER_COOKIE)?.value;
  if (!value) return null;
  const [username, expires, signature] = value.split(".");
  if (!username || !expires || !signature) return null;
  if (!safeEqual(signature, sign(`${username}.${expires}`))) return null;
  if (Number(expires) < Date.now()) return null;
  // An account that has been deleted can't keep using an old cookie.
  try {
    if (!(await getTeacherStore().user(username))) return null;
  } catch (err) {
    console.error("Checking teacher account failed", err);
    return null;
  }
  return username;
}

export async function signInTeacher(username: string) {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  (await cookies()).set(TEACHER_COOKIE, `${username}.${expires}.${sign(`${username}.${expires}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function signOutTeacher() {
  (await cookies()).delete(TEACHER_COOKIE);
}

// Shown when the database can't be reached, with the reason to help fix it.
export function databaseError(err: unknown) {
  console.error("Teacher database error", err);
  const reason = err instanceof Error ? err.message : String(err);
  return Response.json(
    { error: `Couldn't reach the site's database, so please try again in a minute. (${reason})` },
    { status: 503 },
  );
}
