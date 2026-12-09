"use client";
import { ColorField, Seg } from "./controls";

const FX = [["none", "None"], ["lift", "Lift"], ["scale", "Scale"], ["glow", "Glow"]];

/** Card background, hover effect and hover colours for Card grid / Numbered steps blocks. */
export default function CardHoverControls({ props, onChange, badge = false }) {
  const none = { empty: "No change", clear: "Remove" };
  return <div className="space-y-4 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">CARD COLOURS &amp; HOVER</p>
    <Seg label="Hover effect on each card" value={props.hoverFx || "lift"} onChange={hoverFx => onChange({ hoverFx })} options={FX} />
    <ColorField label="Card background" value={props.cardBg} onChange={cardBg => onChange({ cardBg })} empty="White" clear="Back to white" />
    <ColorField label="Card colour on hover" value={props.hoverBg} onChange={hoverBg => onChange({ hoverBg })} {...none} />
    <ColorField label="Text colour on hover" value={props.hoverFg} onChange={hoverFg => onChange({ hoverFg })} {...none} />
    {badge && <ColorField label="Number badge colour on hover" value={props.hoverBadge} onChange={hoverBadge => onChange({ hoverBadge })} {...none} />}
  </div>;
}
