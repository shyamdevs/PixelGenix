"use client";
import { Play } from "lucide-react";
import { ENTRANCE, HOVER, EASINGS } from "../animationPresets";
import { Check, ColorField, Range, Select, Seg } from "./controls";

export default function AnimationControls({ anim = {}, onChange, onPreview, showHover = false }) {
  const active = anim.preset && anim.preset !== "none";
  return <div className="space-y-4">
    <Select label="Entrance animation" value={anim.preset || "none"} onChange={preset => onChange({ preset })} options={ENTRANCE} />
    {active && <>
      <Seg label="Plays when" value={anim.trigger || "scroll"} onChange={trigger => onChange({ trigger })} options={[["scroll", "Scrolled into view"], ["load", "Page load"]]} />
      <Range label="Duration" value={anim.duration ?? 700} min={200} max={2000} step={50} unit="ms" onChange={duration => onChange({ duration }, "dur")} />
      <Range label="Delay" value={anim.delay ?? 0} min={0} max={2000} step={50} unit="ms" onChange={delay => onChange({ delay }, "delay")} />
      <Select label="Easing" value={anim.easing} onChange={easing => onChange({ easing })} options={EASINGS} />
    </>}
    {showHover && <>
      <Select label="Hover effect" value={anim.hover || "none"} onChange={hover => onChange({ hover })} options={HOVER} />
      <ColorField label="Hover background colour" value={anim.hoverBg} onChange={hoverBg => onChange({ hoverBg })} empty="No change" clear="Remove" />
      <ColorField label="Hover text colour" value={anim.hoverFg} onChange={hoverFg => onChange({ hoverFg })} empty="No change" clear="Remove" />
    </>}
    <button onClick={onPreview} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-pg-bg px-3 py-2.5 text-[11px] font-bold text-pg-secondary-ink transition hover:bg-pg-bg"><Play size={13} />Preview animation</button>
    <p className="text-[10px] leading-4 text-pg-muted">Animations are disabled automatically for visitors who prefer reduced motion.</p>
  </div>;
}
