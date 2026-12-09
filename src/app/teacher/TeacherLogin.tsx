"use client";

import { useState } from "react";
import { deriveKey, rememberKey } from "./vaultCrypto";

export default function TeacherLogin() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(mode === "signin" ? "/api/teacher/login" : "/api/teacher/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signin" ? { username, password } : { username, password, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "That didn't work. Please try again.");
        return;
      }
      // The key that unlocks this teacher's class lists, made from their password.
      rememberKey(data.username, await deriveKey(password, data.encSalt));
      window.location.reload();
    } catch {
      setError("Couldn't reach MarkMyAnswer. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const signup = mode === "signup";
  return (
    <main className="page">
      <form className="card" onSubmit={submit}>
        <h1 className="teacher-title">Teacher mode</h1>
        <p className="hint">Scan a student&apos;s QR code, photograph their answer, and print the feedback on a label.</p>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={!signup} className={!signup ? "tab active" : "tab"} onClick={() => { setMode("signin"); setError(null); }}>Sign in</button>
          <button type="button" role="tab" aria-selected={signup} className={signup ? "tab active" : "tab"} onClick={() => { setMode("signup"); setError(null); }}>Create account</button>
        </div>
        {signup && (
          <label className="field">
            <span>School sign-up code</span>
            <input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
        )}
        <label className="field">
          <span>Username</span>
          <input type="text" autoCapitalize="none" autoCorrect="off" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {signup && (
          <p className="hint">
            Your password also locks your class lists, so choose one that&apos;s hard to guess. If you forget it, your saved
            student names can&apos;t be recovered (you can import them again from Toilet Pass Tracker).
          </p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy || !username || !password || (signup && !code)}>
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
