"use client";
import { ArrowRight } from "lucide-react";
import Tilt from "../../motion/Tilt";
import { serviceIcon } from "./serviceIcons";
import { safeHref } from "../../code-sections/safeHref";

function CardMedia({ media, title }) {
  const style = "h-full w-full object-cover transition duration-700 group-hover:scale-110";
  return media.kind === "video"
    ? <video src={media.url} autoPlay muted loop playsInline preload="metadata" aria-label={`${title} video`} className={style} />
    : <img src={media.url} alt={title} loading="lazy" className={style} />;
}

export default function ServiceCard({ service, index }) {
  const Icon = serviceIcon(service.icon);
  const hasMedia = Boolean(service.media?.url);
  return <Tilt className="h-full" radius={16} max={8}>
    {/* No overflow-hidden on the article: the icon must be able to sit half on the image and half on the card body. */}
    <article className="dm-service-card group relative flex h-full flex-col rounded-2xl border border-pg-border bg-white shadow-sm transition duration-300 hover:border-pg-secondary/55 hover:shadow-xl">
      <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-[15px] bg-pg-night">
          {hasMedia
            ? <CardMedia media={service.media} title={service.title} />
            : <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_25%_20%,rgba(59,167,242,.35),transparent_45%),linear-gradient(135deg,#0b3d91,#0a1740)]"><span className={`dm-service-icon dm-tone-${service.tone} grid h-16 w-16 place-items-center rounded-2xl transition duration-300 group-hover:scale-110`}><Icon size={28} /></span></div>}
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[9px] font-extrabold tracking-widest text-white backdrop-blur">{String(index + 1).padStart(2, "0")}</span>
        </div>
        {hasMedia && <span className={`dm-service-icon dm-tone-${service.tone} dm-icon-badge absolute bottom-0 right-4 z-10 grid h-12 w-12 translate-y-1/2 place-items-center rounded-xl transition duration-300 group-hover:-translate-y-[calc(50%+3px)]`}><Icon size={21} strokeWidth={2.2} /></span>}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {service.tag && <span className="pr-12 text-[9px] font-extrabold uppercase tracking-[.14em] text-pg-muted">{service.tag}</span>}
        <h3 className="mt-2 text-[16px] font-extrabold leading-snug text-pg-primary transition group-hover:text-pg-secondary-ink">{service.title}</h3>
        <p className="mt-3 flex-1 text-[11px] leading-6 text-pg-muted">{service.description}</p>
        <a href={safeHref(service.href || "#growth-diagnostic")} className="mt-5 inline-flex items-center gap-1.5 border-t border-pg-border pt-4 text-[10px] font-extrabold text-pg-primary transition group-hover:text-pg-secondary-ink">Learn more <ArrowRight size={13} className="transition group-hover:translate-x-1" /></a>
      </div>
    </article>
  </Tilt>;
}