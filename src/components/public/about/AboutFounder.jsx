"use client";
import { useEffect, useRef, useState } from "react";
import FounderLayer from "./founder/FounderLayer";
import { Controls, DragCursor, Flash } from "./founder/FounderControls";
import CSS from "./founder/founderStyles";

const MAX_FOUNDERS = 2; // this section is designed for exactly two founders: only the first two saved in the admin are shown
const LOCK = 2200;      // ms a transition needs to settle completely (wipe, subject, letters, text)

// PLACEHOLDER founders. They only show while developing (npm run dev) and nothing is saved in the admin's "Founders" tab.
// On the live site (production) the section stays hidden until real founders are saved, as before.
const PLACEHOLDERS = [
  { id: "ph1", label: "FOUNDER 01", name: "Placeholder Name One", role: "Co-founder & CEO", bio: "Placeholder bio. Two short sentences about this founder's background and what they build here.", backText: "ALDER", backTextColor: "#e6e9ef" },
  { id: "ph2", label: "FOUNDER 02", name: "Placeholder Name Two", role: "Co-founder & CTO", bio: "Placeholder bio. Two short sentences about this founder's background and what they build here.", backText: "MARLOW", backTextColor: "#f1e6c9" },
];

/** What the admin saved for one founder, with defaults for anything left empty. */
const normalize = (raw, index) => {
  const label = raw.label || "FOUNDER";
  const overlay = raw.overlay === undefined || raw.overlay === null || raw.overlay === "" ? 35 : Number(raw.overlay);
  return {
    id: raw.id || `f${index}`, label, name: raw.name || "", role: raw.role || "", bio: raw.bio || "",
    backText: raw.backText || label, backTextColor: raw.backTextColor || "#ffffff", backTextOpacity: Number(raw.backTextOpacity) || 95,
    overlay: Number.isFinite(overlay) ? overlay : 35, cutout: raw.cutout !== false,
    bgImage: raw.bgImage, personImage: raw.personImage, buttonLabel: raw.buttonLabel || "", buttonHref: raw.buttonHref || "",
  };
};

/**
 * Founders section: a heading above it (small label + title), then a full-width scene per founder in the style of the ÉTOFFE hero:
 * a big word behind the founder, the founder in front, name / role / bio / button at the bottom left. Changing founder wipes the
 * new scene in from the side while the old one drifts away with an echo trail; the word's letters rise in one by one.
 * The founders come from the "Founders" tab of the admin page; `founders` / `settings` can also be passed directly (admin preview).
 */
export default function AboutFounder({ pageContent, content, editing = false, bare = false, founders: given, settings: givenSettings, ...own }) {
  const data = pageContent || content || {};
  const settings = givenSettings || data.founderSettings || {};
  const legacy = data.founder || {}; // the older single founder, used until founders are added in the Founders tab
  const saved = given?.length ? given : (data.founders || []).some(item => item?.name) ? data.founders : legacy.name ? [legacy] : own.name ? [own] : [];
  const raw = saved.length ? saved : process.env.NODE_ENV !== "production" ? PLACEHOLDERS : [];
  const people = raw.filter(item => item?.name).slice(0, MAX_FOUNDERS).map(normalize);
  const n = people.length;

  const heading = settings.heading || legacy.heading || own.heading || "OUR FOUNDER";
  const title = settings.title || legacy.title || own.title || "The person behind the vision";
  const autoValue = settings.autoplay !== undefined && settings.autoplay !== "" && settings.autoplay !== null ? settings.autoplay : own.autoplay ?? 6;
  const seconds = Math.max(0, Number(autoValue) || 0);

  const box = useRef(null);
  const drag = useRef(null);
  const busy = useRef(false);
  const timers = useRef([]);
  const [seen, setSeen] = useState(editing);
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(null); // index of the founder that is drifting out, while a change is running
  const [dir, setDir] = useState(1);            // 1 = next (new scene comes from the right), -1 = previous
  const [intro, setIntro] = useState(true);     // the first founder enters with the same sequence as every change
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const active = n ? index % n : 0;

  const go = (step, to) => {
    const next = to ?? (((active + step) % n) + n) % n;
    if (busy.current || n < 2 || next === active) return;
    busy.current = true;
    setDir(to !== undefined ? (to > active ? 1 : -1) : step < 0 ? -1 : 1);
    setLeaving(active); setIndex(next);
    timers.current.push(window.setTimeout(() => { setLeaving(null); busy.current = false; }, LOCK));
  };
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // Start the entrance when the section scrolls into view (at once inside Design Studio).
  useEffect(() => {
    const done = () => { setSeen(true); timers.current.push(window.setTimeout(() => setIntro(false), LOCK)); };
    if (editing) { done(); return undefined; }
    const node = box.current;
    if (!node || typeof IntersectionObserver === "undefined") { done(); return undefined; }
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { done(); watcher.disconnect(); } }, { threshold: 0.25 });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [editing, n]);

  // Automatic slider: next founder every few seconds. It waits while the pointer is on it, after "pause", and while the tab is hidden.
  useEffect(() => {
    if (editing || !seen || n < 2 || !seconds || hover || stopped) return undefined;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => { if (!document.hidden) go(1); }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [editing, seen, n, seconds, hover, stopped, index]);

  // Nothing set in the admin yet: show nothing on the public page, a hint inside the editors.
  if (!n) return editing ? <div className="bg-pg-night px-4 py-16 text-center text-sm text-white/70">Add a founder in the “Founders” tab of this page and the section will show here.</div> : null;

  const current = people[active];
  const status = i => i === active ? (leaving !== null || intro ? "entering" : "active") : i === leaving ? "leaving" : "idle";
  const release = event => {
    const from = drag.current; drag.current = null;
    if (n < 2 || from === null) return;
    const dx = event.clientX - from;
    if (dx < -60) go(1); else if (dx > 60) go(-1);
  };

  return <div data-no-motion className="bg-pg-bg-soft">
    {!bare && (heading || title) && <div className="mx-auto max-w-6xl px-4 pb-10 pt-20 sm:px-8">
      {heading && <p className="font-mono text-[11px] font-bold tracking-[2px] text-pg-secondary-ink">{heading}</p>}
      {title && <h2 className="mt-3 font-display text-[clamp(26px,4vw,44px)] font-extrabold tracking-[-1px] text-pg-primary">{title}</h2>}
    </div>}
    <section ref={box} data-dir={dir} style={{ "--dir": dir }} aria-label={`${heading || "Founders"}: ${current.name}`} aria-roledescription={n > 1 ? "carousel" : undefined}
      className={`${seen ? "fd-in" : "fd-pre"} relative isolate touch-pan-y select-none overflow-hidden bg-pg-night text-white ${editing ? "h-[640px]" : "h-[96vh] min-h-[640px] max-h-[920px]"}`}
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      onKeyDown={event => { if (event.key === "ArrowRight") go(1); else if (event.key === "ArrowLeft") go(-1); }}
      onPointerDown={event => { if (!event.target.closest("button,a")) drag.current = event.clientX; }} onPointerUp={release}>
      <style>{CSS}</style>
      {people.map((f, i) => <FounderLayer key={f.id} f={f} status={status(i)} />)}
      {leaving !== null && <Flash key={active} f={current} />}
      {n > 1 && <Controls people={people} active={active} seconds={seconds} stopped={stopped} onStop={() => setStopped(value => !value)} go={go} onPick={i => go(0, i)} />}
      {n > 1 && <DragCursor boxRef={box} />}
    </section>
  </div>;
}
