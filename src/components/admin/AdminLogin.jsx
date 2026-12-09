"use client";

import { useState } from "react";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import Brand from "../Brand";

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("admin@pixelgenix.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try { await onLogin(email, password); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const field = "w-full rounded-lg border border-pg-primary/15 bg-white px-3 py-3 text-sm text-pg-primary outline-none transition focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_50%_0%,rgba(59,167,242,0.09),transparent_44%),#f4faff] p-[30px]">
      <section className="w-full max-w-[460px] rounded-[18px] border border-pg-primary/10 bg-white p-8 shadow-[0_24px_80px_rgba(11,61,145,0.1)] sm:p-[42px]">
        <Brand />
        <div className="mt-8 font-mono text-[9px] font-semibold tracking-[1.5px] text-pg-muted">ADMINISTRATOR ACCESS</div>
        <h1 className="mb-3 mt-5 font-display text-[52px] font-extrabold leading-[.98] tracking-[-3px] text-pg-primary">Welcome<br /><em className="font-serif font-normal text-pg-accent-ink">back.</em></h1>
        <p className="mb-7 text-[13px] text-pg-muted">Sign in to manage your website navigation.</p>
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label htmlFor="admin-email" className="mt-2 text-[11px] font-semibold text-pg-ink">Email address</label>
          <input id="admin-email" className={field} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
          <label htmlFor="admin-password" className="mt-2 text-[11px] font-semibold text-pg-ink">Password</label>
          <div className="relative">
            <input id="admin-password" className={`${field} pr-12`} type={show ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
            <button type="button" onClick={() => setShow((value) => !value)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-pg-muted">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {error && <div role="alert" className="mt-2 rounded-lg bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</div>}
          <button disabled={busy} className="mt-4 inline-flex items-center justify-center gap-3 rounded-lg bg-pg-primary px-4 py-3 text-xs font-bold text-white shadow-lg shadow-pg-primary/10 transition hover:-translate-y-0.5 hover:bg-pg-secondary hover:text-pg-primary disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}<ArrowUpRight size={16} />
          </button>
        </form>
        <a href="/" className="mt-6 block text-center text-xs text-pg-muted hover:text-pg-secondary">← Back to website</a>
      </section>
    </main>
  );
}
