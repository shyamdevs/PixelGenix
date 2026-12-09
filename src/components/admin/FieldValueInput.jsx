"use client";
import MediaField from "./MediaField";
const input = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-2.5 text-xs text-pg-primary outline-none focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
export default function FieldValueInput({ field, value, token, onChange }) {
  const common = { value: value ?? "", onChange: event => onChange(event.target.value), placeholder: field.placeholder || "Enter value", className: input };
  if (field.type === "media") return <MediaField label={field.label} media={value || { kind: "image", source: "url", url: "" }} token={token} onChange={onChange} />;
  if (field.type === "checkbox") return <label className="flex items-center gap-2 py-2 text-xs text-pg-ink"><input type="checkbox" checked={Boolean(value)} onChange={event => onChange(event.target.checked)} />{field.label}</label>;
  if (field.type === "textarea") return <textarea {...common} rows={3} />;
  if (field.type === "select") return <select {...common}><option value="">Choose an option</option>{(field.options || []).map(option => <option key={option}>{option}</option>)}</select>;
  return <input {...common} type={field.type === "number" ? "number" : field.type === "email" ? "email" : field.type === "url" ? "url" : "text"} />;
}
