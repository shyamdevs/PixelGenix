"use client";
import { managedLayers } from "./ManagedPreview";
import { useContext } from "react";
import { Copy, Eye, EyeOff, GripVertical, Trash2 } from "lucide-react";
import { StudioCtx, SECTION_MIME, isStudioDrag, readDrag, startDrag } from "./StudioContext";

const snippet = block => {
  const p = block.props || {};
  return String(p.text || p.label || p.formName || p.component || p.items?.[0]?.title || p.items?.[0]?.value || "").slice(0, 26);
};
const icon = "grid h-6 w-6 shrink-0 place-items-center rounded-md text-pg-muted transition hover:bg-pg-bg hover:text-pg-secondary-ink";

export default function LayersPanel() {
  const { previewFrame, pageKind, pageContent, design, sel, select, updateSection, dupSection, removeSection, reorderSection, pageRef } = useContext(StudioCtx);
  const layers = managedLayers(pageKind, pageContent);
  const jump = id => {
    const frame = previewFrame.current;
    const target = frame?.contentDocument?.querySelector(`[data-managed="${id}"]`);
    const scroller = frame?.closest(".overflow-auto");
    if (!target || !scroller) return;
    const rect = frame.getBoundingClientRect();
    const offset = target.getBoundingClientRect().top * rect.width / frame.offsetWidth;
    scroller.scrollTop += rect.top + offset - scroller.getBoundingClientRect().top - 12;
  };
  const managed = layers.length ? <div className="my-2 rounded-xl bg-pg-bg-soft p-3">
    <p className="text-[11px] font-bold text-pg-primary">Built-in sections</p>
    <p className="my-2 text-[10px] leading-4 text-pg-muted">{pageKind === "mobileApp" ? "Edit app cards in App Services, Industries, Technology Stack, Featured Projects and FAQ. View live for motion." : pageKind === "editing" ? "Use Video Services, Creative Portfolio, Editing Tools and Industries to manage cards. Open the live page for playback." : pageKind === "graphic" ? "Edit cards in Design Services, Creative Portfolio, Industries and Design Tools. View live for motion." : pageKind === "automation" ? "Use the Services, Tools & Technologies and Industries tabs to edit cards. View live for scroll effects." : pageKind === "webdev"
      ? "Edit projects in the project tabs. View live for scroll effects."
      : "Edit courses and classes in their respective admin tabs."}</p>
    {layers.map(([id, label]) => <button key={id} type="button" onClick={() => jump(id)}
      className="block w-full rounded-md px-2 py-2 text-left text-[11px] font-semibold text-pg-primary hover:bg-white">{label}</button>)}
  </div> : null;
  const insertAt = pageKind === "webdev" ? design.sections.findIndex(s => s.enabled !== false) : -1;
  if (!design.sections.length && !managed) return <div className="space-y-2 p-5 text-center text-[11px] leading-5 text-pg-muted"><p>No sections yet. Open the <b>Add</b> tab and pick a template.</p><p className="text-[10px]">Open another page, then drag its section onto this page's menu or submenu in the sidebar.</p></div>;
  return <div className="space-y-1 p-2">{!!design.sections.length && <p className="px-2 pb-2 text-[9px] leading-4 text-pg-muted">Drag a section onto any menu or submenu in the sidebar to move it there.</p>}{design.sections.map((section, index) => {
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
      {index === insertAt && managed}
    </div>;
  })}{insertAt < 0 && managed}</div>;
}
