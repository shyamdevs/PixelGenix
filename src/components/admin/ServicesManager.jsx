"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", title: "", text: "", tags: "", image: { kind: "image", source: "url", url: "" }, buttonLabel: "", buttonHref: "" });
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold ring-1 ring-pg-primary/10 disabled:opacity-40";
const tagsOf = value => (Array.isArray(value) ? value : String(value || "").split(",")).map(tag => String(tag).trim()).filter(Boolean);
/** "wa.me/91..." or "www.site.com" gets https://; /page, #section, mailto: and tel: are kept as they are. */
const normalizeLink = value => {
  const text = String(value || "").trim();
  if (!text) return "";
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(text) || (text.startsWith("/") && !text.startsWith("//")) ? text : `https://${text.replace(/^\/+/, "")}`;
};

/** Admin "What we do" form for the About page: one entry per service card, with its own button text and link. */
export default function ServicesManager({ items = [], token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const set = key => event => setDraft({ ...draft, [key]: event.target.value });

  const submit = event => {
    event.preventDefault();
    if (!draft.title.trim()) { setError("Please enter the service title."); return; }
    const href = normalizeLink(draft.buttonHref);
    if (href.startsWith("javascript:") || /^(data|vbscript):/i.test(href)) { setError("This link is not allowed. Use https://…, /page, #section, mailto: or tel:."); return; }
    const entry = { id: draft.id || uid(), title: draft.title.trim(), text: draft.text.trim(), tags: tagsOf(draft.tags), image: { ...draft.image, kind: draft.image?.kind === "video" ? "video" : "image" }, buttonLabel: draft.buttonLabel.trim(), buttonHref: href };
    onChange(editing ? items.map(item => (item.id === entry.id ? entry : item)) : [...items, entry]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Service updated. Click “Save page” to publish." : "Service added at the end. Click “Save page” to publish.");
  };
  const edit = entry => { setDraft({ ...blank(), ...entry, tags: tagsOf(entry.tags).join(", ") }); setError(""); setNotice(""); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const remove = entry => {
    if (!window.confirm(`Remove “${entry.title}” from What we do?`)) return;
    onChange(items.filter(item => item.id !== entry.id));
    if (draft.id === entry.id) setDraft(blank());
    setNotice("Service removed. Click “Save page” to publish.");
  };
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
    setNotice("Order changed. Click “Save page” to publish.");
  };

  return <div className="space-y-6">
    <form onSubmit={submit} className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT SERVICE" : "ADD SERVICE"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Each service is one stacking card in “What we do” on the About page, in the order below. While this list is empty the default services are shown.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <MediaField label="Card image or video (optional, landscape works best)" media={draft.image} token={token} onChange={media => setDraft(current => ({ ...current, image: media }))} />
        <div className="space-y-4">
          <label className="block text-[11px] font-semibold text-pg-ink">Title<input value={draft.title} maxLength={100} onChange={set("title")} placeholder="e.g. Web design & development" className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Short description<textarea value={draft.text} maxLength={400} rows={3} onChange={set("text")} placeholder="One or two lines about this service." className={field} /></label>
          <label className="block text-[11px] font-semibold text-pg-ink">Tags (separate with commas, optional)<input value={draft.tags} maxLength={200} onChange={set("tags")} placeholder="Websites, Mobile apps, E-commerce" className={field} /></label>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-[11px] font-semibold text-pg-ink">Button text<input value={draft.buttonLabel} maxLength={40} onChange={set("buttonLabel")} placeholder="Find out more" className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Button link<input value={draft.buttonHref} maxLength={1000} onChange={set("buttonHref")} placeholder="/menu/digital-market or https://…" className={field} /></label>
      </div>
      <p className="mt-2 text-[11px] text-pg-muted">The button only shows on a card that has a link. Leave the button text empty to use “Find out more”.</p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={16} />{editing ? "Update service" : "Add to What we do"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">SERVICES · {items.length}</p>
      {items.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No services yet. The default four services are shown on the page.</p>
        : <ol className="mt-5 space-y-3">
          {items.map((entry, index) => <li key={entry.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4">
            <span className="font-display text-xl font-extrabold text-pg-primary">{String(index + 1).padStart(2, "0")}</span>
            {entry.image?.url && (entry.image.kind === "video" ? <video src={entry.image.url} muted playsInline preload="metadata" className="size-12 shrink-0 rounded-lg object-cover" /> : <img src={entry.image.url} alt="" className="size-12 shrink-0 rounded-lg object-cover" />)}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-extrabold text-pg-primary">{entry.title}</p>
              {entry.text && <p className="line-clamp-2 text-[11px] text-pg-muted">{entry.text}</p>}
              <p className="mt-1 line-clamp-1 text-[10px] text-pg-secondary-ink">{entry.buttonHref ? `${entry.buttonLabel || "Find out more"} → ${entry.buttonHref}` : "No button"}</p>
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
