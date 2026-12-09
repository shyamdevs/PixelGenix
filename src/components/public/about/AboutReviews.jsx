"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { safeHref } from "../../code-sections/safeHref";
import PillArrow from "./PillArrow";

/** Card colours. A review with no colour of its own takes these in turn. The admin "Reviews" tab offers the same list. */
export const REVIEW_COLORS = [
  { name: "Aqua", value: "#a8e6ea" },
  { name: "Pink", value: "#e6a7d2" },
  { name: "Lilac", value: "#c3aaf0" },
  { name: "Sand", value: "#f3dfbd" },
  { name: "Sage", value: "#cfe1d3" },
];

const EASE = "cubic-bezier(.22,1,.36,1)";
const EXIT_GAP = 12; // px: how far past the front card's right edge the leaving card slides (it is cut off by the clip below)
const RIGHT_ROOM = 36; // px of room on the right of the cards: the leaving card is clipped there, so only a thin edge flashes by
const DRAG_FLIP = 70; // px: drag the front card to the right further than this and the next review comes up
const DRAG_BACK = 50; // px: swipe the front card to the left further than this and the previous review slides back in on top
const DECK_STEP = 14; // px: how far each waiting card peeks out on the left of the one in front
const DECK_OPACITY = [1, 0.7, 0.45, 0.28]; // the waiting cards are faint (by depth)
const reviewsOf = source => (Array.isArray(source?.reviews) ? source.reviews : []).filter(review => review?.quote && (review.name || review.company));
const reducedMotion = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * "What our clients say": heading on the left, a deck of review cards on the right that loops forever.
 * The reviews come from the "Reviews" tab of the About page in admin (nothing is shown until you add one).
 * The deck works like the reference video:
 *  - the shown review is the front card; the NEXT reviews wait behind it as thin coloured edges on the left;
 *  - to go on, the front card slides out to the right (and is cut off at the right edge), the next card is already underneath and comes up,
 *    and the old card goes to the back of the deck;
 *  - the front card can also be dragged to the right with the mouse or a finger: let go early and it springs back, drag further and the next review comes up.
 * On every page load the cards first open out like a fan and then close into the deck (starts when the section is on screen).
 * phase: 0 = waiting to be seen, 1 = fanned out, 2 = stacked (normal).
 */
export default function AboutReviews({ title = "What our clients say", buttonLabel = "View project", autoplay = 6, pageContent, content, editing = false }) {
  const reviews = reviewsOf(pageContent || content);
  const n = reviews.length;
  const [pos, setPos] = useState({ index: 0, leaving: -1, entering: -1, tick: 0 });
  const [phase, setPhase] = useState(editing ? 2 : 0);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const root = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const active = n ? pos.index % n : 0;
  const seconds = Math.max(0, Number(autoplay) || 0);

  // Reload intro: wait until the section is visible, show the fan for a moment, then close it into the deck.
  useEffect(() => {
    if (editing || !n || reducedMotion()) { setPhase(2); return undefined; }
    const node = root.current;
    if (!node) return undefined;
    let begin = 0, close = 0;
    const start = () => { setPhase(1); close = window.setTimeout(() => setPhase(2), 1100); };
    if (!("IntersectionObserver" in window)) { start(); return () => window.clearTimeout(close); }
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { watcher.disconnect(); begin = window.setTimeout(start, 120); }
    }, { threshold: 0.3 });
    watcher.observe(node);
    return () => { watcher.disconnect(); window.clearTimeout(begin); window.clearTimeout(close); };
  }, [editing, n]);

  // Loop: next review every few seconds (paused while the pointer or keyboard is on the cards).
  useEffect(() => {
    if (editing || phase < 2 || n < 2 || !seconds || paused || dragging || reducedMotion()) return undefined;
    const timer = window.setInterval(() => { if (!document.hidden) go(1); }, seconds * 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, phase, n, seconds, paused, dragging, pos.tick]);

  // The card that just slid out is only "leaving" for a moment; after that it simply waits at the back of the deck.
  useEffect(() => {
    if (pos.leaving < 0 && pos.entering < 0) return undefined;
    const tick = pos.tick;
    const timer = window.setTimeout(() => setPos(current => (current.tick === tick ? { ...current, leaving: -1, entering: -1 } : current)), 900);
    return () => window.clearTimeout(timer);
  }, [pos.leaving, pos.entering, pos.tick]);

  if (!n) return editing
    ? <div className="bg-pg-bg px-6 py-12 text-center text-sm text-pg-ink/70">Add client reviews in the “Reviews” tab of this page and they appear here.</div>
    : null;

  /** step +1: front card slides out to the right and the next review comes up; step -1: the review that slid out before comes back in from the right, on top. */
  function go(step) {
    setPos(current => {
      const from = current.index % Math.max(n, 1);
      const index = (from + step + n) % n;
      return { index, leaving: step > 0 ? from : -1, entering: step < 0 ? index : -1, tick: current.tick + 1 };
    });
  }

  const words = String(title || "").trim().split(/\s+/).filter(Boolean);
  const cut = words.length > 1 ? Math.ceil(words.length / 2) : 1;
  const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")].filter(Boolean);
  const shown = phase >= 1;

  /** Where card `i` sits: front, leaving to the right, or waiting in the deck on the left (wider apart while the fan is open). */
  const place = i => {
    const d = (i - active + n) % n; // 0 = shown now, 1 = comes next, 2 = after that …
    const fan = phase < 2;
    const base = { gridArea: "1 / 1", transformOrigin: "right center", willChange: "transform, opacity" };
    const move = `transform 900ms ${EASE}, opacity 500ms ease`;
    if (d === 0) {
      // the previous review coming back: it slides in from the right edge and lands on top of the deck
      if (i === pos.entering && phase === 2 && !dragging) return { d, style: { ...base, transition: "none", zIndex: 70, opacity: 1, animation: `aboutReviewReturn 800ms ${EASE} both` } };
      if (dragging) return { d, style: { ...base, transition: "none", zIndex: 60, opacity: 1, transform: `translateX(${dragX}px)` } };
      return { d, style: { ...base, transition: move, zIndex: 60, opacity: phase === 0 ? 0 : 1, transform: phase === 0 ? "translateY(28px)" : "none" } };
    }
    if (i === pos.leaving && phase === 2) {
      return { d, style: { ...base, transition: `transform 800ms ${EASE}, opacity 350ms ease 450ms`, zIndex: 70, opacity: 0, transform: `translateX(calc(100% + ${EXIT_GAP}px))` } };
    }
    const depth = fan ? 5 : 3;
    const hidden = d > depth;
    const gap = fan ? "17%" : `${DECK_STEP}px`;
    const step = Math.min(d, depth);
    // the card at the very back is the one that just left: it must not fly across, it only fades in at its place
    const tail = d === n - 1;
    return { d, style: { ...base, transition: hidden || tail ? "opacity 500ms ease" : move, zIndex: 60 - d, opacity: phase === 0 || hidden ? 0 : fan ? 1 : DECK_OPACITY[step] ?? 0.25, transform: `translateX(calc(${-step} * ${gap})) scale(1, ${(1 - 0.03 * step).toFixed(3)})` } };
  };

  const endDrag = event => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch { /* not captured */ }
    if (!state.moved) return;
    suppressClick.current = true;
    const moved = dragX;
    setDragging(false); setDragX(0);
    if (event.type !== "pointercancel") { if (moved > DRAG_FLIP) go(1); else if (moved < -DRAG_BACK) go(-1); }
  };

  return <section ref={root} data-no-motion aria-label={title} aria-roledescription="carousel" className="relative overflow-hidden bg-pg-bg py-20 text-pg-ink sm:py-28">
    <style>{`@keyframes aboutReviewReturn{from{transform:translateX(calc(100% + ${EXIT_GAP}px))}to{transform:translateX(0)}}`}</style>
    <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-10 lg:pl-8 lg:pr-12 xl:pl-12 xl:pr-20">
      <h2 className="font-display text-[clamp(38px,5.4vw,74px)] font-medium leading-[1.04] tracking-[-.04em] lg:-ml-2">
        {lines.map((line, i) => <span key={i} className="block overflow-hidden pb-[.12em]">
          <span className="block" style={{ transform: shown ? "none" : "translateY(112%)", transition: `transform 900ms ${EASE} ${i * 130}ms` }}>{line}</span>
        </span>)}
      </h2>
      <div
        className={`relative z-10 grid w-full max-w-[580px] select-none touch-pan-y justify-self-center pl-4 lg:justify-self-end ${n > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
        // clip only on the right: the card that slides out disappears there; the deck on the left and the shadow stay visible
        style={{ paddingRight: RIGHT_ROOM, clipPath: "inset(-200px 0 -200px -100vw)" }}
        onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        onPointerDown={event => {
          if (n < 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
          suppressClick.current = false;
          drag.current = { x: event.clientX, moved: false };
        }}
        onPointerMove={event => {
          const state = drag.current;
          if (!state) return;
          const dx = event.clientX - state.x;
          if (!state.moved) {
            if (Math.abs(dx) < 8) return;
            state.moved = true; setDragging(true);
            try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
          }
          setDragX(Math.max(-120, Math.min(260, dx)));
        }}
        onPointerUp={endDrag} onPointerCancel={endDrag}
        onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
        {reviews.map((review, i) => {
          const { d, style } = place(i);
          const href = review.buttonHref ? safeHref(review.buttonHref) : "";
          const color = review.color || REVIEW_COLORS[i % REVIEW_COLORS.length].value;
          return <article key={review.id || i} aria-hidden={d !== 0} inert={d !== 0 ? true : undefined} aria-label={`Review ${i + 1} of ${n}`}
            className="flex min-h-[480px] flex-col rounded-[14px] rounded-tr-[110px] p-7 text-[#0b0b0b] ring-1 ring-black/[.04] sm:min-h-[560px] sm:p-10"
            style={{ ...style, backgroundColor: color }}>
            <header className="flex h-10 items-center gap-2.5">
              {review.logo?.url && <img src={review.logo.url} alt={review.company ? "" : review.name || ""} loading="lazy" draggable={false} className="max-h-9 max-w-[120px] shrink-0 object-contain object-left mix-blend-multiply" />}
              {review.company && <span className="min-w-0 truncate font-display text-[22px] font-extrabold tracking-[-.03em]">{review.company}</span>}
            </header>
            <blockquote className="mt-6 text-[16px] leading-[1.5] sm:text-[19px]">“{review.quote}”</blockquote>
            <div className="mt-auto pt-8">
              {review.name && <p className="text-[16px] font-medium">{review.name}</p>}
              {(review.role || review.company) && <p className="text-[15px] opacity-75">{[review.role, review.company].filter(Boolean).join(", ")}</p>}
              <div className="mt-5 flex items-center justify-between gap-3">
                {href ? <PillArrow href={href}>{review.buttonLabel || buttonLabel || "View project"}</PillArrow> : <span />}
                {n > 1 && <button type="button" onClick={() => go(1)} aria-label="Next review" className="grid size-11 shrink-0 place-items-center rounded-full border border-current transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:scale-110"><ArrowRight size={18} strokeWidth={1.6} /></button>}
              </div>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}