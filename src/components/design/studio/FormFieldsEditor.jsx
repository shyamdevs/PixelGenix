"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { uid } from "../../admin/pageBuilder";
import { Check, ColorField, Range, Seg, Select, TextArea, TextField } from "./controls";

const TYPES = [["text", "Short text"], ["email", "Email"], ["tel", "Phone"], ["textarea", "Long message"], ["select", "Dropdown"], ["checkbox", "Checkbox"]];
const newField = () => ({ id: uid(), label: "New field", type: "text", placeholder: "", required: false, half: false, options: [] });

/** Settings of the Form block: look, button, success message and the list of fields. */
export default function FormFieldsEditor({ block, set }) {
  const p = block.props;
  const items = p.items || [];
  const patch = (id, data) => set({ items: items.map(item => (item.id === id ? { ...item, ...data } : item)) }, `f${id}`);
  const move = (index, step) => {
    const to = index + step;
    if (to < 0 || to >= items.length) return;
    const next = [...items]; [next[index], next[to]] = [next[to], next[index]]; set({ items: next });
  };
  return <div className="space-y-4">
    <TextField label="Form name (shown in Admin → Messages)" value={p.formName} onChange={formName => set({ formName }, "fn")} />
    <TextField label="Submit button text" value={p.submitLabel} onChange={submitLabel => set({ submitLabel }, "sl")} />
    <TextField label="Thank-you title" value={p.successTitle} onChange={successTitle => set({ successTitle }, "st")} />
    <TextArea label="Thank-you message" rows={2} value={p.successText} onChange={successText => set({ successText }, "sx")} />
    <Seg label="Layout" value={p.cols || 1} onChange={cols => set({ cols: Number(cols) })} options={[[1, "One column"], [2, "Two columns"]]} />
    <Check label="Show labels above fields" value={p.showLabels !== false} onChange={showLabels => set({ showLabels })} />
    <Range label="Corner radius" value={p.radius ?? 12} min={0} max={40} unit="px" onChange={radius => set({ radius }, "r")} />
    <Check label="Full-width button" value={p.btnFull !== false} onChange={btnFull => set({ btnFull })} />
    {p.btnFull === false && <Seg label="Button position" value={p.btnAlign || "left"} onChange={btnAlign => set({ btnAlign })} options={[["left", "Left"], ["center", "Center"], ["right", "Right"]]} />}
    <ColorField label="Button colour" value={p.btnBg} onChange={btnBg => set({ btnBg })} /><ColorField label="Button text colour" value={p.btnFg} onChange={btnFg => set({ btnFg })} />
    <ColorField label="Field background" value={p.fieldBg} onChange={fieldBg => set({ fieldBg })} empty="White" /><ColorField label="Field text colour" value={p.fieldFg} onChange={fieldFg => set({ fieldFg })} empty="Navy" />
    <ColorField label="Field border colour" value={p.fieldBorder} onChange={fieldBorder => set({ fieldBorder })} empty="Soft navy" /><ColorField label="Label colour" value={p.labelColor} onChange={labelColor => set({ labelColor })} />
    <p className="pt-1 font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">FORM FIELDS</p>
    {items.map((item, index) => <article key={item.id} className="space-y-2.5 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3">
      <div className="flex items-center justify-between"><span className="font-mono text-[9px] font-bold text-pg-muted">FIELD {index + 1}</span>
        <span className="flex items-center gap-1 text-pg-muted"><button type="button" title="Move up" onClick={() => move(index, -1)} className="hover:text-pg-secondary-ink"><ArrowUp size={13} /></button><button type="button" title="Move down" onClick={() => move(index, 1)} className="hover:text-pg-secondary-ink"><ArrowDown size={13} /></button>
          <button type="button" title="Delete field" onClick={() => set({ items: items.filter(i => i.id !== item.id) })} className="ml-1 text-red-500"><Trash2 size={13} /></button></span></div>
      <TextField label="Label" value={item.label} onChange={label => patch(item.id, { label })} />
      <Select label="Type" value={item.type} onChange={type => patch(item.id, { type })} options={TYPES} />
      {item.type !== "checkbox" && <TextField label="Placeholder" value={item.placeholder} onChange={placeholder => patch(item.id, { placeholder })} />}
      {item.type === "select" && <TextArea label="Dropdown options (one per line)" rows={4} value={(item.options || []).join("\n")} onChange={value => patch(item.id, { options: value.split("\n") })} />}
      <Check label="Required" value={item.required} onChange={required => patch(item.id, { required })} />
      {p.cols === 2 && item.type !== "textarea" && item.type !== "checkbox" && <Check label="Half width (sits next to another half-width field)" value={item.half} onChange={half => patch(item.id, { half })} />}
    </article>)}
    <button type="button" onClick={() => set({ items: [...items, newField()] })} className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-pg-bg px-3 py-2.5 text-[11px] font-bold text-pg-secondary-ink"><Plus size={13} />Add field</button>
  </div>;
}
