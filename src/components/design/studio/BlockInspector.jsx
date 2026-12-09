"use client";
import { useContext, useState } from "react";
import { Trash2 } from "lucide-react";
import { StudioCtx } from "./StudioContext";
import { Seg, Tabs } from "./controls";
import AnimationControls from "./AnimationControls";
import BlockProps from "./BlockProps";
import SpacingControls from "./SpacingControls";
import ActionControls from "./ActionControls";
import { convertCardSteps } from "../convertBlock";

export default function BlockInspector({ section, block, token }) {
  const ctx = useContext(StudioCtx);
  const [tab, setTab] = useState("content");
  const set = (patch, key) => ctx.updateProps(section.id, block.id, patch, key);
  return <div>
    <Tabs tabs={[["content", "Content"], ["space", "Spacing"], ["anim", "Animation"]]} value={tab} onChange={setTab} />
    <div className="space-y-4 p-4">
      <p className="font-mono text-[9px] font-bold uppercase tracking-[1.4px] text-pg-secondary-ink">{block.type} block</p>
      {tab === "content" && <>
        {["cards", "steps"].includes(block.type) && <Seg label="Block style" value={block.type} onChange={to => ctx.updateBlock(section.id, block.id, { type: to, props: convertCardSteps(block, to) })} options={[["cards", "Image cards"], ["steps", "Numbered steps"]]} />}
        <BlockProps block={block} token={token} set={set} />
        {section.columns > 1 && <Seg label="Column" value={Math.min(block.col || 0, section.columns - 1) + 1} onChange={v => ctx.updateBlock(section.id, block.id, { col: Number(v) - 1 })} options={Array.from({ length: section.columns }, (_, i) => i + 1)} />}
        {block.type !== "form" && <ActionControls section={section} block={block} />}
        <button onClick={() => ctx.removeBlock(section.id, block.id)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2.5 text-[11px] font-bold text-red-500 transition hover:bg-red-100"><Trash2 size={13} />Delete block</button>
      </>}
      {tab === "space" && <SpacingControls section={section} block={block} />}
      {tab === "anim" && <AnimationControls showHover anim={block.anim} onChange={(patch, key) => ctx.updateAnim(section.id, block.id, patch, key)} onPreview={ctx.replay} />}
    </div>
  </div>;
}
