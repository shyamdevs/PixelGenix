"use client";
import { useState } from "react";
import { request } from "../../../api";
export default function SignIn({ onDone }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const go = mode => request(`/learn/auth/${mode}`, { method: "POST", body: JSON.stringify(form) }).then(onDone).catch(e => setError(e.message));
  return <div className="mx-auto mb-8 flex max-w-2xl flex-wrap gap-2 rounded-xl bg-white p-4 shadow">
    {["email", "password"].map(key => <input key={key} type={key} placeholder={key === "email" ? "Email" : "Password (8+ characters)"}
      value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="flex-1 rounded-lg border p-2 text-sm" />)}
    <button onClick={() => go("login")} className="rounded-lg bg-pg-primary px-4 py-2 text-sm text-white">Sign in</button>
    <button onClick={() => window.location.assign(`/account?mode=signup&next=${encodeURIComponent(window.location.pathname)}`)} className="rounded-lg border px-4 py-2 text-sm">Create account</button>
    {error && <p className="w-full text-sm text-red-600">{error}</p>}
  </div>;
}
