"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import ProjectGalleryFields from "./ProjectGalleryFields";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";
import { WEB_TYPES } from "../public/webdev/webProjectsConfig";

const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6";
const eyebrow = "font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink";
const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const small = "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-bold transition disabled:opacity-30";
const blank = type => ({ id: uid(), type, title: "", summary: "", liveUrl: "", tags: [], image: { kind: "image", source: "url", url: "" } });
const HINT = {
  static: "Shown as columns that rise up from below and settle into a grid.",
  dynamic: "Shown as tilted tiles that gather in the middle and fly out into a full grid.",
  ecommerce: "Shown as a slanted shelf of cards that slide sideways while you scroll.",
};

function ProjectForm({ initial, token, onSubmit, onCancel }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(initial), [busy, setBusy] = useState(false), [error, setError] = useState(""), [tags, setTags] = useState((initial.tags || []).join(", "));
  const set = change => { setDraft(current => ({ ...current, ...change })); setError(""); };
  const submit = () => {
    if (!draft.title.trim()) return setError("Please write the project title.");
    if (!draft.image?.url) return setError("Please upload a screenshot (or paste its URL) - without a picture the project cannot be shown.");
    onSubmit({ ...draft, title: draft.title.trim(), tags: tags.split(",").map(t => t.trim()).filter(Boolean).slice(0, 8) });
  };
  return <div className="rounded-2xl border border-pg-secondary/40 bg-pg-bg-soft p-4 sm:p-5">
    <p className={eyebrow}>{initial.title ? "EDIT WEBSITE PROJECT" : "NEW WEBSITE PROJECT"}</p>
    <p className="mt-3 text-[11px] font-semibold text-pg-ink">Website type</p>
    <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Website type">
      {WEB_TYPES.map(t => <button key={t.id} type="button" role="radio" aria-checked={draft.type === t.id} onClick={() => set({ type: t.id })}
        className={`rounded-xl border px-3 py-3 text-xs font-bold transition ${draft.type === t.id ? "border-pg-primary bg-pg-primary text-white" : "border-pg-primary/15 bg-white text-pg-primary hover:bg-pg-bg"}`}>{t.label}</button>)}
    </div>
    <p className="mt-2 text-[11px] text-pg-muted">{HINT[draft.type]}</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="block text-[11px] font-semibold text-pg-ink">Title<input maxLength={120} value={draft.title} onChange={e => set({ title: e.target.value })} className={field} /></label>
      <label className="block text-[11px] font-semibold text-pg-ink">Live website link (optional, https://...)<input maxLength={1000} value={draft.liveUrl || ""} onChange={e => set({ liveUrl: e.target.value })} className={field} /></label>
      <label className="block text-[11px] font-semibold text-pg-ink sm:col-span-2">Short description ({draft.summary?.length || 0}/300)<textarea rows={3} maxLength={300} value={draft.summary || ""} onChange={e => set({ summary: e.target.value })} className={field} placeholder="What did you build for this project?" /></label>
      <label className="block text-[11px] font-semibold text-pg-ink sm:col-span-2">Search keywords (comma separated, optional)<input value={tags} onChange={e => setTags(e.target.value)} className={field} placeholder="restaurant, booking, react" /></label>
    </div>
    <ProjectGalleryFields draft={draft} set={set} token={token} busy={adding} onBusy={setAdding}/>
    <div className="mt-3"><MediaField label={draft.type === "static" ? "Project screenshot (portrait or square works best)" : "Project screenshot (landscape, about 3:2)"} imageOnly onBusy={setBusy} media={draft.image || {}} token={token} onChange={image => set({ image: { ...image, kind: "image" } })} /></div>
    {error && <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">{error}</p>}
    <div className="mt-4 flex gap-2">
      <button type="button" disabled={busy || adding} onClick={submit} className="rounded-xl bg-pg-primary px-5 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark disabled:opacity-50">{initial.title ? "Update project" : "Add project"}</button>
      <button type="button" onClick={onCancel} className="rounded-xl border border-pg-primary/15 bg-white px-5 py-2.5 text-[11px] font-bold text-pg-primary transition hover:bg-pg-bg">Cancel</button>
    </div>
  </div>;
}

/** Admin of the Static / Dynamic / E-commerce projects on the Web Development page: pick the type, fill the form, press "Add project".
 *  The "See all" page of each type lists everything added here. Goes live with "Save page". */
export default function WebProjectsManager({ projects = [], token, onChange }) {
  const [form, setForm] = useState(null), [tab, setTab] = useState("static"), [notice, setNotice] = useState("");
  const commit = next => { onChange({ webProjects: next }); setNotice("Done - now press \"Save page\" (top right) to publish it on the website."); };
  const typeOf = p => p.type || "static";
  const submit = project => {
    commit(projects.some(p => p.id === project.id) ? projects.map(p => (p.id === project.id ? project : p)) : [...projects, project]);
    setTab(project.type); setForm(null);
  };
  const move = (item, step) => { // moves within its own type only
    const same = projects.filter(p => typeOf(p) === typeOf(item)), at = same.findIndex(p => p.id === item.id), other = same[at + step];
    if (!other) return;
    const next = [...projects], a = next.findIndex(p => p.id === item.id), b = next.findIndex(p => p.id === other.id);
    [next[a], next[b]] = [next[b], next[a]]; commit(next);
  };
  const shown = projects.filter(p => typeOf(p) === tab);
  return <div className="space-y-6">
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className={eyebrow}>WEBSITE PROJECTS · {projects.length}</p><p className="mt-1 text-[11px] text-pg-muted">Shown after the featured showcase, one animated section per type. "See all" opens that type's own page with search.</p></div>
        {!form && <button type="button" onClick={() => setForm(blank(tab))} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-primary px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={14} />Add project</button>}
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-pg-secondary/30 bg-pg-bg px-4 py-3 text-[11px] font-semibold text-pg-primary">{notice}</p>}
      {form && <div className="mt-4"><ProjectForm key={form.id} initial={form} token={token} onSubmit={submit} onCancel={() => setForm(null)} /></div>}
    </section>
    <section className={card}>
      <div className="inline-flex flex-wrap rounded-xl bg-pg-bg p-1">
        {WEB_TYPES.map(t => <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`rounded-lg px-4 py-2 text-[11px] font-bold transition ${tab === t.id ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`}>{t.label} · {projects.filter(p => typeOf(p) === t.id).length}</button>)}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((item, index) => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
          <div className="aspect-[16/10] bg-pg-night">{item.image?.url && <img src={item.image.url} alt={item.title} className="h-full w-full object-cover" />}</div>
          <div className="p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[1.2px] text-pg-secondary-ink">#{index + 1} · {WEB_TYPES.find(t => t.id === typeOf(item))?.label}</p>
            <h3 className="mt-1 text-sm font-extrabold text-pg-primary">{item.title}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setForm({ ...item })} className={`${small} border-pg-primary/15 text-pg-primary hover:bg-pg-bg`}><Pencil size={13} />Edit</button>
              <button type="button" onClick={() => commit(projects.filter(p => p.id !== item.id))} className={`${small} border-red-200 text-red-700 hover:bg-red-50`}><Trash2 size={13} />Delete</button>
              <button type="button" aria-label="Move earlier" disabled={index === 0} onClick={() => move(item, -1)} className={`${small} border-pg-primary/15 text-pg-primary`}><ArrowUp size={13} /></button>
              <button type="button" aria-label="Move later" disabled={index === shown.length - 1} onClick={() => move(item, 1)} className={`${small} border-pg-primary/15 text-pg-primary`}><ArrowDown size={13} /></button>
            </div>
          </div>
        </article>)}
      </div>
      {!shown.length && !form && <p className="mt-4 rounded-xl border border-dashed border-pg-primary/20 p-6 text-center text-[11px] text-pg-muted">No {WEB_TYPES.find(t => t.id === tab)?.label.toLowerCase()} projects yet. Click "Add project".</p>}
    </section>
  </div>;
}

