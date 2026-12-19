"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    if (password.length < 6) {
      setErr("Password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data.error || "Could not create account");
        setBusy(false);
        return;
      }
      if (data.token) localStorage.setItem("araanto_jwt", data.token);
      if (data.user) localStorage.setItem("araanto_user", JSON.stringify(data.user));
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next || "/shop");
    } catch {
      setErr("Unable to reach server. Make sure backend is running.");
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <a href="/" className="auth-logo">
          <img src="/araanto-logo.png" alt="Araanto International" height="44" />
        </a>
        <h1>Create account</h1>
        <p className="auth-sub">Register to order Araanto Interactive Panels, Smart Locks &amp; accessories.</p>

        <form onSubmit={onSubmit} className="auth-form">
          <label>
            Full Name
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email Address
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {err && <div className="auth-err" role="alert">{err}</div>}
          <button type="submit" className="pill auth-btn" disabled={busy}>
            {busy ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-foot">
          <span>Already have an account?</span>
          <a href="/login">Sign in</a>
        </div>
      </div>
    </div>
  );
}
