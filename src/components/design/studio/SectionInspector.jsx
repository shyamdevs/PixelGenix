"use client";
import { useContext, useState } from "react";
import MediaField from "../../admin/MediaField";
import { StudioCtx } from "./StudioContext";
import { Check, Range, Select, Seg, Tabs, TextField } from "./controls";
import AnimationControls from "./AnimationControls";

const SWATCHES = [["white", "#ffffff", "White"], ["soft", "#e8f6ff", "Soft"], ["navy", "#0b3d91", "Navy"], ["brand", "linear-gradient(135deg,#19166b,#0b3d91 55%,#2b86d9)", "Brand"], ["custom", "conic-gradient(#3ba7f2,#0b3d91,#fff,#3ba7f2)", "Custom"]];
const WIDTHS = [[720, "Narrow · 720"], [900, "Medium · 900"], [1100, "Wide · 1100"], [1200, "Standard · 1200"], [1400, "Extra wide · 1400"], [2400, "Full width (edge to edge)"]];

export default function SectionInspector({ section, token }) {
  const ctx = useContext(StudioCtx);
  const [tab, setTab] = useState("layout");
  const set = (patch, key) => ctx.updateSection(section.id, patch, key);
  return <div>
    <Tabs tabs={[["layout", "Layout"], ["bg", "Background"], ["anim", "Animation"]]} value={tab} onChange={setTab} />
    <div className="space-y-4 p-4">
      {tab === "layout" && <>
        <TextField label="Section name" value={section.name} onChange={name => set({ name }, "n")} />
        <Seg label="Columns" value={section.columns} onChange={columns => set({ columns })} options={[1, 2, 3, 4]} />
        <Seg label="Vertical align" value={section.valign || "start"} onChange={valign => set({ valign })} options={[["start", "Top"], ["center", "Center"]]} />
        <Range label="Space between blocks" value={section.gap} min={0} max={96} step={4} unit="px" onChange={gap => set({ gap }, "g")} />
        <Range label="Top / bottom padding" value={section.paddingY} min={0} max={320} step={4} unit="px" onChange={paddingY => set({ paddingY }, "p")} />
        <Range label="Left / right padding" value={section.paddingX ?? 32} min={0} max={400} step={4} unit="px" onChange={paddingX => set({ paddingX }, "px")} />
        <Range label="Minimum height (0 = automatic)" value={section.minHeight || 0} min={0} max={1200} step={20} unit="px" onChange={minHeight => set({ minHeight }, "mh")} />
        <Select label="Content width" value={section.maxWidth} onChange={v => set({ maxWidth: Number(v) })} options={WIDTHS} />
        <Check label="Show this section on the website" value={section.enabled !== false} onChange={enabled => set({ enabled })} />
      </>}
      {tab === "bg" && <>
        <div><span className="text-[10px] font-semibold text-pg-muted">Background</span>
          <div className="mt-2 grid grid-cols-5 gap-2">{SWATCHES.map(([id, css, label]) => <button key={id} title={label} onClick={() => set({ bg: id })} style={{ background: css }} className={`h-10 rounded-lg border-2 transition ${section.bg === id ? "border-pg-secondary shadow-[0_0_0_3px_rgba(59,167,242,.2)]" : "border-pg-primary/15"}`} />)}</div></div>
        {section.bg === "custom" && <div className="flex items-end gap-3"><label className="text-[10px] font-semibold text-pg-muted">Color<input type="color" value={section.customBg} onChange={e => set({ customBg: e.target.value })} className="mt-1 block h-9 w-14 cursor-pointer rounded-lg border border-pg-primary/15 bg-white p-1" /></label>
          <div className="flex-1"><Seg label="Text color" value={section.tone} onChange={tone => set({ tone })} options={[["dark", "Dark text"], ["light", "Light text"]]} /></div></div>}
        <MediaField label="Background image / video (optional)" media={section.bgImage} token={token} onChange={bgImage => set({ bgImage })} />
        {section.bgImage?.url && <Range label="Dark overlay" value={section.overlay} min={0} max={90} step={5} unit="%" onChange={overlay => set({ overlay }, "o")} />}
      </>}
      {tab === "anim" && <>
        <AnimationControls anim={section.anim} onChange={(patch, key) => ctx.updateAnim(section.id, "", patch, key)} onPreview={ctx.replay} />
        <Range label="Stagger blocks inside" value={section.stagger || 0} min={0} max={500} step={20} unit="ms" onChange={stagger => set({ stagger }, "st")} />
      </>}
    </div>
  </div>;
}
