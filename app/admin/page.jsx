"use client";

import { useEffect, useState } from "react";
import AdminDashboard from "../../src/components/admin/AdminDashboard";
import AdminLogin from "../../src/components/admin/AdminLogin";
import { request } from "../../src/api";

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  useEffect(() => {
    setToken(sessionStorage.getItem("pg_admin_token") || "");
    setSessionReady(true);
  }, []);

  async function login(email, password) {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    sessionStorage.setItem("pg_admin_token", data.token);
    setToken(data.token);
  }

  function logout() {
    sessionStorage.removeItem("pg_admin_token");
    setToken("");
  }

  if (!sessionReady)
    return (
      <div
        aria-label="Checking admin session"
        className="grid min-h-screen place-items-center bg-pg-bg-soft text-sm text-pg-muted"
      >
        Checking admin session…
      </div>
    );
  return token ? (
    <AdminDashboard token={token} onLogout={logout} />
  ) : (
    <AdminLogin onLogin={login} />
  );
}
