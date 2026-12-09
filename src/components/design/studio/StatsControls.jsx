"use client";
import { useContext } from "react";
import { Play } from "lucide-react";
import { StudioCtx } from "./StudioContext";
import { Check, Range } from "./controls";

export default function StatsControls({ props, onChange }) {
  const ctx = useContext(StudioCtx);
  return <div className="space-y-4 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">COUNT-UP ANIMATION</p>
    <Check label="Count up from 0 when visible" value={props.countUp !== false} onChange={countUp => onChange({ countUp })} />
    {props.countUp !== false && <Range label="Count-up duration" value={props.countDuration || 2000} min={500} max={6000} step={100} unit="ms" onChange={countDuration => onChange({ countDuration }, "cd")} />}
    <button onClick={ctx.replay} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-pg-bg px-3 py-2.5 text-[11px] font-bold text-pg-secondary-ink hover:bg-pg-bg"><Play size={13} />Play count-up</button>
    <p className="text-[10px] leading-4 text-pg-muted">Works with values like 16K+, 3.5x, 98% or ₹10Cr+ — the number counts, the symbols stay. Text without a number is shown as it is.</p>
  </div>;
}
