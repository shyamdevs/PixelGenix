"use client";
import { useContext } from "react";
import { Plus, Trash2 } from "lucide-react";
import { StudioCtx } from "./StudioContext";
import { uid } from "../../admin/pageBuilder";
import MediaField from "../../admin/MediaField";
import { ColorField, Select, Seg, TextArea, TextField } from "./controls";
import CardImageControls from "./CardImageControls";
import StatsControls from "./StatsControls";
import CardHoverControls from "./CardHoverControls";

const SPECS = { cards: [["title", "Title"], ["text", "Text", "area"], ["href", "Link (optional)"], ["media", "Image", "media"]], stats: [["value", "Value"], ["label", "Label"]], steps: [["number", "Number"], ["tag", "Tag (small label on the right)"], ["title", "Title"], ["text", "Text", "area"], ["color", "Number badge colour", "color", "Auto (navy / cyan)"], ["hoverColor", "Number badge colour on hover", "color", "Same as block setting"], ["numColor", "Number text colour", "color", "White"], ["tagColor", "Tag colour", "color", "Cyan"]] };
const NEW = { cards: () => ({ id: uid(), title: "New card", text: "", href: "", media: { kind: "image", source: "url", url: "" } }), stats: () => ({ id: uid(), value: "0", label: "Label" }), steps: count => ({ id: uid(), number: String(count + 1).padStart(2, "0"), tag: "STEP", title: "New step", text: "", color: "", hoverColor: "", numColor: "", tagColor: "" }) };

export default function ItemsEditor({ block, token, onChange }) {
  const items = block.props.items || [];
  const popups = useContext(StudioCtx)?.popups || [];
  const patch = (id, data) => onChange({ items: items.map(item => (item.id === id ? { ...item, ...data } : item)) }, `i${id}`);
  return <div className="space-y-3">
    {(block.type === "cards" || block.type === "steps") && <Seg label="Cards per row (desktop)" value={block.props.cols || 3} onChange={cols => onChange({ cols })} options={[1, 2, 3, 4]} />}
    {block.type === "cards" && <CardImageControls props={block.props} onChange={onChange} />}
    {block.type === "steps" && <><Seg label="Number badge shape" value={block.props.shape || "square"} onChange={shape => onChange({ shape })} options={[["square", "Rounded square"], ["circle", "Circle"]]} /><Seg label="Small tag on the right" value={block.props.showTag === false ? "off" : "on"} onChange={v => onChange({ showTag: v === "on" })} options={[["on", "Show"], ["off", "Hide"]]} /></>}
    {(block.type === "cards" || block.type === "steps") && <CardHoverControls props={block.props} onChange={onChange} badge={block.type === "steps"} />}
    {block.type === "stats" && <StatsControls props={block.props} onChange={onChange} />}
    {items.map((item, index) => <article key={item.id} className="space-y-2.5 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3">
      <div className="flex items-center justify-between"><span className="font-mono text-[9px] font-bold text-pg-muted">ITEM {index + 1}</span><button onClick={() => onChange({ items: items.filter(i => i.id !== item.id) })} className="text-red-500"><Trash2 size={13} /></button></div>
      {SPECS[block.type].map(([key, label, kind, empty]) => kind === "color" ? <ColorField key={key} label={label} value={item[key]} onChange={value => patch(item.id, { [key]: value })} empty={empty} clear="Reset" />
        : kind === "media"
        ? <MediaField key={key} label={label} media={item[key]} token={token} onChange={value => patch(item.id, { [key]: value })} />
        : kind === "area" ? <TextArea key={key} label={label} rows={3} value={item[key]} onChange={value => patch(item.id, { [key]: value })} />
          : <TextField key={key} label={label} value={item[key]} onChange={value => patch(item.id, { [key]: value })} />)}
      {(block.type === "cards" || block.type === "steps") && popups.length > 0 && <Select label="Click opens popup" value={item.popupId || ""} onChange={popupId => patch(item.id, { popupId })} options={[["", "Same as the block setting"], ["none", "No popup on this card"], ...popups.map(popup => [popup.id, `Open: ${popup.name}`])]} />}
      {block.type === "cards" && item.media?.url && <Seg label="This card's image" value={item.fit || ""} onChange={fit => patch(item.id, { fit })} options={[["", "Use default"], ["cover", "Fill"], ["contain", "Whole"]]} />}
    </article>)}
    <button onClick={() => onChange({ items: [...items, NEW[block.type](items.length)] })} className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-pg-bg px-3 py-2.5 text-[11px] font-bold text-pg-secondary-ink"><Plus size={13} />Add item</button>
  </div>;
}
