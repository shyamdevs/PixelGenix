"use client";
import { Plus, Trash2 } from "lucide-react";
import { makeField, uid } from "./pageBuilder";
import FieldValueInput from "./FieldValueInput";
const input = "mt-1 w-full rounded-lg border border-pg-primary/15 bg-white px-2.5 py-2 text-[11px] text-pg-primary outline-none focus:border-pg-secondary";
const types = ["text", "textarea", "number", "email", "url", "select", "checkbox", "media"];
export default function BuilderFieldEditor({ title, fields, onChange, token }) {
  const patch = (id, data) => onChange(fields.map(field => field.id === id ? { ...field, ...data } : field));
  const add = () => onChange([...fields, makeField("New field", `field_${uid().slice(0, 6)}`)]);
  return <section className="space-y-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
    <div className="flex items-center justify-between gap-2"><div><h4 className="text-xs font-extrabold text-pg-primary">{title}</h4><p className="mt-1 text-[10px] text-pg-muted">Create labels, choose input types and define their purpose.</p></div><button onClick={add} className="inline-flex items-center gap-1 rounded-lg bg-pg-bg px-3 py-2 text-[10px] font-bold text-pg-secondary-ink"><Plus size={13} />Add field</button></div>
    {fields.map((field, index) => <article key={field.id} className="rounded-xl border border-pg-primary/10 bg-white p-3">
      <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold text-pg-muted">FIELD {index + 1}</span><button onClick={() => onChange(fields.filter(item => item.id !== field.id))} className="text-red-500"><Trash2 size={14} /></button></div>
      <div className="grid gap-2 sm:grid-cols-2"><label className="text-[10px] font-semibold text-pg-muted">Label<input value={field.label} onChange={event => patch(field.id, { label: event.target.value })} className={input} /></label><label className="text-[10px] font-semibold text-pg-muted">Input type<select value={field.type} onChange={event => patch(field.id, { type: event.target.value, value: event.target.value === "media" ? { kind: "image", source: "url", url: "" } : event.target.value === "checkbox" ? false : "" })} className={input}>{types.map(type => <option key={type} value={type}>{type}</option>)}</select></label></div>
      <label className="mt-2 block text-[10px] font-semibold text-pg-muted">What this field is for / helper text<input value={field.helpText || ""} onChange={event => patch(field.id, { helpText: event.target.value })} placeholder="Explain what the admin should enter here" className={input} /></label>
      <label className="mt-2 block text-[10px] font-semibold text-pg-muted">Placeholder<input value={field.placeholder || ""} onChange={event => patch(field.id, { placeholder: event.target.value })} className={input} /></label>
      {field.type === "select" && <label className="mt-2 block text-[10px] font-semibold text-pg-muted">Options (comma separated)<input value={(field.options || []).join(", ")} onChange={event => patch(field.id, { options: event.target.value.split(",").map(value => value.trim()).filter(Boolean) })} className={input} /></label>}
      <div className="mt-3"><FieldValueInput field={field} value={field.value} token={token} onChange={value => patch(field.id, { value })} /></div>
      <label className="mt-2 flex items-center gap-2 text-[10px] text-pg-muted"><input type="checkbox" checked={Boolean(field.required)} onChange={event => patch(field.id, { required: event.target.checked })} />Required field</label>
    </article>)}
    {!fields.length && <p className="rounded-lg border border-dashed border-pg-primary/20 p-5 text-center text-[11px] text-pg-muted">No fields yet. Click Add field to create your first label and input.</p>}
  </section>;
}
