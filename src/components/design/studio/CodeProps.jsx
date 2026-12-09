"use client";
import MediaField from "../../admin/MediaField";
import { Check, ColorField, Range, Select, TextArea, TextField } from "./controls";
import { codeSectionList, defaultValues, getCodeSection } from "../../code-sections/helpers";

/** Inspector for a code section: pick the component, edit the fields it declares in registry.js. */
export default function CodeProps({ block, token, set }) {
  const p = block.props, def = getCodeSection(p.component), values = { ...(def ? defaultValues(def) : {}), ...p.values };
  const setValue = (key, value, typing) => set({ values: { ...p.values, [key]: value } }, typing ? `v${key}` : undefined);
  const options = [...codeSectionList().map(item => [item.key, item.label]), ...(def || !p.component ? [] : [[p.component, `${p.component} (missing)`]])];
  return <div className="space-y-4">
    <Select label="Code section" value={p.component} onChange={component => set({ component, values: defaultValues(getCodeSection(component) || {}) })} options={options} />
    {def ? <p className="rounded-lg bg-pg-bg p-2.5 text-[10px] leading-4 text-pg-muted">Layout and styling of this section are written in code: <span className="font-mono">{def.file}</span>. Edit its content below; use the Layers tab to move it.</p>
      : <p className="rounded-lg bg-[#fff8e8] p-2.5 text-[10px] leading-4 text-[#8a5a00]">This code section is not in registry.js, so it cannot render.</p>}
    {(def?.fields || []).map(field => {
      const value = values[field.key], common = { label: field.label, value };
      const input = (() => { switch (field.type) {
        case "textarea": return <TextArea {...common} rows={4} onChange={v => setValue(field.key, v, true)} />;
        case "number": return <Range {...common} min={field.min ?? 0} max={field.max ?? 100} step={field.step ?? 1} onChange={v => setValue(field.key, v, true)} />;
        case "color": return <ColorField {...common} onChange={v => setValue(field.key, v)} />;
        case "checkbox": return <Check {...common} onChange={v => setValue(field.key, v)} />;
        case "select": return <Select {...common} options={field.options || []} onChange={v => setValue(field.key, v)} />;
        case "media": return <MediaField label={field.label} media={value} token={token} onChange={media => setValue(field.key, media)} />;
        default: return <TextField {...common} onChange={v => setValue(field.key, v, true)} />;
      } })();
      return <div key={field.key}>{input}</div>;
    })}
  </div>;
}
