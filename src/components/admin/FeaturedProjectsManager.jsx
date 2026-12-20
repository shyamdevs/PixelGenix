"use client";
import { featuredTypeOf } from "../public/webdev/webProjectsConfig";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import FeaturedSettingsForm from "./FeaturedSettingsForm";
import FeaturedProjectForm from "./FeaturedProjectForm";
import { uid } from "./pageBuilder";

const card = "rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6";
const eyebrow = "font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink";
const blank = () => ({ id: uid(), title: "", category: "", type: "static", summary: "", liveUrl: "", image: { kind: "image", source: "url", url: "" } });
const small = "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-bold transition disabled:opacity-30";

/** Admin of the Web Development scroll showcase - same flow as the Videos page: fill the form, press "Add project", it appears as a card below.
 *  The order of the cards is the order on the ribbon / grid / sphere. Everything goes live with "Save all changes" (bottom right). */
export default function FeaturedProjectsManager({ settings = {}, projects = [], token, onChange }) {
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState("");
  const commit = next => { onChange({ featuredProjects: next }); setNotice("Done - now press \"Save all changes\" (bottom right) to publish it on the website."); };
  const submit = project => { commit(projects.some(p => p.id === project.id) ? projects.map(p => (p.id === project.id ? project : p)) : [...projects, project]); setForm(null); };
  const move = (index, step) => {
    const next = [...projects], target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]]; commit(next);
  };
  return <div className="space-y-6">
    <section className={card}>
      <p className={eyebrow}>SCROLL SHOWCASE · TEXTS</p>
      <p className="mb-4 mt-1 text-[11px] text-pg-muted">Shown right after the hero of this page. Texts change after "Save all changes".</p>
      <FeaturedSettingsForm settings={settings} onChange={featuredSettings => { onChange({ featuredSettings }); setNotice("Texts changed - press \"Save all changes\" to publish."); }} />
    </section>
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className={eyebrow}>FEATURED PROJECTS · {projects.length}</p><p className="mt-1 text-[11px] text-pg-muted">Best with 12 projects.</p></div>
        {!form && <button type="button" onClick={() => setForm(blank())} className="inline-flex items-center gap-1.5 rounded-xl bg-pg-primary px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><Plus size={14} />Add project</button>}
      </div>
      {notice && <p role="status" className="mt-4 rounded-xl border border-pg-secondary/30 bg-pg-bg px-4 py-3 text-[11px] font-semibold text-pg-primary">{notice}</p>}
      {form && <div className="mt-4"><FeaturedProjectForm key={form.id} initial={form} token={token} onSubmit={submit} onCancel={() => setForm(null)} /></div>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((item, index) => <article key={item.id} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-pg-bg-soft">
          <div className="aspect-[16/10] bg-pg-night">{item.image?.url && <img src={item.image.url} alt={item.title} className="h-full w-full object-cover" />}</div>
          <div className="p-4"><p className="font-mono text-[9px] font-bold uppercase tracking-[1.2px] text-pg-secondary-ink">#{index + 1} · {featuredTypeOf(item)} · {item.category || "—"}</p>
            <h3 className="mt-1 text-sm font-extrabold text-pg-primary">{item.title}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setForm({ ...item })} className={`${small} border-pg-primary/15 text-pg-primary hover:bg-pg-bg`}><Pencil size={13} />Edit</button>
              <button type="button" onClick={() => commit(projects.filter(p => p.id !== item.id))} className={`${small} border-red-200 text-red-700 hover:bg-red-50`}><Trash2 size={13} />Delete</button>
              <button type="button" aria-label="Move earlier" disabled={index === 0} onClick={() => move(index, -1)} className={`${small} border-pg-primary/15 text-pg-primary`}><ArrowUp size={13} /></button>
              <button type="button" aria-label="Move later" disabled={index === projects.length - 1} onClick={() => move(index, 1)} className={`${small} border-pg-primary/15 text-pg-primary`}><ArrowDown size={13} /></button></div></div>
        </article>)}
      </div>
      {!projects.length && !form && <p className="mt-4 rounded-xl border border-dashed border-pg-primary/20 p-6 text-center text-[11px] text-pg-muted">No featured projects yet. Click "Add project".</p>}
    </section>
  </div>;
}
