"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const blank = () => ({ id: "", year: "", title: "", text: "", image: { kind: "image", source: "url", url: "" } });
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold ring-1 ring-pg-primary/10 disabled:opacity-40";

/** Admin "Our story" form for the About page: one entry per year / milestone, shown in the pinned story section. */
export default function StoryManager({ items = [], token, onChange }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const editing = Boolean(draft.id);
  const set = key => event => setDraft({ ...draft, [key]: event.target.value });

  const submit = event => {
    event.preventDefault();
    if (!draft.year.trim() || !draft.title.trim()) { setError("Please enter the year and a title."); return; }
    const entry = { ...draft, id: draft.id || uid(), year: draft.year.trim(), title: draft.title.trim(), text: draft.text.trim(), image: { ...draft.image, kind: "image" } };
    onChange(editing ? items.map(item => (item.id === entry.id ? entry : item)) : [...items, entry]);
    setDraft(blank()); setError("");
    setNotice(editing ? "Milestone updated. Click “Save page” to publish." : "Milestone added at the end. Click “Save page” to publish.");
  };
  const remove = entry => {
    if (!window.confirm(`Remove “${entry.year} · ${entry.title}” from the story?`)) return;
    onChange(items.filter(item => item.id !== entry.id));
    if (draft.id === entry.id) setDraft(blank());
    setNotice("Milestone removed. Click “Save page” to publish.");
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
        <div><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">{editing ? "EDIT MILESTONE" : "ADD MILESTONE"}</p>
          <p className="mt-1 text-[11px] text-pg-muted">Each milestone is one stop on the wavy “Our story” timeline of the About page, in the order below. While this list is empty the default story is shown.</p></div>
        {editing && <button type="button" onClick={() => { setDraft(blank()); setError(""); }} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[11px] font-bold text-pg-muted hover:text-pg-primary"><X size={14} />Cancel edit</button>}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-[140px_1fr]">
        <label className="block text-[11px] font-semibold text-pg-ink">Year<input value={draft.year} maxLength={20} onChange={set("year")} placeholder="2024" className={field} /></label>
        <label className="block text-[11px] font-semibold text-pg-ink">Title<input value={draft.title} maxLength={100} onChange={set("title")} placeholder="Growing Globally" className={field} /></label>
      </div>
      <div className="mt-4"><MediaField label="Picture (optional): sits on the wavy ribbon above the year, e.g. a transparent PNG" media={draft.image} token={token} imageOnly onChange={media => setDraft(current => ({ ...current, image: { ...media, kind: "image" } }))} /></div>
      <label className="mt-4 block text-[11px] font-semibold text-pg-ink">Description<textarea value={draft.text} maxLength={400} rows={3} onChange={set("text")} placeholder="One or two lines about what happened this year." className={field} /></label>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] p-3 text-xs text-[#b13d32]">{error}</p>}
      {notice && !error && <p role="status" className="mt-4 rounded-xl bg-pg-bg p-3 text-xs text-pg-secondary-ink">{notice}</p>}
      <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={16} />{editing ? "Update milestone" : "Add to story"}</button>
    </form>

    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
      <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">MILESTONES · {items.length}</p>
      {items.length === 0 ? <p className="mt-5 rounded-xl border border-dashed border-pg-primary/20 p-8 text-center text-xs text-pg-muted">No milestones yet. The default story (2020–2024) is shown on the page.</p>
        : <ol className="mt-5 space-y-3">
          {items.map((entry, index) => <li key={entry.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-4">
            {entry.image?.url ? <img src={entry.image.url} alt="" className="size-12 shrink-0 rounded-xl bg-white object-contain ring-1 ring-black/5" /> : <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-[9px] font-bold text-pg-muted ring-1 ring-black/5">No pic</span>}
            <span className="font-display text-xl font-extrabold text-pg-primary">{entry.year}</span>
            <div className="min-w-0 flex-1"><p className="line-clamp-1 text-sm font-extrabold text-pg-primary">{entry.title}</p>{entry.text && <p className="line-clamp-2 text-[11px] text-pg-muted">{entry.text}</p>}</div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move earlier" className={`${smallBtn} text-pg-primary`}><ArrowUp size={13} /></button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move later" className={`${smallBtn} text-pg-primary`}><ArrowDown size={13} /></button>
              <button type="button" onClick={() => { setDraft({ ...blank(), ...entry }); setError(""); setNotice(""); }} className={`${smallBtn} text-pg-primary`}><Pencil size={13} />Edit</button>
              <button type="button" onClick={() => remove(entry)} className={`${smallBtn} text-[#b13d32]`}><Trash2 size={13} />Delete</button>
            </div>
          </li>)}
        </ol>}
    </section>
  </div>;
}