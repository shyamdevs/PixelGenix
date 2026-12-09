import SectionMedia from "./SectionMedia";
export default function SectionCard({ card, section, index }) {
  const fields = section.cardFields || [];
  const values = card.values || {};
  const mediaField = fields.find(field => field.type === "media");
  const media = mediaField ? values[mediaField.key] : null;
  const titleField = fields.find(field => ["title", "heading"].includes(field.key)) || fields.find(field => field.type === "text");
  const summary = fields.find(field => ["shortInfo", "subtitle"].includes(field.key));
  const desc = fields.find(field => ["description", "content"].includes(field.key) || field.type === "textarea");
  const link = fields.find(field => field.type === "url");
  const standard = [mediaField, titleField, summary, desc, link].filter(Boolean);
  return <article style={{ animationDelay: `${index * 90}ms` }} className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-white shadow-[0_12px_35px_rgba(11,61,145,.06)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_22px_45px_rgba(11,61,145,.12)] animate-[adminContentIn_.65s_ease-out_both] motion-reduce:animate-none">
    {media?.url && <div className="overflow-hidden bg-pg-night"><SectionMedia media={media} section={section} alt={values[titleField?.key] || ""} /></div>}
    <div className="p-5 sm:p-6">{titleField && <h3 className="text-lg font-extrabold text-pg-primary">{values[titleField.key]}</h3>}
      {summary && <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-pg-secondary-ink">{values[summary.key]}</p>}
      {desc && <p className="mt-3 text-sm leading-7 text-pg-muted">{values[desc.key]}</p>}
      {fields.filter(field => !standard.includes(field) && values[field.key] !== undefined && values[field.key] !== "").map(field => <p key={field.id} className="mt-2 text-xs leading-6 text-pg-muted"><strong>{field.label}: </strong>{String(values[field.key])}</p>)}
      {link && values[link.key] && <a href={values[link.key]} target="_blank" rel="noreferrer" className="mt-5 inline-flex text-xs font-bold text-pg-secondary-ink">Visit live website ↗</a>}
    </div>
  </article>;
}
