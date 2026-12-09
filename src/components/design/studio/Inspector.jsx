"use client";
import { useContext } from "react";
import { MousePointer2 } from "lucide-react";
import { StudioCtx } from "./StudioContext";
import SectionInspector from "./SectionInspector";
import BlockInspector from "./BlockInspector";

export default function Inspector({ token }) {
  const { design, sel } = useContext(StudioCtx);
  const section = design.sections.find(s => s.id === sel.sid);
  const block = section?.blocks.find(b => b.id === sel.bid);
  if (!section) return <div className="p-6 text-center text-[11px] leading-5 text-pg-muted"><MousePointer2 className="mx-auto mb-3 text-pg-secondary" size={22} />Click a section or any block on the page to edit its content, layout and animation here.</div>;
  return block ? <BlockInspector key={block.id} section={section} block={block} token={token} /> : <SectionInspector key={section.id} section={section} token={token} />;
}
