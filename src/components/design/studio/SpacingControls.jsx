"use client";
import { useContext } from "react";
import { StudioCtx } from "./StudioContext";
import { Range } from "./controls";
import { NO_SPACE } from "../designModel";

const SIDES = [["t", "Top"], ["b", "Bottom"], ["l", "Left"], ["r", "Right"]];

export default function SpacingControls({ section, block }) {
  const ctx = useContext(StudioCtx);
  const space = { ...NO_SPACE, ...(block.space || {}) };
  const set = (side, value) => ctx.updateBlock(section.id, block.id, { space: { ...space, [side]: value } }, `sp${side}`);
  return <div className="space-y-4">
    <p className="text-[10px] leading-4 text-pg-muted">Inner spacing around this block — works like padding in Figma. The selection frame grows with it.</p>
    {SIDES.map(([side, label]) => <Range key={side} label={`${label} padding`} value={space[side]} min={0} max={300} step={4} unit="px" onChange={value => set(side, value)} />)}
    <button onClick={() => ctx.updateBlock(section.id, block.id, { space: { ...NO_SPACE } })} className="w-full rounded-lg border border-pg-primary/15 px-3 py-2 text-[10px] font-bold text-pg-muted hover:bg-pg-bg-soft">Reset spacing</button>
  </div>;
}
