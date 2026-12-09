"use client";
import { ExternalLink, FileInput, Monitor, Play, Redo2, Save, Smartphone, Tablet, Undo2 } from "lucide-react";

const btn = "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold transition disabled:opacity-35";
const DEVICE_ICONS = [["desktop", Monitor, "Desktop · 1440px"], ["tablet", Tablet, "Tablet · 820px"], ["mobile", Smartphone, "Mobile · 390px"]];

export default function StudioToolbar({ device, onDevice, st, saving, onSave, onImport, canImport, pageUrl }) {
  return <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pg-primary/10 bg-white px-3 py-2">
    <div className="flex items-center gap-1">
      <div className="mr-2 flex rounded-lg bg-pg-bg p-1">{DEVICE_ICONS.map(([id, Icon, label]) => <button key={id} type="button" title={label} aria-label={`Switch to ${label} responsive preview`} aria-pressed={device === id} onClick={() => onDevice(id)} className={`grid h-7 w-9 place-items-center rounded-md transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-primary-dark ${device === id ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted hover:text-pg-primary"}`}><Icon size={15} /></button>)}</div>
      <button title="Undo (Ctrl+Z)" disabled={!st.canUndo} onClick={st.undo} className={`${btn} text-pg-muted hover:bg-pg-bg-soft`}><Undo2 size={15} /></button>
      <button title="Redo (Ctrl+Y)" disabled={!st.canRedo} onClick={st.redo} className={`${btn} text-pg-muted hover:bg-pg-bg-soft`}><Redo2 size={15} /></button>
      <button onClick={st.replay} className={`${btn} text-pg-secondary-ink hover:bg-pg-bg`}><Play size={14} />Play animations</button>
      {canImport && <button onClick={onImport} className={`${btn} text-pg-muted hover:bg-pg-bg-soft`}><FileInput size={14} />Import form sections</button>}
    </div>
    <div className="flex items-center gap-2">
      <a href={pageUrl} target="_blank" rel="noreferrer" className={`${btn} text-pg-secondary-ink hover:bg-pg-bg`}><ExternalLink size={14} />View live</a>
      <button onClick={onSave} disabled={saving} className={`${btn} bg-pg-primary text-white hover:bg-pg-primary-dark`}><Save size={14} />{saving ? "Saving…" : "Save page"}</button>
    </div>
  </div>;
}
