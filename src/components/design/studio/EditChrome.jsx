"use client";
import { Children, useContext, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { StudioCtx, isStudioDrag, readDrag, startDrag } from "./StudioContext";

const tool = "grid h-7 w-7 place-items-center rounded-md text-white transition hover:bg-white/20";
const Toolbar = ({ onUp, onDown, onCopy, onDelete, pos = "top-1" }) => <div className={`absolute ${pos} right-2 z-40 flex gap-0.5 rounded-lg bg-pg-primary p-0.5 shadow-lg`} onClick={e => e.stopPropagation()}>
  <button title="Move up" className={tool} onClick={onUp}><ArrowUp size={13} /></button><button title="Move down" className={tool} onClick={onDown}><ArrowDown size={13} /></button>
  <button title="Duplicate" className={tool} onClick={onCopy}><Copy size={13} /></button><button title="Delete" className={`${tool} hover:!bg-red-500`} onClick={onDelete}><Trash2 size={13} /></button></div>;

export function SectionChrome({ section, children }) {
  const ctx = useContext(StudioCtx);
  const active = ctx.sel.sid === section.id && !ctx.sel.bid;
  return <div onClick={() => ctx.select(section.id, "")} className={`group/section relative ${section.enabled === false ? "opacity-40" : ""}`}>
    {children}
    <div className={`pointer-events-none absolute inset-0 z-30 border-2 transition ${active ? "border-pg-secondary" : "border-transparent group-hover/section:border-pg-secondary/40"}`} />
    <span className="pointer-events-none absolute left-2 top-2 z-30 rounded bg-pg-primary px-2 py-0.5 font-mono text-[9px] font-bold text-white opacity-0 transition group-hover/section:opacity-100 hover:bg-pg-primary-dark">{section.name}{section.enabled === false ? " · hidden" : ""}</span>
    {active && <Toolbar pos="top-2" onUp={() => ctx.moveSection(section.id, -1)} onDown={() => ctx.moveSection(section.id, 1)} onCopy={() => ctx.dupSection(section.id)} onDelete={() => ctx.removeSection(section.id)} />}
  </div>;
}

export function BlockChrome({ section, block, children }) {
  const ctx = useContext(StudioCtx);
  const [over, setOver] = useState("");
  const active = ctx.sel.bid === block.id;
  const onOver = event => {
    if (!isStudioDrag(event)) return;
    event.preventDefault(); event.stopPropagation();
    const box = event.currentTarget.getBoundingClientRect();
    setOver(event.clientY < box.top + box.height / 2 ? "before" : "after");
  };
  const onDrop = event => {
    const data = readDrag(event);
    const side = over || "after";
    setOver("");
    if (!data || data.kind === "section") return;
    event.preventDefault(); event.stopPropagation();
    ctx.drop(data, { sid: section.id, refId: block.id, side });
  };
  return <div draggable onDragStart={event => startDrag(event, { kind: "block", bid: block.id })} onDragEnd={() => setOver("")} onDragOver={onOver} onDragLeave={() => setOver("")} onDrop={onDrop}
    onClick={event => { event.stopPropagation(); ctx.select(section.id, block.id); }} onClickCapture={event => { if (event.target.closest("a")) event.preventDefault(); }} className="group/block relative cursor-pointer">
    {children}
    <div className={`pointer-events-none absolute -inset-1 z-20 rounded-lg border-2 transition ${active ? "border-pg-secondary" : "border-transparent group-hover/block:border-pg-secondary/50"}`} />
    {over && <div className={`pointer-events-none absolute left-0 right-0 z-40 h-1 rounded bg-pg-secondary ${over === "before" ? "-top-2" : "-bottom-2"}`} />}
    {active && <Toolbar onUp={() => ctx.moveBlock(section.id, block.id, -1)} onDown={() => ctx.moveBlock(section.id, block.id, 1)} onCopy={() => ctx.dupBlock(section.id, block.id)} onDelete={() => ctx.removeBlock(section.id, block.id)} />}
  </div>;
}

export function ColumnChrome({ section, col, children }) {
  const ctx = useContext(StudioCtx);
  const [over, setOver] = useState(false);
  const drop = event => {
    const data = readDrag(event);
    setOver(false);
    if (!data || data.kind === "section") return;
    event.preventDefault(); ctx.drop(data, { sid: section.id, col });
  };
  return <div onDragOver={event => { if (isStudioDrag(event)) { event.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={drop}
    className={`ds-col min-h-[72px] rounded-lg transition ${over ? "bg-pg-secondary/10 outline-dashed outline-2 outline-pg-secondary" : ""}`}>
    {children}
    {Children.count(children) === 0 && <div className="grid min-h-[72px] place-items-center rounded-lg border border-dashed border-pg-secondary/50 text-[11px] font-semibold text-pg-secondary-ink">Drop a block here</div>}
  </div>;
}
export const editChrome = { Section: SectionChrome, Block: BlockChrome, Column: ColumnChrome };
