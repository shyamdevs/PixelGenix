"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { uid } from "./pageBuilder";
import { DEFAULT_TEMPLATE_SETTINGS, templateSettings } from "../public/templateConfig";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const box = "rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6";
const lines = text => String(text || "").split("\n").map(line => line.trim()).filter(Boolean);
const blank = () => ({ id: "", name: "", badge: "", highlight: false, description: "", priceLabel: "From", price: "", period: "/month", buttonLabel: "", buttonUrl: "", amount: "", downloadLimit: "0", durationDays: "30", featuresText: "" });
const MAX_PLANS = 4;

/** Admin: the plans shown after a visitor clicks "Choose your plan", and the texts of the locked-download pop-up. */
export default function TemplatePlansManager({ plans = [], settings = {}, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const saved = templateSettings(settings);
  const bulletsText = (settings.popupBullets?.length ? settings.popupBullets : DEFAULT_TEMPLATE_SETTINGS.popupBullets).join("\n");
  const setting = (key, value) => onChange({ templateSettings: { ...settings, [key]: value } });

  const submit = event => {
    event.preventDefault();
    if (!draft.name.trim()) { setError("Please enter the plan name."); return; }
    if (!draft.price.trim()) { setError("Please enter the price, e.g. $16.50"); return; }
    if (!editing && plans.length >= MAX_PLANS) { setError(`You can create up to ${MAX_PLANS} plans.`); return; }
    const { featuresText, ...rest } = draft;
    const plan = { ...rest, amount: Number(draft.amount) || 0, downloadLimit: Math.max(0, Math.round(Number(draft.downloadLimit) || 0)), durationDays: Math.max(1, Math.round(Number(draft.durationDays) || 30)), id: draft.id || uid(), name: draft.name.trim(), price: draft.price.trim(), features: lines(featuresText) };
    onChange({ templatePlans: editing ? plans.map(item => (item.id === plan.id ? plan : item)) : [...plans, plan] });
    setDraft(blank()); setError("");
    setNotice(editing ? "Plan updated. Click “Save page” to publish." : "Plan added. Click “Save page” to publish.");
  };
  const edit = plan => { setDraft({ ...blank(), ...plan, amount: String(plan.amount || ""), downloadLimit: String(plan.downloadLimit ?? 0), durationDays: String(plan.durationDays || 30), featuresText: (plan.features || []).join("\n") }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = plan => {
    if (!window.confirm(`Delete the “${plan.name}” plan?`)) return;
    onChange({ templatePlans: plans.filter(item => item.id !== plan.id) });
    if (draft.id === plan.id) setDraft(blank());
    setNotice("Plan removed. Click “Save page” to publish.");
  };
  const move = (index, step) => {
    const next = [...plans]; const target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ templatePlans: next });
  };
  const input = (label, key, placeholder, props = {}) => <label className="block text-[11px] font-semibold text-pg-ink">{label}
    <input value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} placeholder={placeholder} className={field} {...props} /></label>;

  return <div className="space-y-6">
    <form onSubmit={submit} className={box}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT PLAN" : "CREATE PLAN"} · {plans.length}/{MAX_PLANS}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Visitors see these plans when they click “Choose your plan” in the download pop-up.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {input("Plan name", "name", "e.g. Core", { maxLength: 60 })}
        {input("Badge (optional)", "badge", "e.g. MOST POPULAR", { maxLength: 30 })}
        {input("Small text above price", "priceLabel", "From", { maxLength: 20 })}
        {input("Price", "price", "$16.50", { maxLength: 30 })}
        {input("After the price", "period", "/month", { maxLength: 30 })}
        {input("Button text", "buttonLabel", "Start with Core", { maxLength: 40 })}
        {input("Online price in ₹ (Razorpay charges this; 0 = not for sale)", "amount", "999", { type: "number", min: 0, step: "any" })}
        {input("Template downloads allowed (0 = unlimited)", "downloadLimit", "5", { type: "number", min: 0 })}
        {input("Plan lasts (days)", "durationDays", "30", { type: "number", min: 1 })}
        <div className="md:col-span-2">{input("Button link (only used when the online price is 0)", "buttonUrl", "https://…", { maxLength: 1000 })}</div>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">Short description
          <textarea value={draft.description} rows={2} maxLength={300} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="For those who need unlimited access to premium templates" className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">What the plan includes (one item per line)
          <textarea value={draft.featuresText} rows={5} onChange={event => setDraft({ ...draft, featuresText: event.target.value })} placeholder={"Unlimited template downloads\nSource files included\nCommercial license"} className={field} /></label>
        <label className="flex items-center gap-2.5 text-[11px] font-semibold text-pg-ink md:col-span-2"><input type="checkbox" checked={draft.highlight} onChange={event => setDraft({ ...draft, highlight: event.target.checked })} className="h-4 w-4 accent-[#3ba7f2]" />Highlight this plan (coloured border and badge)</label>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={16} />{editing ? "Update plan" : "Add plan"}</button>
    </form>

    <section className={box}>
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">YOUR PLANS</p>
      {plans.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No plans yet. Visitors will see “Plans will be available soon.”</p>
        : <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{plans.map((plan, index) => <article key={plan.id} className={`rounded-2xl bg-pg-bg-soft p-4 ${plan.highlight ? "ring-2 ring-pg-secondary" : "ring-1 ring-pg-primary/10"}`}>
          {plan.badge && <span className="rounded-full bg-pg-primary px-2.5 py-1 text-[9px] font-extrabold uppercase text-white">{plan.badge}</span>}
          <h4 className="mt-2 text-lg font-extrabold text-pg-primary">{plan.name}</h4>
          <p className="mt-1 text-sm font-bold text-pg-ink">{plan.price} <span className="text-[11px] font-medium text-pg-muted">{plan.period}</span></p>
          <p className="text-[10px] text-pg-muted">{plan.amount > 0 ? `Sold online: ₹${plan.amount} · ${plan.downloadLimit > 0 ? `${plan.downloadLimit} downloads` : "unlimited downloads"} · ${plan.durationDays || 30} days` : "Online price not set: the ₹ number in the price text is used (set it here to override)"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">{(plan.features || []).length} included item(s)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => edit(plan)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10"><Pencil size={13} />Edit</button>
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move earlier" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary disabled:opacity-30"><ArrowUp size={14} className="-rotate-90" /></button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === plans.length - 1} aria-label="Move later" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-pg-primary disabled:opacity-30"><ArrowDown size={14} className="-rotate-90" /></button>
            <button type="button" onClick={() => remove(plan)} className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#b13d32]" aria-label="Delete plan"><Trash2 size={14} /></button>
          </div>
        </article>)}</div>}
    </section>

    <section className={box}>
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">DOWNLOAD POP-UP &amp; PLANS PAGE TEXT</p>
      <p className="mt-1 text-[11px] text-pg-muted">The Download button on every template is locked. Clicking it opens this pop-up. Leave a field empty to use the default text.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block text-[11px] font-semibold text-pg-ink">Pop-up title<input value={settings.popupTitle || ""} maxLength={100} onChange={event => setting("popupTitle", event.target.value)} placeholder={saved.popupTitle} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Pop-up button<input value={settings.popupButton || ""} maxLength={40} onChange={event => setting("popupButton", event.target.value)} placeholder={saved.popupButton} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">Pop-up intro line<input value={settings.popupIntro || ""} maxLength={300} onChange={event => setting("popupIntro", event.target.value)} placeholder={saved.popupIntro} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">Pop-up bullet points (one per line)<textarea rows={3} defaultValue={settings.popupBullets?.length ? settings.popupBullets.join("\n") : ""} onChange={event => setting("popupBullets", lines(event.target.value))} placeholder={bulletsText} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">Plans page heading<input value={settings.plansTitle || ""} maxLength={160} onChange={event => setting("plansTitle", event.target.value)} placeholder={saved.plansTitle} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">Plans page sub-text<input value={settings.plansSubtitle || ""} maxLength={300} onChange={event => setting("plansSubtitle", event.target.value)} placeholder={saved.plansSubtitle} className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink md:col-span-2">License line (under the template page)<input value={settings.licenseText || ""} maxLength={160} onChange={event => setting("licenseText", event.target.value)} placeholder={saved.licenseText} className={field} /></label>
      </div>
    </section>
  </div>;
}
