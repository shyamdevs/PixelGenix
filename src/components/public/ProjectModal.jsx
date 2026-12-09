"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";

export function ProjectMedia({ media, title, compact = false }) {
  if (!media?.url) return <div className="flex h-full min-h-[170px] items-center justify-center bg-[radial-gradient(circle_at_20%_15%,rgba(59,167,242,.3),transparent_40%),linear-gradient(135deg,#0b3d91,#0a1740)] text-white"><div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10"><Sparkles size={22}/></span><p className="mt-3 max-w-[220px] px-4 text-xs font-bold">{title}</p></div></div>;
  if (media.kind === "video") return <video src={media.url} controls={!compact} muted={compact} loop={compact} autoPlay={compact} playsInline preload="metadata" className={`h-full w-full object-cover ${compact ? "" : "max-h-[65vh]"}`} aria-label={`${title} video`} />;
  return <img src={media.url} alt={title} loading="lazy" className={`h-full w-full object-contain ${compact ? "" : "max-h-[65vh]"}`} />;
}

export default function ProjectModal({ project, onClose }) {
  const media = project.media || [];
  const [mediaIndex, setMediaIndex] = useState(0);
  const current = media[mediaIndex];
  useEffect(() => {
    const onKeyDown = event => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = ""; };
  }, [onClose]);
  const shift = direction => setMediaIndex(index => (index + direction + media.length) % media.length);
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pg-night/85 p-3 backdrop-blur-md sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={`${project.title} project details`} className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[26px] border border-white/10 bg-white shadow-2xl md:overflow-hidden">
      <button type="button" onClick={onClose} aria-label="Close project details" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-pg-night/75 text-white transition hover:bg-pg-accent"><X size={18}/></button>
      <div className="grid md:h-[min(92vh,620px)] md:grid-cols-[1.08fr_.92fr] md:grid-rows-[minmax(0,1fr)]">
        <div className="relative min-h-[260px] overflow-hidden bg-pg-night md:h-full md:min-h-0">{current ? <ProjectMedia media={current} title={project.title} /> : <ProjectMedia title={project.title} />}{media.length > 1 && <div className="absolute inset-x-3 bottom-3 flex items-center justify-between"><button type="button" onClick={() => shift(-1)} aria-label="Previous media" className="grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white"><ChevronLeft size={18}/></button><span className="rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-bold text-white">{mediaIndex + 1} / {media.length}</span><button type="button" onClick={() => shift(1)} aria-label="Next media" className="grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white"><ChevronRight size={18}/></button></div>}</div>
        <div className="p-6 sm:p-8 md:h-full md:overflow-y-auto md:overscroll-contain"><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink">{project.category || "Selected project"}</p><h3 className="mt-3 text-2xl font-black leading-tight tracking-[-.03em] text-pg-ink sm:text-3xl">{project.title}</h3>{project.client && <p className="mt-2 text-xs font-semibold text-pg-muted">{project.client}</p>}{project.tags?.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{project.tags.map(tag => <span key={tag} className="rounded-full bg-pg-bg px-3 py-1.5 text-[9px] font-bold text-pg-secondary-ink">{tag}</span>)}</div>}{project.summary && <p className="mt-6 text-sm font-semibold leading-7 text-pg-ink">{project.summary}</p>}{project.description && <p className="mt-3 whitespace-pre-line text-xs leading-7 text-pg-muted">{project.description}</p>}{project.metrics?.length > 0 && <div className="mt-6 grid grid-cols-2 gap-2">{project.metrics.map((metric, index) => <div key={index} className="rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><p className="text-xl font-black text-pg-primary">{metric.value}</p><p className="mt-1 text-[9px] font-semibold text-pg-muted">{metric.label}</p></div>)}</div>}{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-pg-secondary">Visit project <ArrowUpRight size={15}/></a>}
      </div></div>
    </section>
  </div>;
}