"use client";

import { Trash2 } from "lucide-react";
import MediaField from "./MediaField";

const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-2.5 text-xs text-pg-primary outline-none transition focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
function CardField({ label, value, onChange, placeholder, multiline = false }) {
  const Tag = multiline ? "textarea" : "input";
  return <label className="block text-[10px] font-semibold text-pg-muted">{label}<Tag value={value || ""} onChange={event => onChange(event.target.value)} placeholder={placeholder} rows={multiline ? 3 : undefined} className={`${field} ${multiline ? "resize-y leading-6" : ""}`} /></label>;
}

export default function ContentCardEditor({ card, index, token, onChange, onRemove }) {
  return (
    <article className="rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,61,145,.07)] sm:p-4">
      <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-pg-primary text-[10px] font-bold text-white">{String(index + 1).padStart(2, "0")}</span><h4 className="text-xs font-bold text-pg-primary">Content card</h4></div><button onClick={onRemove} title="Remove card" className="grid h-8 w-8 place-items-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100"><Trash2 size={14} /></button></div>
      <MediaField label="Card image / video" media={card.media} token={token} onChange={media => onChange({ media })} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><CardField label="Card title" value={card.title} onChange={title => onChange({ title })} placeholder="Website Development" /><CardField label="Short info" value={card.shortInfo} onChange={shortInfo => onChange({ shortInfo })} placeholder="Starting from ₹... / 3–5 weeks" /></div>
      <div className="mt-3 grid gap-3"><CardField label="Description" value={card.description} onChange={description => onChange({ description })} placeholder="Describe what this service or project includes." multiline /><CardField label="Live website link (optional)" value={card.liveUrl} onChange={liveUrl => onChange({ liveUrl })} placeholder="https://client-website.com" /></div>
    </article>
  );
}
