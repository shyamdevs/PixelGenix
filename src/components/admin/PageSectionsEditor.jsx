"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Layers3, Plus, Trash2 } from "lucide-react";
import { makeSection } from "./pageBuilder";
import SectionEditor from "./SectionEditor";
const presets = [["hero", "Hero section"], ["cards", "Card grid"], ["content", "Content section"], ["custom", "Custom section"]];
export default function PageSectionsEditor({ sections, onChange, token }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  useEffect(() => { if (!sections.some(section => section.id === activeId)) setActiveId(sections[0]?.id || ""); }, [sections, activeId]);
  const active = sections.find(section => section.id === activeId);
  const add = type => { const section = makeSection(type); onChange([...sections, section]); setActiveId(section.id); };
  const update = patch => onChange(sections.map(section => section.id === activeId ? patch : section));
  const move = direction => { const index = sections.findIndex(section => section.id === activeId); const next = index + direction; if (next < 0 || next >= sections.length) return; const copy = [...sections]; [copy[index], copy[next]] = [copy[next], copy[index]]; onChange(copy); };
  const remove = () => { const next = sections.filter(section => section.id !== activeId); onChange(next); setActiveId(next[0]?.id || ""); };
  return <section className="space-y-4"><header><p className="font-mono text-[9px] font-bold tracking-[1.5px] text-pg-secondary-ink">VISUAL PAGE BUILDER</p><h3 className="mt-1 text-lg font-extrabold text-pg-primary">Build this page without coding</h3><p className="mt-1 text-[11px] text-pg-muted">Add sections, create labels and inputs, enter content and save. Your forms stay attached to this page.</p></header>
    <div className="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)]"><aside className="rounded-xl border border-pg-primary/10 bg-white p-3"><div className="mb-2 flex items-center gap-2 text-xs font-extrabold text-pg-primary"><Layers3 size={15} />Page sections</div>
      {sections.map((section, index) => <div key={section.id} className={`mb-1 flex items-center gap-1 rounded-lg p-1 ${activeId === section.id ? "bg-pg-bg" : "hover:bg-pg-bg-soft"}`}><button onClick={() => setActiveId(section.id)} className="min-w-0 flex-1 truncate px-2 py-2 text-left text-[11px] font-semibold text-pg-ink">{index + 1}. {section.name}</button><button title="Move up" onClick={() => { setActiveId(section.id); const n = [...sections]; const i = n.findIndex(s => s.id === section.id); if (i > 0) { [n[i], n[i - 1]] = [n[i - 1], n[i]]; onChange(n); } }} className="p-1 text-pg-muted"><ArrowUp size={12} /></button><button title="Move down" onClick={() => { setActiveId(section.id); const n = [...sections]; const i = n.findIndex(s => s.id === section.id); if (i < n.length - 1) { [n[i], n[i + 1]] = [n[i + 1], n[i]]; onChange(n); } }} className="p-1 text-pg-muted"><ArrowDown size={12} /></button></div>)}
      <div className="mt-3 border-t border-pg-primary/10 pt-3"><p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-pg-muted">Add section</p><div className="grid grid-cols-2 gap-2">{presets.map(([type, label]) => <button key={type} onClick={() => add(type)} className="rounded-lg border border-pg-secondary/25 px-2 py-2 text-[10px] font-bold text-pg-secondary-ink transition hover:-translate-y-0.5 hover:bg-pg-bg"><Plus size={12} className="mr-1 inline" />{label}</button>)}</div></div>
    </aside><div className="min-w-0">{active ? <><div className="mb-3 flex items-center justify-between"><h4 className="text-xs font-bold text-pg-primary">Editing: {active.name}</h4><button onClick={remove} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-[10px] font-bold text-red-500"><Trash2 size={13} />Remove section</button></div><SectionEditor section={active} onChange={update} token={token} /></> : <div className="rounded-xl border border-dashed border-pg-primary/20 bg-white p-10 text-center text-xs text-pg-muted">Choose a section preset to build your page.</div>}</div></div>
  </section>;
}
