"use client";

import { useContext, useState } from "react";
import { ArrowUpRight, CheckCircle2, Globe, Loader2, Mail, ShieldCheck, UserRound } from "lucide-react";
import { request } from "../../api";
import { FormSourceCtx } from "../design/popups/formSource";
import SpringyInput, { SpringyDone } from "../motion/SpringyInput";

const FIELD = "w-full rounded-xl border border-pg-primary/15 bg-white px-4 py-3 text-sm text-pg-primary outline-none transition placeholder:text-pg-muted focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/15";

/** Shared lead form rendered inside the Design Studio's native popup system. */
export default function MarketingAuditPopup({
  service = "Digital Marketing",
  title = "Let's plan your next growth stage.",
  description = "Share a few details and our team can prepare a focused audit for your business.",
  submitLabel = "Prepare my audit request",
}) {
  const [form, setForm] = useState({ name: "", email: "", website: "", budget: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [shakeKey, setShakeKey] = useState({ name: 0, email: 0, website: 0 });
  const popupName = useContext(FormSourceCtx);

  const update = (key, value) => { setForm(current => ({ ...current, [key]: value })); if (errors[key]) setErrors(current => ({ ...current, [key]: "" })); };
  const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const emailValid = EMAIL_OK.test(form.email.trim());
  const websiteBad = value => { if (!value.trim()) return false; try { new URL(/^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`); return !value.includes("."); } catch { return true; } };

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    const found = {};
    if (!form.name.trim()) found.name = "Please tell us your name.";
    if (!emailValid) found.email = form.email.trim() ? "That email doesn't look right." : "Please enter your work email.";
    if (websiteBad(form.website)) found.website = "Enter a valid website, like https://yourcompany.com";
    setErrors(found);
    const bad = Object.keys(found);
    if (bad.length) {
      setShakeKey(current => { const next = { ...current }; bad.forEach(key => { next[key] += 1; }); return next; });
      event.currentTarget.elements.namedItem(bad[0])?.focus();
      return;
    }
    setError(""); setSending(true);
    const answers = [
      { label: "Service", value: service }, { label: "Name", value: form.name, kind: "name" }, { label: "Email", value: form.email, kind: "email" },
      { label: "Website", value: form.website }, { label: "Monthly budget", value: form.budget }, { label: "Project details", value: form.message },
    ].filter(item => String(item.value || "").trim());
    try {
      await request("/messages", { method: "POST", body: JSON.stringify({
        channel: popupName ? "popup" : "contact", formName: `${service} audit request`, popupName: popupName || "",
        pagePath: window.location.pathname, name: form.name, email: form.email, answers, website: event.currentTarget.elements.namedItem("hp")?.value || "" }) });
      setSubmitted(true);
    } catch (err) { setError(err.message || "Could not send your request. Please try again."); }
    finally { setSending(false); }
  }

  return (
    <div className="relative overflow-hidden bg-pg-bg-soft p-6 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-pg-secondary/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-pg-navy/10 blur-3xl" />
      <div className="relative z-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-pg-secondary/20 bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">
          <ShieldCheck size={14} /> Confidential growth consultation
        </div>
        <h2 className="max-w-xl font-display text-2xl font-extrabold leading-tight tracking-tight text-pg-primary sm:text-3xl">{title}</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-pg-muted">{description}</p>

        {submitted ? (
          <SpringyDone className="mt-7" title="You're on the list" text="Thank you! Our team has received your details and will send your audit plan shortly." />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            <SpringyInput name="name" label="Your name *" icon={UserRound} autoComplete="name" value={form.name} onChange={event => update("name", event.target.value)} placeholder="Full name" error={errors.name} valid={form.name.trim().length > 1 && !errors.name} shakeKey={shakeKey.name} />
            <SpringyInput name="email" label="Work email *" icon={Mail} type="email" autoComplete="email" value={form.email} onChange={event => update("email", event.target.value)} placeholder="you@company.com" error={errors.email} valid={emailValid} shakeKey={shakeKey.email} />
            <SpringyInput name="website" label="Website URL" icon={Globe} type="url" className="sm:col-span-2" value={form.website} onChange={event => update("website", event.target.value)} placeholder="https://yourcompany.com" error={errors.website} valid={form.website.trim().length > 3 && !websiteBad(form.website)} shakeKey={shakeKey.website} />
            <label className="block text-xs font-bold text-pg-primary sm:col-span-2">
              Monthly marketing / ad budget
              <select className={`${FIELD} mt-2`} value={form.budget} onChange={event => update("budget", event.target.value)}>
                <option value="">Select a range (optional)</option>
                <option value="Under ₹1 lakh">Under ₹1 lakh</option>
                <option value="₹1 lakh – ₹3 lakh">₹1 lakh – ₹3 lakh</option>
                <option value="₹3 lakh – ₹10 lakh">₹3 lakh – ₹10 lakh</option>
                <option value="₹10 lakh+">₹10 lakh+</option>
                <option value="Not decided yet">Not decided yet</option>
              </select>
            </label>
            <label className="block text-xs font-bold text-pg-primary sm:col-span-2">
              What would you like to improve?
              <textarea className={`${FIELD} mt-2 min-h-24 resize-y`} value={form.message} onChange={event => update("message", event.target.value)} placeholder="Tell us about your goals, challenges or campaigns..." />
            </label>
            <div className="sm:col-span-2">
              {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</p>}
              <button type="submit" disabled={sending} className="group inline-flex disabled:opacity-60 w-full items-center justify-center gap-2 rounded-xl bg-pg-accent hover:bg-pg-accent-dark px-6 py-3.5 text-sm font-extrabold text-white shadow-pg-accent transition duration-300 hover:-translate-y-0.5 hover:shadow-xl">
                {sending ? <><Loader2 size={17} className="animate-spin" />Sending…</> : submitLabel}{!sending && <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
              </button>
              <p className="mt-3 text-center text-[10px] leading-5 text-pg-muted">Your details are sent securely to our team and used only to reply to this request.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}