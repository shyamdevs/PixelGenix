"use client";
import MediaField from "../../admin/MediaField";
import { Check, ColorField, Range, Select, Seg, TextArea, TextField } from "./controls";
import ItemsEditor from "./ItemsEditor";
import ButtonSizeControls from "./ButtonSizeControls";
import CodeProps from "./CodeProps";
import FormFieldsEditor from "./FormFieldsEditor";

const ALIGN = [["left", "Left"], ["center", "Center"], ["right", "Right"]];

function MediaProps({ block, token, set }) {
  const p = block.props;
  return <div className="space-y-4">
    <MediaField label="Image / video" media={p.media} token={token} onChange={media => set({ media })} />
    {p.media?.kind !== "video" && <TextField label="Alt text (for accessibility)" value={p.alt} onChange={alt => set({ alt }, "alt")} />}
    <Range label="Width" value={p.width ?? 100} min={20} max={100} step={5} unit="%" onChange={width => set({ width }, "w")} />
    <Range label="Height (0 = automatic)" value={!p.height || p.height === "auto" ? 0 : Number(p.height)} min={0} max={900} step={20} unit="px" onChange={v => set({ height: v === 0 ? "auto" : v }, "h")} />
    <Seg label="Fit" value={p.fit} onChange={fit => set({ fit })} options={[["cover", "Cover"], ["contain", "Contain"], ["fill", "Fill"]]} />
    <Range label="Corner radius" value={p.radius ?? 20} min={0} max={60} onChange={radius => set({ radius }, "r")} unit="px" />
    <Seg label="Align" value={p.align || "center"} onChange={align => set({ align })} options={ALIGN} />
    <Check label="Soft shadow" value={p.shadow !== false} onChange={shadow => set({ shadow })} />
  </div>;
}

export default function BlockProps({ block, token, set }) {
  const p = block.props;
  switch (block.type) {
    case "heading": return <div className="space-y-4"><TextArea label="Heading text" rows={3} value={p.text} onChange={text => set({ text }, "t")} />
      <Seg label="Tag" value={p.level} onChange={level => set({ level })} options={["h1", "h2", "h3", "h4"]} />
      <Range label="Size" value={p.size} min={16} max={110} unit="px" onChange={size => set({ size }, "s")} />
      <Select label="Weight" value={p.weight} onChange={weight => set({ weight: Number(weight) })} options={[[600, "Semi bold"], [700, "Bold"], [800, "Extra bold"], [900, "Black"]]} />
      <Seg label="Align" value={p.align} onChange={align => set({ align })} options={ALIGN} /><ColorField label="Color" value={p.color} onChange={color => set({ color })} /></div>;
    case "text": return <div className="space-y-4"><TextArea label="Paragraph" rows={6} value={p.text} onChange={text => set({ text }, "t")} />
      <Range label="Font size" value={p.size} min={12} max={30} unit="px" onChange={size => set({ size }, "s")} />
      <Range label="Max width" value={p.maxWidth || 720} min={320} max={1200} step={20} unit="px" onChange={maxWidth => set({ maxWidth }, "mw")} />
      <Seg label="Align" value={p.align} onChange={align => set({ align })} options={ALIGN} /><ColorField label="Color" value={p.color} onChange={color => set({ color })} /></div>;
    case "button": return <div className="space-y-4"><TextField label="Button label" value={p.label} onChange={label => set({ label }, "l")} />
      <TextField label="Link" placeholder="/menu/about or https://…" value={p.href} onChange={href => set({ href }, "h")} />
      <Seg label="Style" value={p.variant} onChange={variant => set({ variant })} options={[["solid", "Solid"], ["outline", "Outline"], ["ghost", "Link"]]} />
      <Seg label="Align" value={p.align} onChange={align => set({ align })} options={ALIGN} />
      <Check label="Show arrow icon" value={p.arrow !== false} onChange={arrow => set({ arrow })} /><Check label="Open in a new tab" value={p.newTab} onChange={newTab => set({ newTab })} />
      <ColorField label="Button colour" value={p.bg} onChange={bg => set({ bg })} /><ColorField label="Text colour" value={p.fg} onChange={fg => set({ fg })} />
      <ColorField label="Colour on hover" value={p.hoverBg} onChange={hoverBg => set({ hoverBg })} empty="No change" clear="Remove" /><ColorField label="Text colour on hover" value={p.hoverFg} onChange={hoverFg => set({ hoverFg })} empty="No change" clear="Remove" /><ButtonSizeControls p={p} set={set} /></div>;
    case "quote": return <div className="space-y-4"><TextArea label="Quote" value={p.text} onChange={text => set({ text }, "t")} /><TextField label="Author" value={p.author} onChange={author => set({ author }, "a")} /></div>;
    case "spacer": return <Range label="Height" value={p.height} min={0} max={400} step={8} unit="px" onChange={height => set({ height }, "h")} />;
    case "image": case "video": return <MediaProps block={block} token={token} set={set} />;
    case "badge": return <div className="space-y-4"><TextField label="Label text" value={p.text} onChange={text => set({ text }, "t")} />
      <Seg label="Align" value={p.align} onChange={align => set({ align })} options={ALIGN} />
      <ColorField label="Text colour" value={p.color} onChange={color => set({ color })} /><ColorField label="Background colour" value={p.bg} onChange={bg => set({ bg })} /></div>;
    case "form": return <FormFieldsEditor block={block} set={set} />;
    case "code": return <CodeProps block={block} token={token} set={set} />;
    case "cards": case "stats": case "steps": return <ItemsEditor block={block} token={token} onChange={set} />;
    default: return <p className="text-[11px] text-pg-muted">This block has no settings. Use the Animation tab to add motion.</p>;
  }
}
