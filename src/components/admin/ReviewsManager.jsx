"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, MessageSquarePlus, Pencil, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { REVIEW_COLORS } from "../public/about/AboutReviews";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", company: "", logo: { kind: "image", source: "url", url: "" }, quote: "", name: "", role: "", color: "", buttonLabel: "", buttonHref: "" });
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold ring-1 ring-pg-primary/10 disabled:opacity-40";
const normalizeLink = value => {
  const text = String(value || "").trim();
  if (!text) return "";
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(text) || (text.startsWith("/") && !text.startsWith("//")) ? text : `https://${text.replace(/^\/+/, "")}`;
};

/** Admin "Reviews" form for the About page: each review is one card in the looping "What our clients say" section. */
export default function ReviewsManager({ items = [], token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const set = key => event => setDraft({ ...draft, [key]: event.target.value });

  const submit = event => {
    event.preventDefault();
    if (!draft.quote.trim()) { setError("Please write the review text."); return; }
    if (!draft.name.trim() && !draft.company.trim()) { setError("Please enter the client's name or company."); return; }
    const href = normalizeLink(draft.buttonHref);
    if (/^(javascript|data|vbscript):/i.test(href)) { setError("This link is not allowed. Use https://…, /page, #section, mailto: or tel:."); return; }
    const entry = {
      id: draft.id || uid(), company: draft.company.trim(), logo: { ...draft.logo, kind: "image" }, quote: draft.quote.trim(),
      name: draft.name.trim(), role: draft.role.trim(), color: draft.color, buttonLabel: draft.buttonLabel.trim(), buttonHref: href,
    };
    onChange(editing ? items.map(item => (item.id === entry.id ? entry : item)) : [...items, entry]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Review updated. Click “Save all changes” to publish." : "Review added at the end of the loop. Click “Save all changes” to publish.");
  };
  const edit = entry => { setDraft({ ...blank(), ...entry }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = entry => {
    if (!window.confirm(`Remove the review from “${entry.name || entry.company}”?`)) return;
    onChange(items.filter(item => item.id !== entry.id));
    if (draft.id === entry.id) setDraft(blank());
    setNotice("Review removed. Click “Save all changes” to publish.");
  };
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
    setNotice("Order changed. Click “Save all changes” to publish.");
  };
  const swatch = (value, label) => <button key={label} type="button" onClick={() => setDraft(current => ({ ...current, color: value }))} aria-label={label} aria-pressed={draft.color === value} title={label}
    className={`grid h-9 min-w-9 place-items-center rounded-lg px-2 text-[10px] font-bold text-pg-primary ring-1 transition ${draft.color === value ? "ring-2 ring-pg-primary" : "ring-pg-primary/15"}`} style={value ? { backgroundColor: value } : undefined}>{value ? "" : "Auto"}</button>;

  return <div className="space-y-6">
    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT REVIEW" : "ADD REVIEW"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Each review is one card in “What our clients say” on the About page, just before the articles. The cards loop in the order below.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Company / client<input value={draft.company} maxLength={80} onChange={set("company")} placeholder="e.g. Floan" className={field} /></label>
          <MediaField label="Company logo (optional) — shown at the top of the card, with the company name next to it" media={draft.logo} token={token} imageOnly onChange={media => setDraft(current => ({ ...current, logo: { ...media, kind: "image" } }))} />
          <div>
            <p className="text-[11px] font-semibold text-pg-ink">Card colour</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {swatch("", "Automatic colour")}
              {REVIEW_COLORS.map(color => swatch(color.value, color.name))}
              <label className="inline-flex h-9 items-center gap-2 rounded-lg bg-pg-bg px-2 text-[10px] font-semibold text-pg-muted">Custom
                <input type="color" value={/^#[0-9a-f]{6}$/i.test(draft.color) ? draft.color : "#a8e6ea"} onChange={set("color")} className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" /></label>
            </div>
            <p className="mt-1.5 text-[10px] text-pg-muted">“Auto” picks a soft colour in turn for each card.</p>
          </div>
        </div>
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Review text<textarea value={draft.quote} maxLength={600} rows={6} onChange={set("quote")} placeholder="What the client said about your work." className={field} /><span className="mt-1 block text-right text-[10px] text-pg-muted">{draft.quote.length}/600</span></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[11px] font-semibold text-pg-ink">Client name<input value={draft.name} maxLength={80} onChange={set("name")} placeholder="e.g. Finn Bruce" className={field} /></label>
            <label className="block text-[11px] font-semibold text-pg-ink">Role (optional)<input value={draft.role} maxLength={100} onChange={set("role")} placeholder="e.g. Marketing Manager" className={field} /></label>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-[11px] font-semibold text-pg-ink">Button text<input value={draft.buttonLabel} maxLength={40} onChange={set("buttonLabel")} placeholder="View project" className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Button link (optional)<input value={draft.buttonHref} maxLength={1000} onChange={set("buttonHref")} placeholder="/menu/projects or https://…" className={field} /></label>
      </div>
      <p className="mt-2 text-[11px] text-pg-muted">The button only shows on a card that has a link. Leave the button text empty to use “View project”.</p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><MessageSquarePlus size={16} />{editing ? "Update review" : "Add review"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">REVIEWS · {items.length}</p>
      {items.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No reviews yet. The “What our clients say” section stays hidden on the page until you add one.</p>
        : <ol className="mt-5 space-y-3">
          {items.map((entry, index) => <li key={entry.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4">
            <span className="size-10 shrink-0 rounded-xl ring-1 ring-black/5" style={{ backgroundColor: entry.color || REVIEW_COLORS[index % REVIEW_COLORS.length].value }} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-extrabold text-pg-primary">{[entry.name, entry.company].filter(Boolean).join(" · ")}</p>
              <p className="line-clamp-2 text-[11px] text-pg-muted">“{entry.quote}”</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move earlier" className={`${smallBtn} text-pg-primary`}><ArrowUp size={13} /></button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move later" className={`${smallBtn} text-pg-primary`}><ArrowDown size={13} /></button>
              <button type="button" onClick={() => edit(entry)} className={`${smallBtn} text-pg-primary`}><Pencil size={13} />Edit</button>
              <button type="button" onClick={() => remove(entry)} className={`${smallBtn} text-[#b13d32]`}><Trash2 size={13} />Delete</button>
            </div>
          </li>)}
        </ol>}
    </section>
  </div>;
}