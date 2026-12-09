"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import { GALLERY_CATEGORIES, categoryLabel } from "./galleryConfig";

/** The new scroll-driven 3D experience. Used ONLY by the "All" tab; loaded on demand so three.js never ships with the other tabs. */
const ImmersiveGallery = dynamic(() => import("./gallery3d/ImmersiveGallery"), { ssr: false, loading: () => <div aria-hidden="true" style={{ minHeight: "70svh", background: "#03040a" }} /> });

/** Slides advance on their own every AUTO_MS milliseconds and loop forever. Change this one number to speed up / slow down. */
const AUTO_MS = 2000;
const SEE_LEFT = 5;   // how many cards of the stack are visible behind-left of the centre card
const SEE_RIGHT = 4;  // ...and behind-right

const wrap = (i, n) => ((i % n) + n) % n;
function offsetOf(i, active, n) {
  let d = wrap(i - active, n);
  if (d > n / 2) d -= n;
  return d;
}
/* Geometry of the stack (all values are fractions of the card width, so it scales on every screen).
   Cards stay flat, step back in depth, drift UP-left / DOWN-right and lean slightly toward the centre. */
const STACK = {
  left:  { x: 0.335, y: -0.056, z: 150, rot: -13 },
  right: { x: 0.37, y: 0.1,  z: 150, rot: 13 },
};
function slideStyle(d, jump, dragging) {
  const n = Math.abs(d);
  const g = d < 0 ? STACK.left : STACK.right;
  const hidden = d < -SEE_LEFT || d > SEE_RIGHT;
  const x = d === 0 ? 0 : (d < 0 ? -1 : 1) * g.x * (n - (n - 1) * 0.05);
  const y = d === 0 ? 0 : g.y * n;
  return {
    transform: `translate3d(calc(var(--sw) * ${x.toFixed(3)}), calc(var(--sw) * ${y.toFixed(3)}), ${-n * g.z}px) rotateY(${d === 0 ? 0 : g.rot}deg)`,
    opacity: hidden ? 0 : 1,
    filter: `brightness(${Math.max(0.3, 1 - n * 0.15).toFixed(2)})`,
    zIndex: 100 - n,
    pointerEvents: hidden ? "none" : "auto",
    transition: jump ? "none" : dragging ? "transform .5s cubic-bezier(.22,1,.36,1), opacity .4s ease, filter .4s ease" : "transform .9s cubic-bezier(.22,1,.36,1), opacity .5s ease, filter .6s ease",
  };
}

function GalleryModal({ items, index, onIndex, onClose }) {
  const item = items[index];
  const n = items.length;
  useEffect(() => {
    const onKey = event => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight" && n > 1) onIndex(wrap(index + 1, n));
      else if (event.key === "ArrowLeft" && n > 1) onIndex(wrap(index - 1, n));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, n, onClose, onIndex]);
  if (!item) return null;
  const nav = "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-pg-night/70 text-white transition hover:bg-pg-accent";
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pg-night/85 p-3 backdrop-blur-md sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={`${item.title} details`} className="relative flex h-[min(92vh,680px)] w-full max-w-5xl flex-col overflow-hidden rounded-[26px] border border-white/10 bg-white shadow-2xl md:grid md:grid-cols-[1.25fr_.75fr]">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-pg-night/75 text-white transition hover:bg-pg-accent"><X size={18} /></button>
      <div className="contents">
        {/* Image side: never scrolls, always fully visible. */}
        <div className="relative flex h-[42%] min-h-0 shrink-0 items-center justify-center overflow-hidden bg-pg-night md:h-full">
          <img src={item.image?.url} alt={item.title} className="h-full w-full object-contain" />
          {n > 1 && <><button type="button" aria-label="Previous image" onClick={() => onIndex(wrap(index - 1, n))} className={`${nav} left-3`}><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Next image" onClick={() => onIndex(wrap(index + 1, n))} className={`${nav} right-3`}><ChevronRight size={20} /></button></>}
        </div>
        {/* Description side: the only part that scrolls. data-lenis-prevent keeps the page smooth-scroller from hijacking the wheel here. */}
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 sm:p-8 md:h-full md:flex-none">
          {categoryLabel(item.category) && <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink">{categoryLabel(item.category)}</p>}
          <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-.5px] text-pg-primary">{item.title}</h3>
          {item.description ? <p className="mt-4 whitespace-pre-line text-sm leading-7 text-pg-muted">{item.description}</p> : <p className="mt-4 text-sm text-pg-muted">No extra details for this image yet.</p>}
          <p className="mt-6 text-[11px] font-semibold text-pg-muted">{index + 1} / {n}</p>
        </div>
      </div>
    </section>
  </div>;
}

/** Public gallery: category filter buttons + auto-playing looping 3D card stack; tapping any image opens a details pop-up. */
export default function GalleryShowcase({ items = [], title = "Gallery", description = "", showHeader = true, preview = false }) {
  const [category, setCategory] = useState("all");
  const [pos, setPos] = useState({ cur: 0, prev: 0 });
  const [hover, setHover] = useState(false);
  const paused = hover;
  const [modal, setModal] = useState(null);
  const [reduced, setReduced] = useState(false);
  const drag = useRef({ x: null, moved: false, captured: false });
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef(null);
  const list = category === "all" ? items : items.filter(item => item.category === category);
  const n = list.length;
  const cur = n ? pos.cur % n : 0;

  useEffect(() => { setReduced(Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)); }, []);
  // Tell Lenis the page height may have changed (category switch / images loading) so smooth scroll never gets stuck short.
  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 150); return () => clearTimeout(id); }, [n, category]);
  const go = useCallback(delta => setPos(p => ({ prev: p.cur, cur: wrap(p.cur + delta, Math.max(n, 1)) })), [n]);
  const pick = id => { setCategory(id); setPos({ cur: 0, prev: 0 }); setModal(null); };

  // Auto-play: one card every AUTO_MS, looping back to the first. Pauses on hover/focus, while a pop-up is open and when the tab is hidden.
  useEffect(() => {
    if (category === "all" || n < 2 || paused || dragging || reduced || modal !== null) return undefined; // "All" has its own scroll-driven animation
    const timer = setInterval(() => { if (!document.hidden) go(1); }, AUTO_MS);
    return () => clearInterval(timer);
  }, [category, n, paused, dragging, reduced, modal, go]);

  // Drag with mouse / finger: every STEP pixels of horizontal movement moves the stack by one card, so it follows the pointer continuously.
  const stepPx = () => Math.min(100, Math.max(48, (stageRef.current?.clientWidth || 800) * 0.08));
  const onPointerDown = event => {
    if (event.button !== undefined && event.button !== 0) return;
    drag.current = { x: event.clientX, moved: false, captured: false };
  };
  const onPointerMove = event => {
    const d = drag.current;
    if (d.x === null) return;
    const dx = event.clientX - d.x;
    if (!d.captured && Math.abs(dx) > 6) {
      d.captured = true; d.moved = true; setDragging(true);
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
    if (!d.captured) return;
    const step = stepPx();
    if (Math.abs(dx) >= step) {
      const cards = Math.trunc(Math.abs(dx) / step);
      go(dx < 0 ? cards : -cards);
      d.x += Math.sign(dx) * cards * step;
    }
  };
  const endDrag = event => {
    if (drag.current.captured) { try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* ignore */ } }
    drag.current.x = null; drag.current.captured = false; setDragging(false);
  };
  const chip = active => `rounded-full border px-4 py-2 text-xs font-bold transition duration-300 ${active ? "border-[#ffffff] bg-[#ffffff] text-[#141414]" : "border-white/20 bg-white/5 text-white/75 hover:border-white/50 hover:text-[#ffffff]"}`;
  const sq = "grid h-10 w-10 place-items-center bg-[#2b2b2b] text-white transition hover:bg-[#ffffff] hover:text-[#141414] disabled:opacity-40";

  return <section className="w-full bg-[#171717] py-14 text-white sm:py-20" aria-label="Photo gallery">
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
      {showHeader && <div className="mx-auto mb-8 max-w-3xl text-center"><p className="font-mono text-[10px] font-bold tracking-[2px] text-white/55">OUR GALLERY</p>
        <h1 className="mt-3 text-[clamp(32px,5vw,56px)] font-extrabold leading-tight tracking-[-1.5px] text-white">{title}</h1>
        {description && <p className="mt-4 text-sm leading-7 text-white/65">{description}</p>}</div>}
      <div className="flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Gallery categories">
        <button type="button" role="tab" aria-selected={category === "all"} onClick={() => pick("all")} className={chip(category === "all")}>All</button>
        {GALLERY_CATEGORIES.map(entry => <button key={entry.id} type="button" role="tab" aria-selected={category === entry.id} onClick={() => pick(entry.id)} className={chip(category === entry.id)}>{entry.label}</button>)}
      </div>
    </div>

    {n === 0 ? <p className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-white/20 p-10 text-center text-sm text-white/60">{items.length ? "No images in this category yet." : "Gallery images are coming soon."}</p> : category === "all" ? <ImmersiveGallery preview={preview} items={list} description={showHeader ? "" : description} onOpen={i => { if (!preview) setModal(i); }} /> : <>
      <div ref={stageRef} data-no-motion className="relative isolate mt-10 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing" style={{ "--sw": "clamp(270px, 42vw, 720px)" }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={event => { if (event.target.matches?.(":focus-visible")) setHover(true); }} onBlur={() => setHover(false)}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onDragStart={event => event.preventDefault()}
        tabIndex={0} onKeyDown={event => { drag.current.moved = false; if (event.key === "ArrowRight") go(1); else if (event.key === "ArrowLeft") go(-1); }}>
        <div className="relative mx-auto" style={{ height: "calc(var(--sw) * 1.02)", perspective: "1700px", perspectiveOrigin: "50% 40%", transformStyle: "preserve-3d" }}>
          {list.map((item, i) => {
            const d = offsetOf(i, cur, n);
            const jump = Math.abs(d - offsetOf(i, pos.prev % n, n)) > 1;
            return <button key={item.id} type="button" aria-label={`Open ${item.title}`} tabIndex={Math.abs(d) <= 1 ? 0 : -1}
              onClick={() => { if (drag.current.moved || preview) return; setModal(i); }}
              className="group absolute left-1/2 block bg-[#2b2b2b] p-0 text-left shadow-[0_30px_70px_rgba(0,0,0,.5)]"
              style={{ top: "calc(var(--sw) * .17)", width: "var(--sw)", marginLeft: "calc(var(--sw) / -2)", ...slideStyle(d, jump, dragging) }}>
              <span className="relative m-[clamp(7px,1.1vw,13px)] block overflow-hidden bg-black" style={{ aspectRatio: "16 / 10" }}>
                <img src={item.image?.url} alt={item.title} draggable={false} loading={Math.abs(d) <= 2 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] group-focus-visible:scale-[1.04]" />
              </span>
              {/* Video-style title: the frame grows at the bottom on hover and the title slides up out of a mask. */}
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                <span className="block min-h-0 overflow-hidden">
                  <span className="block overflow-hidden px-[clamp(7px,1.1vw,13px)] pb-[clamp(8px,1vw,12px)]">
                    <span className="block translate-y-full truncate text-[11px] font-semibold text-[#ffffff] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:text-[13px]">{item.title}</span>
                  </span>
                </span>
              </span>
            </button>;
          })}
        </div>
        <div className="relative z-10 -mt-2 flex items-center justify-center gap-1.5 pb-2">
          <button type="button" aria-label="Previous image" onClick={() => go(-1)} disabled={n < 2} className={sq}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="Next image" onClick={() => go(1)} disabled={n < 2} className={sq}><ChevronRight size={18} /></button>
        </div>
      </div>
    </>}
    {modal !== null && list[modal] && <GalleryModal items={list} index={modal} onIndex={setModal} onClose={() => setModal(null)} />}
  </section>;
}
