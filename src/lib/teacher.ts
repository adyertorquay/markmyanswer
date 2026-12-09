import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Teacher mode is protected by one shared password, set as TEACHER_PASSWORD in
// Vercel. Signing in stores a cookie holding a signature made from the
// password, so changing the password signs every device out.
export const TEACHER_COOKIE = "mma_teacher";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

// Student codes on the QR stickers: six characters with no look-alikes
// (no 0/O, 1/I/L), or a Toilet Pass Tracker code like TP-X7K9M2P4, so
// students can use the QR code they already have. Both are random and hold
// no personal information.
export const STUDENT_CODE = /^(?:[A-HJ-KM-NP-Z2-9]{6}|TP-[A-Z2-9]{8})$/;

export function teacherModeEnabled(): boolean {
  return (process.env.TEACHER_PASSWORD ?? "").length >= 8;
}

function sessionToken(): string {
  return createHmac("sha256", process.env.TEACHER_PASSWORD ?? "")
    .update("mma-teacher-session-v1")
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function passwordMatches(password: string): boolean {
  if (!teacherModeEnabled()) return false;
  // Compare signatures so the comparison takes the same time whatever the length.
  const sign = (p: string) => createHmac("sha256", "mma-teacher-password").update(p).digest("hex");
  return safeEqual(sign(password), sign(process.env.TEACHER_PASSWORD ?? ""));
}

export async function isTeacher(): Promise<boolean> {
  if (!teacherModeEnabled()) return false;
  const value = (await cookies()).get(TEACHER_COOKIE)?.value;
  return !!value && safeEqual(value, sessionToken());
}

export async function signInTeacher() {
  (await cookies()).set(TEACHER_COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function signOutTeacher() {
  (await cookies()).delete(TEACHER_COOKIE);
}
