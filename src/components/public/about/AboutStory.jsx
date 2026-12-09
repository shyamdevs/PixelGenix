"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { STORY, parseRows, toLines } from "./aboutConfig";

const KEYS = ["year", "title", "text", "image"];
export const STORY_DEFAULT = toLines(STORY, KEYS);

// Drawing sizes at scale 1 (everything is multiplied by the scale `s`, which shrinks on small or short screens).
const ITEM = 440; // width of one milestone
const GAP = 90; // space between two milestones: ITEM + GAP = one full wave
const RIBBON_H = 400; // height of the picture + ribbon area
const CREST_Y = 104; // centre line of the ribbon at the top of a wave
const TROUGH_Y = 300; // centre line of the ribbon at the bottom of a wave (the picture of a milestone sits here)
const BAND = 96; // thickness of the ribbon
const IMG_H = 262; // tallest picture
const PERIOD = ITEM + GAP;
// Ribbon colours come from the logo: cyan -> blue -> indigo, and the orange drop at the very end. They follow the theme variables.
const RIBBON_COLORS = ["var(--pg-cyan)", "var(--pg-secondary)", "var(--pg-primary)", "var(--pg-navy)", "var(--pg-primary)", "var(--pg-secondary)"];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const imageOf = item => (typeof item?.image === "string" ? item.image : item?.image?.url || "").trim();
const smoothScrollTo = top => {
  if (window.lenis?.scrollTo) window.lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: "smooth" });
};

/** Screen size -> scale, left padding and how far the track has to travel sideways. */
function measure(count) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const s = clamp(Math.min((vh - 96) / 840, (vw * 0.78) / ITEM), 0.5, 1.1);
  // the first text lines up with the page container; each milestone has half a gap of air on its left
  const padL = (vw < 640 ? 20 : Math.max(32, (vw - 1152) / 2 + 32)) - (GAP / 2) * s;
  const totalW = padL * 2 + count * PERIOD * s;
  return { s, vw, vh, padL, totalW, travel: Math.max(0, totalW - vw) };
}

/** The wavy ribbon: one wave per milestone, crest between two milestones, trough under each picture. */
function Ribbon({ count, s, padL, totalW }) {
  const pad0 = padL / s, total0 = totalW / s, h = PERIOD / 2;
  const first = -Math.ceil(pad0 / PERIOD) - 1;
  const last = count + Math.ceil(pad0 / PERIOD) + 1;
  let d = `M${pad0 + first * PERIOD} ${CREST_Y}`;
  for (let k = first; k < last; k += 1) {
    const x = pad0 + k * PERIOD;
    d += ` C${x + h * 0.55} ${CREST_Y} ${x + h * 0.45} ${TROUGH_Y} ${x + h} ${TROUGH_Y} C${x + h * 1.55} ${TROUGH_Y} ${x + h * 1.45} ${CREST_Y} ${x + PERIOD} ${CREST_Y}`;
  }
  const stops = Array.from({ length: count + 1 }, (_, k) => ({ offset: count ? k / count : 0, color: k === count ? "var(--pg-accent)" : RIBBON_COLORS[k % RIBBON_COLORS.length] }));
  return <svg aria-hidden="true" width={totalW} height={RIBBON_H * s} viewBox={`0 0 ${total0} ${RIBBON_H}`} className="pointer-events-none absolute left-0 top-0">
    <defs>
      <linearGradient id="abtRibbon" gradientUnits="userSpaceOnUse" x1={pad0} y1="0" x2={pad0 + count * PERIOD} y2="0">
        {stops.map(stop => <stop key={stop.offset} offset={stop.offset} style={{ stopColor: stop.color }} />)}
      </linearGradient>
    </defs>
    <path d={d} fill="none" stroke="url(#abtRibbon)" strokeWidth={BAND} />
  </svg>;
}

/** Soft soap-bubble used as decoration around the pictures. */
const Bubble = ({ size, style }) => <span aria-hidden="true" className="pointer-events-none absolute rounded-full" style={{ width: size, height: size, border: "1px solid rgba(255,255,255,.7)", background: "radial-gradient(circle at 30% 28%, rgba(255,255,255,.95), rgba(143,203,247,.34) 46%, rgba(59,167,242,.16) 100%)", boxShadow: "inset -4px -6px 14px rgba(11,61,145,.10)", ...style }} />;

function Track({ items, view, trackRef }) {
  const { s, padL, totalW } = view;
  const bubbleSpots = [{ left: "6%", top: 38, size: 54 }, { left: "76%", top: 92, size: 30 }, { left: "62%", top: 18, size: 22 }];
  return <div ref={trackRef} style={{ width: totalW, willChange: "transform" }} className="relative">
    <Ribbon count={items.length} s={s} padL={padL} totalW={totalW} />
    <ol className="relative m-0 flex list-none p-0" style={{ paddingLeft: padL, paddingRight: padL }}>
      {items.map((item, i) => {
        const picture = imageOf(item);
        const spot = bubbleSpots[i % bubbleSpots.length];
        return <li key={item.id || item.year + item.title} style={{ width: PERIOD * s, paddingInline: (GAP / 2) * s }} className="shrink-0">
          <div className="relative" style={{ height: RIBBON_H * s }}>
            <Bubble size={spot.size * s} style={{ left: spot.left, top: spot.top * s }} />
            {picture && <div className="absolute inset-x-0 flex items-end justify-center" style={{ top: (TROUGH_Y + 26 - IMG_H) * s, height: IMG_H * s }}>
              <img src={picture} alt={item.title || ""} loading="lazy" draggable={false} className="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_14px_20px_rgba(11,61,145,.22)]" />
            </div>}
          </div>
          <p className="font-display font-extrabold leading-none text-pg-accent" style={{ fontSize: 22 * s }}>{item.year}</p>
          <h3 className="mt-[.45em] font-display font-extrabold leading-[1.04] tracking-[-.03em] text-pg-navy" style={{ fontSize: 40 * s }}>{item.title}</h3>
          {item.text && <p className="mt-[.9em] leading-[1.55] text-pg-ink/85" style={{ fontSize: 17 * s }}>{item.text}</p>}
        </li>;
      })}
    </ol>
  </div>;
}

/**
 * "Our story": a heading, then a timeline that stays pinned while the visitor scrolls down and slides sideways along a wavy ribbon.
 * Every milestone (picture, year, title, text) comes from the "Our story" tab of the About page in admin.
 * The pinning is pure CSS (position: sticky); the sideways move is one transform written straight to the element on scroll (no React render per frame).
 * In the Design Studio frame (editing) the timeline is a normal sideways-scrollable strip.
 */
export default function AboutStory({ eyebrow = "OUR STORY", title = "Our story so far", intro = "", scrollLabel = "Scroll", skipLabel = "Skip", milestones = STORY_DEFAULT, pageContent, content, editing = false }) {
  const saved = ((pageContent || content)?.story || []).filter(entry => entry?.title || entry?.year);
  // The "Our story" tab of the admin page wins; the text field is only the fallback while that list is empty.
  const items = saved.length ? saved : parseRows(milestones, KEYS, STORY);
  const count = items.length;
  const [view, setView] = useState(() => ({ s: 1, vw: 1280, vh: 800, padL: 128, totalW: 256 + count * PERIOD, travel: Math.max(0, 256 + count * PERIOD - 1280) }));
  const [goingUp, setGoingUp] = useState(false); // the visitor is scrolling up: "Skip" then jumps back to the start of the story
  const outer = useRef(null);
  const section = useRef(null);
  const track = useRef(null);
  const live = useRef(view);
  const scrollLen = view.travel * 1.1;

  // Work out the sizes on the client and again whenever the window changes.
  useEffect(() => {
    if (editing) { setView({ s: 0.8, vw: 1100, padL: 32, totalW: 64 + count * PERIOD * 0.8, travel: 0 }); return undefined; }
    const apply = () => { const next = measure(count); live.current = next; setView(next); window.lenis?.resize?.(); };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [editing, count]);

  // Scroll position -> sideways position of the timeline.
  useEffect(() => {
    if (editing) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = section.current, node = track.current;
      if (!box || !node) return;
      const { travel } = live.current;
      const progress = travel ? clamp(-box.getBoundingClientRect().top / (travel * 1.1), 0, 1) : 0;
      node.style.transform = `translate3d(${(-progress * travel).toFixed(1)}px,0,0)`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, [editing, view]);

  // Remember which way the visitor scrolls; the direction stays until they scroll the other way.
  useEffect(() => {
    if (editing) return undefined;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 3) return;
      setGoingUp(y < last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [editing]);

  const top = () => (section.current ? window.scrollY + section.current.getBoundingClientRect().top : 0);
  const startOfStory = () => (outer.current ? Math.max(0, window.scrollY + outer.current.getBoundingClientRect().top) : 0);
  // "Scroll": scrolling down -> go to the next milestone; at the last one it carries on to whatever comes after the timeline.
  // Scrolling up -> go back to the milestone before; at the first one it carries on up to the start of the story.
  const next = () => {
    const { travel, vh } = live.current;
    if (!travel || count < 2) { smoothScrollTo(goingUp ? startOfStory() : top() + vh + 1); return; }
    const progress = clamp((window.scrollY - top()) / (travel * 1.1), 0, 1);
    if (goingUp) {
      const before = Math.ceil(progress * (count - 1) - 0.02) - 1; // the milestone just before the one on screen
      smoothScrollTo(before < 0 ? startOfStory() : top() + (before / (count - 1)) * travel * 1.1);
      return;
    }
    const at = Math.round(progress * (count - 1));
    smoothScrollTo(at >= count - 1 ? top() + vh + travel * 1.1 : top() + ((at + 1) / (count - 1)) * travel * 1.1);
  };
  // "Skip": scrolling down -> jump past the timeline; scrolling up -> jump back above it, to the start of the story.
  const skip = () => {
    if (goingUp) smoothScrollTo(startOfStory());
    else smoothScrollTo(top() + live.current.vh + travel(live.current));
  };

  const heading = <div className="mx-auto max-w-6xl px-4 pb-8 pt-20 sm:px-8 sm:pb-10 sm:pt-28">
    <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink">{eyebrow}</p>
    <h2 className="mt-3 font-display text-[clamp(34px,5.4vw,68px)] font-extrabold leading-[1.02] tracking-[-.04em] text-pg-navy">{title}</h2>
    <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
      <svg aria-hidden="true" width="87" height="10" viewBox="0 0 87 10" className="mt-2 shrink-0"><path d="M0 2c7 0 7 6 14 6 8 0 8-6 15-6s7 6 15 6c7 0 7-6 14-6s7 6 14 6c8 0 8-6 15-6" strokeWidth="4" fill="none" style={{ stroke: "var(--pg-accent)" }} /></svg>
      {intro && <p className="max-w-xl text-[17px] leading-[1.6] text-pg-ink/80">{intro}</p>}
    </div>
  </div>;

  if (editing) return <div className="bg-pg-bg-soft">
    <section aria-label="Our story">
      {heading}
      <p className="mx-auto max-w-6xl px-4 pb-3 text-xs text-pg-muted sm:px-8">On the live page this timeline is pinned: it slides sideways while the visitor scrolls down.</p>
      <div className="overflow-x-auto pb-10"><Track items={items} view={view} trackRef={track} /></div>
    </section>
  </div>;

  const buttonRing = "rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pg-secondary/40";
  return <div className="bg-pg-bg-soft">
    <section ref={outer} aria-label="Our story" data-no-motion>
      {heading}
      <div ref={section} style={{ height: view.vh + scrollLen }} className="relative">
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[84px]">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-3 sm:px-8">
            <button type="button" onClick={next} aria-label={goingUp ? `${scrollLabel} back to the previous milestone` : scrollLabel} className={`group inline-flex items-center gap-3 ${buttonRing}`}>
              <span className="grid size-14 place-items-center rounded-full text-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 sm:size-16" style={{ background: "linear-gradient(135deg, var(--pg-navy), var(--pg-primary))", boxShadow: "var(--pg-shadow-primary)" }}><ArrowRight size={24} strokeWidth={1.8} className={`transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${goingUp ? "rotate-180" : ""}`} /></span>
              <span className="font-display text-[22px] font-extrabold uppercase tracking-[-.01em] text-pg-navy sm:text-[28px]">{scrollLabel}</span>
            </button>
            <button type="button" onClick={skip} aria-label={goingUp ? `${skipLabel} back to the start of the story` : skipLabel} className={`group inline-flex items-center gap-3 ${buttonRing}`}>
              <span className="grid size-14 place-items-center rounded-full text-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 sm:size-16" style={{ background: "linear-gradient(135deg, var(--pg-accent), var(--pg-accent-soft))", boxShadow: "var(--pg-shadow-accent)" }}><ArrowDown size={24} strokeWidth={1.8} className={`transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${goingUp ? "rotate-180" : ""}`} /></span>
              <span className="font-display text-[22px] font-extrabold uppercase tracking-[-.01em] text-pg-accent sm:text-[28px]">{skipLabel}</span>
            </button>
          </div>
          <div className="relative w-full flex-1 overflow-hidden">
            <Track items={items} view={view} trackRef={track} />
          </div>
        </div>
      </div>
    </section>
  </div>;
}

/** Scroll distance of the pinned part (the timeline moves 1.1x its own length while pinned). */
function travel(layout) { return layout.travel * 1.1; }