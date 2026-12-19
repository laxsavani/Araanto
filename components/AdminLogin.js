"use client";

import { useState } from "react";

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState("araanto@admin.com");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const r = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const d = await r.json().catch(() => ({}));
      setBusy(false);
      if (!r.ok) return setErr(d.error || "Invalid email or password");
      if (d.user?.role !== "admin") return setErr("Admin access required");
      if (d.token) localStorage.setItem("araanto_jwt", d.token);
      if (d.user) localStorage.setItem("araanto_user", JSON.stringify(d.user));
      if (onSuccess) onSuccess(d.user);
      else location.reload();
    } catch {
      setBusy(false);
      setErr("Unable to reach backend server (port 5000).");
    }
  }

  return (
    <div className="adm-login-wrap">
      <form className="login" onSubmit={submit}>
        <div className="login-logo">
          <img src="/araanto-logo.png" alt="Araanto International" height="42" />
        </div>
        <h1>Araanto Admin</h1>
        <p>Sign in with your admin email &amp; password to manage CMS, Products, Users &amp; Payments.</p>
      <label>
        <span>Email</span>
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="araanto@admin.com"
        />
      </label>
      <label>
        <span>Password</span>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </label>
      {err ? <div className="err">{err}</div> : null}
      <button className="btn login-btn" type="submit" disabled={busy}>
        {busy ? "Signing in..." : "Sign in"}
      </button>
      </form>
    </div>
  );
}
