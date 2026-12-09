"use client";
import { useContext } from "react";
import { AlignLeft, ClipboardList, Hash, Heading1, ImageIcon, LayoutGrid, ListOrdered, Minus, MousePointerClick, MoveVertical, Quote, Tag, Video } from "lucide-react";
import { StudioCtx, startDrag } from "./StudioContext";
import { TEMPLATES } from "../sectionTemplates";
import { codeSectionList, codeSectionTemplate } from "../../code-sections/helpers";

export const BLOCKS = [
  ["heading", "Heading", Heading1], ["text", "Text", AlignLeft], ["image", "Image", ImageIcon], ["video", "Video", Video],
  ["button", "Button", MousePointerClick], ["cards", "Card grid", LayoutGrid], ["stats", "Numbers", Hash],
  ["badge", "Label pill", Tag], ["steps", "Process steps", ListOrdered], ["form", "Form", ClipboardList], ["quote", "Quote", Quote], ["spacer", "Spacer", MoveVertical], ["divider", "Divider", Minus],
];
const caption = "mb-2 mt-1 px-1 font-mono text-[9px] font-bold tracking-[1.4px] text-pg-muted";

export default function AddPanel() {
  const ctx = useContext(StudioCtx);
  const codeSections = codeSectionList();
  return <div className="space-y-5 p-3">
    <div><p className={caption}>BLOCKS — DRAG ONTO THE PAGE OR CLICK</p>
      <div className="grid grid-cols-2 gap-2">{BLOCKS.map(([type, label, Icon]) => <button key={type} draggable onDragStart={event => startDrag(event, { kind: "new", type })} onClick={() => ctx.addBlock(type)}
        className="flex flex-col items-center gap-1.5 rounded-xl border border-pg-primary/10 bg-white px-2 py-3 text-[10px] font-bold text-pg-ink transition hover:-translate-y-0.5 hover:border-pg-secondary/50 hover:bg-pg-bg hover:text-pg-secondary-ink"><Icon size={18} />{label}</button>)}</div></div>
    <div><p className={caption}>SECTION TEMPLATES</p>
      <div className="space-y-2">{TEMPLATES.map(t => <button key={t.id} onClick={() => ctx.addSection(t.build())} className="w-full rounded-xl border border-pg-primary/10 bg-white p-3 text-left transition hover:border-pg-secondary/50 hover:bg-pg-bg"><span className="block text-[11px] font-bold text-pg-primary">{t.label}</span><span className="text-[10px] text-pg-muted">{t.desc}</span></button>)}</div></div>
    {codeSections.length > 0 && <div><p className={caption}>CODE SECTIONS — REACT + TAILWIND</p>
      <div className="space-y-2">{codeSections.map(item => <button key={item.key} onClick={() => ctx.addSection(codeSectionTemplate(item.key))} className="w-full rounded-xl border border-dashed border-pg-secondary/60 bg-white p-3 text-left transition hover:bg-pg-bg"><span className="block text-[11px] font-bold text-pg-primary">{"</>"} {item.label}</span><span className="text-[10px] text-pg-muted">{item.description}</span></button>)}</div></div>}
  </div>;
}
