"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data.error || "Invalid email or password");
        setBusy(false);
        return;
      }
      if (data.token) localStorage.setItem("araanto_jwt", data.token);
      if (data.user) localStorage.setItem("araanto_user", JSON.stringify(data.user));
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next || (data.user?.role === "admin" ? "/admin" : "/shop"));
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
        <h1>Welcome back</h1>
        <p className="auth-sub">Sign in to your Araanto account to manage orders or access the store.</p>

        <form onSubmit={onSubmit} className="auth-form">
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {err && <div className="auth-err" role="alert">{err}</div>}
          <button type="submit" className="pill auth-btn" disabled={busy}>
            {busy ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="auth-foot">
          <span>New to Araanto?</span>
          <a href="/register">Create an account</a>
        </div>
      </div>
    </div>
  );
}
