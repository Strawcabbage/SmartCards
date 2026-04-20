"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setErr((await res.text()) || "Signup failed");
        setBusy(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setErr("Network error");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "100%", maxWidth: 320 }}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoFocus
        style={{ padding: "0.6rem 0.8rem", borderRadius: "0.5rem", border: "1px solid #d1d5db", fontSize: "0.95rem" }}
      />
      <input
        type="password"
        placeholder="Password (min 6 chars)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={6}
        style={{ padding: "0.6rem 0.8rem", borderRadius: "0.5rem", border: "1px solid #d1d5db", fontSize: "0.95rem" }}
      />
      <button type="submit" disabled={busy} className="login-button" style={{ marginTop: "0.5rem" }}>
        {busy ? "Creating account…" : "Create Account"}
      </button>
      {err && <div style={{ color: "var(--red)", fontSize: "0.85rem" }}>{err}</div>}
    </form>
  );
}
