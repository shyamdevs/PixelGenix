"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, Sparkles } from "lucide-react";
import Tilt from "../motion/Tilt";

const AUTOPLAY_MS = 3000;
const VISIBLE = 4; // cards shown on each side of the centre card
const pad = n => String(n).padStart(2, "0");
const calm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

function CardMedia({ project, play }) {
  const ref = useRef(null);
  const media = project.media?.[0];
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (play) video.play().catch(() => {});
    else video.pause();
  }, [play]);
  if (media?.url && media.kind === "video") return <video ref={ref} src={media.url} muted loop playsInline preload="metadata" className="h-full w-full object-cover" aria-label={`${project.title} video`} />;
  if (media?.url) return <img src={media.url} alt={project.title} loading="lazy" draggable={false} className="h-full w-full object-cover" />;
  const metric = project.metrics?.find(item => item?.value);
  return <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[radial-gradient(circle_at_20%_15%,rgba(59,167,242,.3),transparent_40%),linear-gradient(135deg,#0b3d91,#0a1740)] px-4 text-center text-white">
    {metric ? <><span className="text-4xl font-black tracking-tight">{metric.value}</span><span className="line-clamp-2 text-[10px] font-bold uppercase tracking-wider text-white/70">{metric.label}</span></> : <Sparkles size={26}/>}
  </div>;
}

function StackCard({ project, offset, onPick }) {
  const abs = Math.abs(offset);
  const hidden = abs > VISIBLE;
  const video = project.media?.[0]?.kind === "video";
  const style = {
    transform: `translateX(${offset * 36}%) translateY(${abs * 2}%) rotate(${offset * 5}deg) scale(${1 - abs * 0.07})`,
    transformOrigin: "50% 100%",
    opacity: hidden ? 0 : 1 - abs * 0.1,
    zIndex: 50 - abs,
    pointerEvents: hidden ? "none" : "auto",
    filter: abs ? `brightness(${1 - abs * 0.035})` : undefined,
  };
  return <div className="absolute inset-y-0 left-0 right-0 mx-auto w-[min(270px,64vw)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" style={style}>
    <Tilt className="h-full" radius={22} max={offset === 0 ? 6 : 0}>
      <button type="button" tabIndex={offset === 0 ? 0 : -1} onClick={() => onPick(project, offset)} aria-label={offset === 0 ? `Open ${project.title}` : `Show ${project.title}`} className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[22px] border border-pg-border bg-pg-bg-soft p-2.5 text-left shadow-pg-lg">
        <span className="relative block flex-1 overflow-hidden rounded-2xl bg-pg-night">
          <CardMedia project={project} play={offset === 0} />
          {offset === 0 && <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1.5 text-[9px] font-bold text-white backdrop-blur">{video ? <><Play size={10} fill="currentColor"/> Video</> : <><ArrowUpRight size={10}/> View project</>}</span>}
        </span>
        <span className="block px-1.5 pb-1.5 pt-3.5">
          <span className="block truncate text-sm font-extrabold text-pg-ink">{project.title}</span>
          <span className="mt-0.5 block truncate text-[10px] font-semibold text-pg-muted">{project.client || project.category || "Digital campaign"}</span>
        </span>
      </button>
    </Tilt>
  </div>;
}

/** Fanned card stack with arrows, a counter, swipe/keyboard support and a 3s auto-advance. Remount with a new `key` to reset it. */
export default function StackCarousel({ items, onOpen, paused = false, label = "Projects" }) {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const drag = useRef({ x: 0, moved: false });
  const count = items.length;
  const go = index => setActive(count ? (index + count) % count : 0);
  const current = items[Math.min(active, count - 1)];

  useEffect(() => {
    if (count < 2 || hover || paused || calm()) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer); // restarts after every change, so manual clicks get a full 3s too
  }, [active, count, hover, paused]);

  const pick = (project, offset) => {
    if (drag.current.moved) return;
    if (offset === 0) onOpen(project);
    else go(active + offset);
  };
  const arrow = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-pg-border bg-pg-bg text-pg-muted shadow-sm transition hover:border-pg-primary hover:text-pg-primary";

  return <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
    <div tabIndex={0} aria-roledescription="carousel" aria-label={label} onKeyDown={e => { if (e.key === "ArrowRight") go(active + 1); if (e.key === "ArrowLeft") go(active - 1); }}
      onPointerDown={e => { drag.current = { x: e.clientX, moved: false }; }}
      onPointerUp={e => { const dx = e.clientX - drag.current.x; if (Math.abs(dx) > 45) { drag.current.moved = true; go(active + (dx < 0 ? 1 : -1)); } }}
      className="relative mx-auto h-[400px] max-w-[980px] touch-pan-y select-none outline-none sm:h-[440px]">
      {items.map((project, index) => <StackCard key={project.id || `${project.title}-${index}`} project={project} offset={index - active} onPick={pick} />)}
    </div>
    <div className="mt-8 flex items-center justify-center gap-6">
      <button type="button" className={arrow} onClick={() => go(active - 1)} aria-label="Previous"><ChevronLeft size={19}/></button>
      <div className="w-[min(340px,52vw)] text-center"><p className="truncate text-sm font-extrabold text-pg-ink" title={current?.title}>{current?.title}</p><p className="mt-1 text-[10px] font-bold tracking-[.14em] text-pg-muted">{pad(active + 1)} / {pad(count)}</p></div>
      <button type="button" className={arrow} onClick={() => go(active + 1)} aria-label="Next"><ChevronRight size={19}/></button>
    </div>
  </div>;
}