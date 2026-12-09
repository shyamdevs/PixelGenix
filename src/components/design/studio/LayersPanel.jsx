"use client";
import { useContext } from "react";
import { Copy, Eye, EyeOff, GripVertical, Trash2 } from "lucide-react";
import { StudioCtx, SECTION_MIME, isStudioDrag, readDrag, startDrag } from "./StudioContext";

const snippet = block => {
  const p = block.props || {};
  return String(p.text || p.label || p.formName || p.component || p.items?.[0]?.title || p.items?.[0]?.value || "").slice(0, 26);
};
const icon = "grid h-6 w-6 shrink-0 place-items-center rounded-md text-pg-muted transition hover:bg-pg-bg hover:text-pg-secondary-ink";

export default function LayersPanel() {
  const { design, sel, select, updateSection, dupSection, removeSection, reorderSection, pageRef } = useContext(StudioCtx);
  if (!design.sections.length) return <div className="space-y-2 p-5 text-center text-[11px] leading-5 text-pg-muted"><p>No sections yet. Open the <b>Add</b> tab and pick a template.</p><p className="text-[10px]">Open another page, then drag its section onto this page's menu or submenu in the sidebar.</p></div>;
  return <div className="space-y-1 p-2"><p className="px-2 pb-2 text-[9px] leading-4 text-pg-muted">Drag a section onto any menu or submenu in the sidebar to move it there.</p>{design.sections.map((section, index) => {
    const active = sel.sid === section.id && !sel.bid;
    return <div key={section.id} onDragOver={event => isStudioDrag(event) && event.preventDefault()} onDrop={event => { const data = readDrag(event); if (data?.kind === "section") reorderSection(data.sid, section.id); }}>
      <div draggable onDragStart={event => { startDrag(event, { kind: "section", sid: section.id }); event.dataTransfer.setData(SECTION_MIME, JSON.stringify({ sourcePage: pageRef, sectionId: section.id })); event.dataTransfer.effectAllowed = "move"; }} className={`group flex items-center gap-1 rounded-lg px-1 ${active ? "bg-pg-bg" : "hover:bg-pg-bg-soft"}`}>
        <GripVertical size={13} className="shrink-0 cursor-grab text-pg-muted" />
        <button onClick={() => select(section.id)} className={`min-w-0 flex-1 truncate py-2 text-left text-[11px] ${active ? "font-bold text-pg-secondary-ink" : "font-semibold text-pg-ink"}`}>{index + 1}. {section.name}</button>
        <button title="Show / hide" className={icon} onClick={() => updateSection(section.id, { enabled: section.enabled === false })}>{section.enabled === false ? <EyeOff size={13} /> : <Eye size={13} />}</button>
        <button title="Duplicate" className={`${icon} opacity-0 group-hover:opacity-100`} onClick={() => dupSection(section.id)}><Copy size={12} /></button>
        <button title="Delete" className={`${icon} opacity-0 hover:!bg-red-50 hover:!text-red-500 group-hover:opacity-100`} onClick={() => window.confirm(`Delete "${section.name}"?`) && removeSection(section.id)}><Trash2 size={12} /></button>
      </div>
      <div className="ml-5 border-l border-pg-primary/10 pl-2">{section.blocks.map(block => <button key={block.id} onClick={() => select(section.id, block.id)}
        className={`flex w-full items-center gap-2 truncate rounded-md px-2 py-1.5 text-left text-[10px] ${sel.bid === block.id ? "bg-pg-bg font-bold text-pg-secondary-ink" : "text-pg-muted hover:bg-pg-bg-soft"}`}>
        <span className="font-mono uppercase text-pg-secondary-ink">{block.type}</span><span className="truncate">{snippet(block)}</span></button>)}</div>
    </div>;
  })}</div>;
}
