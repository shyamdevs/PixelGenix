"use client";
import { useContext } from "react";
import { StudioCtx } from "./StudioContext";
import { Select } from "./controls";

/** "When this block is clicked → open popup" selector shown for every block. */
export default function ActionControls({ section, block }) {
  const ctx = useContext(StudioCtx);
  const popups = ctx.popups || [];
  return <div className="space-y-3 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">CLICK ACTION</p>
    {popups.length
      ? <Select label={["cards", "steps"].includes(block.type) ? "Default popup for every card (each card can override it)" : "When this block is clicked"} value={block.popupId || ""} onChange={popupId => ctx.updateBlock(section.id, block.id, { popupId })} options={[["", "Nothing (normal link)"], ...popups.map(popup => [popup.id, `Open popup: ${popup.name}`])]} />
      : <p className="text-[10px] leading-4 text-pg-muted">No popups yet. Create one in the <b>Popups</b> tab on the left.</p>}
    {block.popupId && <p className="text-[10px] leading-4 text-pg-muted">Works on the live page. In this editor, clicks only select blocks.</p>}
  </div>;
}
