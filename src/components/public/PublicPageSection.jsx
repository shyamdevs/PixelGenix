import SectionMedia from "./SectionMedia";
import SectionCard from "./SectionCard";
const mobile = { 1: "grid-cols-1", 2: "grid-cols-2" };
const tablet = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };
const desktop = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };
function CardHeading({ field }) {
  if (field.key === "heading") return <h2 className="text-3xl font-extrabold text-pg-primary sm:text-4xl">{field.value}</h2>;
  return <div className="mt-3 max-w-3xl">{field.label && <p className="text-[10px] font-bold uppercase tracking-wider text-pg-secondary-ink">{field.label}</p>}<p className="text-sm leading-7 text-pg-muted">{field.value}</p></div>;
}
export default function PublicPageSection({ section }) {
  if (section.enabled === false) return null;
  if (section.type === "cards") return <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
    {section.fields?.filter(field => field.type !== "media" && String(field.value ?? "").trim()).map(field => <div key={field.id} className="mb-5"><CardHeading field={field} /></div>)}
    <div className={`grid ${mobile[section.columnsMobile] || mobile[1]} ${tablet[section.columnsTablet] || tablet[2]} ${desktop[section.columnsDesktop] || desktop[3]} gap-5 sm:gap-6`}>
      {section.cards?.map((card, index) => <SectionCard key={card.id} card={card} section={section} index={index} />)}
    </div>
  </section>;
  const mediaFields = section.fields?.filter(field => field.type === "media" && field.value?.url) || [];
  const textFields = section.fields?.filter(field => field.type !== "media" && String(field.value ?? "").trim()) || [];
  const heading = textFields.find(field => ["heading", "title"].includes(field.key)) || textFields[0];
  const subheading = textFields.find(field => ["subheading", "subtitle"].includes(field.key));
  const remaining = textFields.filter(field => field !== heading && field !== subheading);
  return <section className={`mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 ${section.type === "hero" ? "animate-[adminContentIn_.6s_ease-out_both]" : "animate-[adminContentIn_.5s_ease-out_both]"} motion-reduce:animate-none`}>
    <div className={`${section.type === "hero" && mediaFields.length ? "grid items-center gap-9 lg:grid-cols-2" : "space-y-5"}`}>
      <div>{heading && <h2 className="text-[clamp(30px,5vw,58px)] font-extrabold leading-tight tracking-[-1.8px] text-pg-primary">{heading.value}</h2>}
        {subheading && <h3 className="mt-4 text-xl font-semibold text-pg-secondary-ink">{subheading.value}</h3>}
        {remaining.map(field => <div key={field.id} className="mt-4 max-w-3xl">{field.label && <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-pg-secondary-ink">{field.label}</p>}{field.type === "url" ? <a href={field.value} target="_blank" rel="noreferrer" className="text-sm font-bold text-pg-secondary-ink">{field.value}</a> : <p className="whitespace-pre-wrap text-sm leading-8 text-pg-muted">{field.type === "checkbox" ? (field.value ? "Yes" : "No") : field.value}</p>}</div>)}
      </div>
      <div className="flex flex-wrap justify-center gap-4">{mediaFields.map(field => <SectionMedia key={field.id} media={field.value} section={section} alt={field.label || heading?.value || section.name} />)}</div>
    </div>
  </section>;
}
