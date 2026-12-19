"use client";

import { useEffect, useState } from "react";
import AdminEditor from "./AdminEditor";
import AdminLogin from "./AdminLogin";

export default function AdminGate({ initial, defaults }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const token = localStorage.getItem("araanto_jwt");
    if (!token) {
      setChecking(false);
      return;
    }
    fetch(`${apiBase}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user?.role === "admin") setUser(d.user);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return <div style={{ padding: 48, textAlign: "center" }}>Checking admin session...</div>;
  }

  return user ? (
    <AdminEditor initial={initial} defaults={defaults} />
  ) : (
    <AdminLogin onSuccess={(u) => setUser(u)} />
  );
}
