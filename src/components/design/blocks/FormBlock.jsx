"use client";
import { useContext, useId, useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { request } from "../../../api";
import { FormSourceCtx } from "../popups/formSource";
import SpringyInput, { SpringyDone } from "../../motion/SpringyInput";

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SPRINGY_TYPES = ["text", "email", "tel", "textarea"];
const looksRight = (item, raw) => { const v = String(raw ?? "").trim(); if (item.type === "email") return EMAIL_OK.test(v); if (item.type === "tel") return v.replace(/\D/g, "").length >= 7; return item.type === "textarea" ? v.length > 0 : v.length > 1; };
const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const SOFT = "color-mix(in srgb, var(--ds-fg) 18%, transparent)";

/** A form designed in Design Studio. Visitors' answers are stored on the server and show up in Admin → Messages. */
export function FormBlock({ p, editing }) {
  const uidBase = useId();
  const popupName = useContext(FormSourceCtx);
  const items = p.items || [];
  const [values, setValues] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | leaving (letters fly away) | done
  const [flyKey, setFlyKey] = useState(0);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [shakes, setShakes] = useState({});
  const radius = p.radius ?? 12;
  const set = (id, value) => { setValues(old => ({ ...old, [id]: value })); setFieldErrors(old => old[id] ? { ...old, [id]: "" } : old); };
  const fieldStyle = { background: p.fieldBg || "#ffffff", color: p.fieldFg || "#0b3d91", border: `1px solid ${p.fieldBorder || "rgba(11,61,145,.18)"}`, borderRadius: radius, fontSize: 14, padding: "12px 14px", width: "100%", outline: "none" };
  const labelStyle = { color: p.labelColor || "var(--ds-fg)", fontSize: 12, fontWeight: 700, display: "block", marginBottom: 6 };

  async function submit(event) {
    event.preventDefault();
    if (editing || state === "sending" || state === "leaving") return;
    const found = {};
    items.forEach(item => {
      const raw = values[item.id]; const v = String(raw ?? "").trim();
      if (item.required && (item.type === "checkbox" ? !raw : !v)) found[item.id] = item.type === "checkbox" ? "Please tick this box to continue." : `Please fill in ${String(item.label || "this field").toLowerCase()}.`;
      else if (v && item.type === "email" && !EMAIL_OK.test(v)) found[item.id] = "That email doesn't look right.";
      else if (v && item.type === "tel" && !looksRight(item, v)) found[item.id] = "Enter a valid phone number.";
    });
    setFieldErrors(found);
    const bad = Object.keys(found);
    if (bad.length) {
      setShakes(old => { const next = { ...old }; bad.forEach(id => { next[id] = (next[id] || 0) + 1; }); return next; });
      event.currentTarget.elements.namedItem(bad[0])?.focus();
      return;
    }
    const honeypot = event.currentTarget.elements.namedItem("website")?.value || "";
    const answers = items.map(item => {
      const raw = values[item.id];
      return { label: item.label, kind: item.type, value: item.type === "checkbox" ? (raw ? "Yes" : "No") : String(raw ?? "").trim() };
    }).filter(answer => answer.value);
    if (!answers.length) { setError("Please fill in the form before sending."); return; }
    setError(""); setState("sending");
    try {
      await request("/messages", { method: "POST", body: JSON.stringify({
        channel: popupName ? "popup" : "form", formName: p.formName, popupName: popupName || "",
        pagePath: typeof window !== "undefined" ? window.location.pathname : "", answers, website: honeypot }) });
      if (p.springy === false || reducedMotion()) { setState("done"); setValues({}); }
      else { setState("leaving"); setFlyKey(k => k + 1); const longest = Math.max(0, ...Object.values(values).map(v => String(v ?? "").length)); window.setTimeout(() => { setState("done"); setValues({}); }, Math.min(950, 460 + Math.min(longest, 40) * 16)); }
    } catch (err) { setState("idle"); setError(err.message || "Could not send your message. Please try again."); }
  }

  if (state === "done" && p.springy !== false) return <SpringyDone title={p.successTitle || "Thank you!"} text={p.successText || "Your message has been sent. We will get back to you soon."} accent="var(--ds-accent)" style={{ color: "var(--ds-fg)" }} />;
  if (state === "done") return <div role="status" className="rounded-2xl p-6 text-center" style={{ background: "color-mix(in srgb, var(--ds-accent) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--ds-accent) 35%, transparent)", color: "var(--ds-fg)" }}>
    <CheckCircle2 size={34} className="mx-auto" style={{ color: "var(--ds-accent)" }} />
    <p className="mt-3 text-lg font-extrabold">{p.successTitle || "Thank you!"}</p>
    <p className="mt-1 text-sm opacity-80">{p.successText || "Your message has been sent. We will get back to you soon."}</p>
  </div>;

  const justify = { left: "flex-start", center: "center", right: "flex-end" }[p.btnAlign] || "flex-start";
  return <form onSubmit={submit} noValidate className={editing ? "pointer-events-none" : undefined} aria-label={p.formName || "Form"}>
    <div className="grid gap-4" style={{ gridTemplateColumns: p.cols === 2 ? "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" : "1fr" }}>
      {items.map(item => {
        const id = `${uidBase}-${item.id}`;
        const full = item.type === "textarea" || !item.half;
        const springy = p.showLabels !== false && p.springy !== false && SPRINGY_TYPES.includes(item.type);
        const common = { id, name: item.id, required: item.required && !editing, placeholder: item.placeholder || undefined, style: fieldStyle, disabled: state === "sending" || state === "leaving" };
        return <div key={item.id} style={p.cols === 2 && full && item.type !== "checkbox" ? { gridColumn: "1 / -1" } : undefined}>
          {item.type === "checkbox"
            ? <label htmlFor={id} className="flex items-start gap-2.5 text-sm" style={{ color: p.labelColor || "var(--ds-fg)" }}><input id={id} type="checkbox" name={item.id} required={item.required && !editing} checked={Boolean(values[item.id])} onChange={e => set(item.id, e.target.checked)} className="mt-1 h-4 w-4 shrink-0" style={{ accentColor: "var(--ds-accent)" }} /><span>{item.label}{item.required && <span style={{ color: "var(--ds-accent)" }}> *</span>}</span></label>
            : (springy && !editing) ? <SpringyInput {...common} style={undefined} required={undefined} multiline={item.type === "textarea"} label={<>{item.label}{item.required && <span style={{ color: "var(--ds-accent)" }}> *</span>}</>} type={item.type === "email" ? "email" : item.type === "tel" ? "tel" : item.type === "textarea" ? undefined : "text"} autoComplete={item.type === "email" ? "email" : item.type === "tel" ? "tel" : undefined} rows={item.type === "textarea" ? 4 : undefined} value={values[item.id] ?? ""} onChange={e => set(item.id, e.target.value)} bg={p.fieldBg || "#ffffff"} fg={p.fieldFg || "#0b3d91"} borderColor={p.fieldBorder || "rgba(11,61,145,.18)"} radius={radius} labelColor={`color-mix(in srgb, ${p.fieldFg || "#0b3d91"} 58%, transparent)`} accent="var(--ds-accent)" flyKey={flyKey} error={fieldErrors[item.id]} valid={item.type !== "textarea" && !fieldErrors[item.id] && String(values[item.id] ?? "").trim() !== "" && looksRight(item, values[item.id])} shakeKey={shakes[item.id] || 0} />
            : <>
              {p.showLabels !== false && <label htmlFor={id} style={labelStyle}>{item.label}{item.required && <span style={{ color: "var(--ds-accent)" }}> *</span>}</label>}
              {item.type === "textarea" ? <textarea {...common} rows={4} value={values[item.id] ?? ""} onChange={e => set(item.id, e.target.value)} className="resize-y" aria-label={item.label} />
                : item.type === "select" ? <select {...common} value={values[item.id] ?? ""} onChange={e => set(item.id, e.target.value)} aria-label={item.label}><option value="">{item.placeholder || "Select an option"}</option>{(item.options || []).map(option => <option key={option} value={option}>{option}</option>)}</select>
                  : <input {...common} type={item.type === "email" ? "email" : item.type === "tel" ? "tel" : "text"} autoComplete={item.type === "email" ? "email" : item.type === "tel" ? "tel" : undefined} value={values[item.id] ?? ""} onChange={e => set(item.id, e.target.value)} aria-label={item.label} />}
            </>}
        </div>;
      })}
    </div>
    {!items.length && <p className="rounded-xl border border-dashed p-4 text-center text-xs opacity-70" style={{ borderColor: SOFT }}>This form has no fields yet. Add fields from the right panel.</p>}
    {/* honeypot: hidden from people, bots tend to fill it */}
    <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
    {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</p>}
    <div className="mt-5 flex" style={{ justifyContent: justify }}>
      <button type="submit" disabled={state === "sending" || state === "leaving"} className="ds-btn inline-flex items-center justify-center gap-2 font-bold transition duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60"
        style={{ background: p.btnBg || "var(--ds-btn-bg)", color: p.btnFg || "var(--ds-btn-fg)", border: "2px solid transparent", borderRadius: radius, padding: "13px 24px", fontSize: 14, width: p.btnFull !== false ? "100%" : undefined }}>
        {state === "sending" ? <><Loader2 size={16} className="animate-spin" />Sending…</> : <>{p.submitLabel || "Send message"}<ArrowUpRight size={16} /></>}
      </button>
    </div>
    {editing && <p className="mt-2 text-center text-[10px] opacity-60">Preview only — the form sends messages on the live website.</p>}
  </form>;
}