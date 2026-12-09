"use client";
/**
 * Page Flip, adapted from Kokonut UI (https://kokonutui.com, MIT licence, by @dorianbaffier).
 * Changes for this project: plain JavaScript, no `motion` / shadcn dependency (tiny built-in animate()), Tailwind 3 class names,
 * theme-independent paper colours, and a pointer-cancel that aborts a turn so scrolling the page on touch never flips a page.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const SINGLE_BELOW = 520;            // below this frame width (px) the book shows one page at a time
const HIDDEN = Symbol("hidden");
const PEEK_ZONE = 64;                // corner hover zone (px)
const PEEK_MAX = 34;                 // how far a hovered corner lifts (px)
const DRAG_SLOP = 4;                 // pointer travel that turns a press into a drag (px)
const TURN = { duration: 0.6, ease: [0.32, 0.72, 0, 1] };
const SETTLE = { duration: 0.32, ease: [0.23, 1, 0.32, 1] };

/* ---------- tiny animation helper (replaces motion's animate) ---------- */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t;
  const sy = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    let t = x;
    for (let i = 0; i < 8; i += 1) { const e = sx(t) - x; if (Math.abs(e) < 1e-5) return sy(t); const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    while (lo < hi) { const e = sx(t); if (Math.abs(e - x) < 1e-5) break; if (x > e) lo = t; else hi = t; t = (hi - lo) / 2 + lo; if (hi - lo < 1e-6) break; }
    return sy(t);
  };
}
function animate({ duration, ease, onUpdate, onComplete }) {
  const curve = bezier(...ease);
  let frame = 0, stopped = false;
  const start = performance.now();
  const tick = now => {
    if (stopped) return;
    const raw = Math.min(1, (now - start) / (duration * 1000));
    onUpdate(curve(raw));
    if (raw < 1) frame = requestAnimationFrame(tick);
    else onComplete?.();
  };
  frame = requestAnimationFrame(tick);
  return { stop() { stopped = true; cancelAnimationFrame(frame); } };
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)); }, []);
  return reduced;
}

/* ---------- page layout helpers ---------- */
/** Two pages open: the cover alone on the right, then pairs. */
function twoPages(pages, spread, dir) {
  const leftOf = s => (s > 0 ? pages[2 * s - 1] : undefined);
  const rightOf = s => pages[2 * s];
  if (!dir) return { left: leftOf(spread), right: rightOf(spread) };
  const target = spread + dir;
  return dir === 1
    ? { left: leftOf(spread), right: rightOf(target), turning: rightOf(spread), back: leftOf(target) }
    : { left: leftOf(target), right: rightOf(spread), turning: leftOf(spread), back: rightOf(target) };
}
/** One page at a time: a page turns off to the left with blank paper on its back. */
function onePage(pages, page, dir) {
  if (dir === 1) return { right: pages[page + 1], turning: pages[page], back: null };
  if (dir === -1) return { right: pages[page], back: pages[page - 1] ?? HIDDEN };
  return { right: pages[page] };
}
function centerShift({ left, right }) {
  if (left === undefined) return -0.25;
  return right === undefined ? 0.25 : 0;
}

/* ---------- geometry ---------- */
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y;
const len = a => Math.hypot(a.x, a.y);
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
function within(p, center, radius) {
  const d = sub(p, center);
  const l = len(d);
  if (l <= radius) return p;
  return { x: center.x + (d.x / l) * radius, y: center.y + (d.y / l) * radius };
}
function clipPolygon(poly, m, n, keepNegative) {
  const side = p => { const d = dot(sub(p, m), n); return keepNegative ? -d : d; };
  const out = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = side(a), db = side(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) out.push(lerp(a, b, da / (da - db)));
  }
  return out;
}
const polygon = (points, dx) => (points.length ? `polygon(${points.map(p => `${(p.x - dx).toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})` : "polygon(0 0)");
/** The fold is the line halfway between the corner's rest and where it is now; the flap (page back) is mirrored across it. */
function foldStyles(turn, w, h) {
  const x0 = turn.dir === 1 ? w : 0;
  const page = [{ x: x0, y: 0 }, { x: x0 + w, y: 0 }, { x: x0 + w, y: h }, { x: x0, y: h }];
  const d = sub(turn.at, turn.corner);
  const l = len(d);
  if (l < 0.5) return null;
  const n = { x: d.x / l, y: d.y / l };
  const m = lerp(turn.corner, turn.at, 0.5);
  const front = clipPolygon(page, m, n, false);
  const flap = clipPolygon(page, m, n, true);
  const a = 1 - 2 * n.x * n.x, bc = -2 * n.x * n.y, dd = 1 - 2 * n.y * n.y;
  const k = 2 * dot(m, n);
  const e = a * x0 + k * n.x - x0;
  const f = bc * x0 + k * n.y;
  return {
    front: { clipPath: polygon(front, x0) },
    flap: { clipPath: polygon(flap, x0), transform: `matrix(${a}, ${bc}, ${bc}, ${dd}, ${e}, ${f})` },
    progress: Math.min(1, l / (2 * w)),
  };
}

/** `pages` is an array of React nodes in reading order; the first is the cover, alone on the right. */
/**
 * Optional scroll-scrubbing: pass `progress` (in spreads, e.g. 0 → spreads-1, fractions = a page half-turned) and the book follows it,
 * so a smoothed scroller (Lenis) can turn pages continuously. `onSpreadsChange` reports how many spreads the book has right now.
 * Dragging a corner / the arrow buttons still work and report through `onSpreadChange`.
 */
export default function PageFlip({ pages = [], onSpreadChange, onSpreadsChange, progress, maxWidth = "48rem", className = "" }) {
  const reduceMotion = useReducedMotion();
  const bookRef = useRef(null);
  const frameRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [single, setSingle] = useState(false);
  const singleRef = useRef(false);
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState(null);
  const [heading, setHeading] = useState(null);
  const turnRef = useRef(null);
  const pressRef = useRef(null);
  const animRef = useRef(null);
  const playingRef = useRef(false);
  const committingRef = useRef(false);
  const onSpreadChangeRef = useRef(onSpreadChange);
  onSpreadChangeRef.current = onSpreadChange;
  const spreads = single ? pages.length : Math.floor(pages.length / 2) + 1;
  const scrubRef = useRef(false);
  const onSpreadsChangeRef = useRef(onSpreadsChange);
  onSpreadsChangeRef.current = onSpreadsChange;
  useEffect(() => { onSpreadsChangeRef.current?.(spreads); }, [spreads]);

  useLayoutEffect(() => {
    const book = bookRef.current, frame = frameRef.current;
    if (!(book && frame)) return undefined;
    const measure = () => {
      const narrow = frame.clientWidth < SINGLE_BELOW;
      if (narrow !== singleRef.current) {
        singleRef.current = narrow;
        setSingle(narrow);
        setSpread(s => (narrow ? Math.max(0, 2 * s - 1) : Math.ceil(s / 2)));
      }
      setSize({ w: book.clientWidth / 2, h: book.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame); observer.observe(book);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => animRef.current?.stop(), []);

  const stop = () => { animRef.current?.stop(); playingRef.current = false; };
  const setAt = useCallback(next => { turnRef.current = next; setTurn(next); }, []);
  const reach = useCallback((p, corner) => {
    const { w, h } = size;
    return within(within(p, { x: w, y: corner.y }, w), { x: w, y: corner.y === 0 ? h : 0 }, Math.hypot(w, h));
  }, [size]);
  const cornerFor = (dir, y) => ({ x: dir === 1 ? 2 * size.w : 0, y: y < size.h / 2 ? 0 : size.h });

  const run = (from, to, complete) => {
    stop();
    const start = from.at;
    const lift = complete ? size.h * 0.14 * (from.corner.y === 0 ? 1 : -1) : 0;
    committingRef.current = complete;
    const next = spread + from.dir;
    if (complete) setHeading(next);
    playingRef.current = true;
    animRef.current = animate({
      ...(complete ? TURN : SETTLE),
      onUpdate: t => { const p = lerp(start, to, t); setAt({ ...from, at: { x: p.x, y: p.y + Math.sin(Math.PI * t) * lift } }); },
      onComplete: () => {
        playingRef.current = false; committingRef.current = false;
        setAt(null); setHeading(null);
        if (complete) { setSpread(next); onSpreadChangeRef.current?.(next); }
      },
    });
  };
  const canTurn = dir => (dir === 1 ? spread < spreads - 1 : spread > 0);
  const go = dir => {
    if (!(canTurn(dir) && size.w) || committingRef.current) return;
    if (reduceMotion) { setSpread(spread + dir); onSpreadChangeRef.current?.(spread + dir); return; }
    const corner = cornerFor(dir, size.h);
    run({ dir, corner, at: { x: corner.x - dir, y: corner.y - 1 } }, { x: corner.x - dir * 2 * size.w, y: corner.y }, true);
  };

  const local = event => {
    const book = bookRef.current;
    const rect = book?.getBoundingClientRect();
    const k = book && rect && book.offsetWidth ? rect.width / book.offsetWidth : 1;
    return rect ? { x: (event.clientX - rect.left) / k, y: (event.clientY - rect.top) / k } : { x: 0, y: 0 };
  };
  const onPointerDown = event => {
    if (event.button !== 0 || !size.w || committingRef.current) return;
    const p = local(event);
    const backZone = single && p.x < size.w * 1.3;
    const dir = p.x >= size.w && !backZone ? 1 : -1;
    if (!canTurn(dir)) return;
    if (reduceMotion) { go(dir); return; }
    stop();
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    pressRef.current = { start: p, dragging: false };
    if (single && dir === -1) { pressRef.current = { start: p, dragging: false, back: true }; return; }
    const current = turnRef.current;
    const corner = current?.dir === dir ? current.corner : cornerFor(dir, p.y);
    setAt({ dir, corner, at: current?.dir === dir ? current.at : corner });
  };
  const peek = p => {
    const dir = p.x >= size.w ? 1 : -1;
    const corner = cornerFor(dir, p.y);
    const near = canTurn(dir) && len(sub(p, corner)) < PEEK_ZONE;
    const current = turnRef.current;
    if (!near) { if (current) run(current, current.corner, false); return; }
    stop();
    const toward = sub(p, corner);
    const l = Math.max(1, len(toward));
    const lift = Math.min(PEEK_MAX, l * 0.6 + 14);
    setAt({ dir, corner, at: reach({ x: corner.x + (toward.x / l) * lift, y: corner.y + (toward.y / l) * lift }, corner) });
  };
  const onPointerMove = event => {
    const p = local(event);
    const press = pressRef.current;
    const current = turnRef.current;
    if (press?.back) { press.dragging ||= len(sub(p, press.start)) >= DRAG_SLOP; return; }
    if (press && current) {
      if (!press.dragging && len(sub(p, press.start)) < DRAG_SLOP) return;
      press.dragging = true;
      setAt({ ...current, at: reach(p, current.corner) });
      return;
    }
    if (event.pointerType === "mouse" && !playingRef.current && !reduceMotion && !scrubRef.current) peek(p);
  };
  const onPointerUp = () => {
    const press = pressRef.current;
    const current = turnRef.current;
    pressRef.current = null;
    if (press?.back) { if (!press.dragging) go(-1); return; }
    if (!(press && current)) return;
    const crossed = current.dir === 1 ? current.at.x < size.w : current.at.x > size.w;
    const complete = press.dragging ? crossed : true;
    run(current, complete ? { x: current.corner.x - current.dir * 2 * size.w, y: current.corner.y } : current.corner, complete);
  };
  /** The browser took the gesture (e.g. a vertical page scroll on touch): put the page back, never turn it. */
  const onPointerCancel = () => {
    const current = turnRef.current;
    pressRef.current = null;
    if (current && !committingRef.current && !scrubRef.current) run(current, current.corner, false);
  };
  const onPointerLeave = () => {
    const current = turnRef.current;
    if (!pressRef.current && current && !playingRef.current && !scrubRef.current) run(current, current.corner, false);
  };
  const onKeyDown = event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); go(event.key === "ArrowRight" ? 1 : -1); }
  };

  // Scroll-scrub: derive the base spread and how far the next page is turned from `progress`.
  useEffect(() => {
    if (progress == null || !size.w || pressRef.current || committingRef.current || playingRef.current) return;
    const max = spreads - 1;
    const value = Math.min(max, Math.max(0, progress));
    const base = Math.min(max, Math.floor(value + 0.001));
    const fraction = base >= max ? 0 : Math.max(0, value - base);
    if (base !== spread) setSpread(base);
    if (fraction < 0.004) { scrubRef.current = false; if (turnRef.current) setAt(null); return; }
    scrubRef.current = true;
    const corner = { x: 2 * size.w, y: size.h };
    const point = lerp(corner, { x: 0, y: size.h }, fraction);
    setAt({ dir: 1, corner, at: { x: point.x, y: point.y - Math.sin(Math.PI * fraction) * size.h * 0.14 } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, size, spreads]);

  const fold = turn && size.w ? foldStyles(turn, size.w, size.h) : null;
  const { left, right, turning, back } = single ? onePage(pages, spread, turn?.dir) : twoPages(pages, spread, turn?.dir);
  const shift = single ? 0 : centerShift(twoPages(pages, heading ?? spread));
  const first = single ? spread + 1 : Math.max(1, 2 * spread);
  const last = single ? spread + 1 : Math.min(pages.length, 2 * spread + 1);

  return <div className={`flex w-full flex-col items-center overflow-x-clip ${className}`} style={{ maxWidth }} ref={frameRef}>
    <div className={`shrink-0 rounded-sm motion-reduce:transition-none ${single ? "w-[200%] self-start" : "w-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"}`}
      style={{ transform: `translateX(${single ? -50 : shift * 100}%)` }}>
      <div ref={bookRef} className="relative aspect-[3/2] w-full touch-pan-y select-none"
        onPointerCancel={onPointerCancel} onPointerDown={onPointerDown} onPointerLeave={onPointerLeave} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
        {left !== undefined && <Paper side="left">{left}</Paper>}
        {right !== undefined && <Paper side="right">{right}</Paper>}
        {turn && fold && turning !== undefined && <Paper side={turn.dir === 1 ? "right" : "left"} style={fold.front}>{turning}</Paper>}
        {turn && !fold && turning !== undefined && <Paper side={turn.dir === 1 ? "right" : "left"}>{turning}</Paper>}
        {turn && fold && back !== undefined && back !== HIDDEN && <div className="pointer-events-none absolute inset-0"
          style={{ filter: `drop-shadow(0 ${2 + fold.progress * 6}px ${6 + fold.progress * 10}px rgb(0 0 0 / ${0.12 + (1 - fold.progress) * 0.1}))` }}>
          <Paper back side={turn.dir === 1 ? "right" : "left"} style={fold.flap}>{back}</Paper>
        </div>}
      </div>
    </div>
    <div className="mt-5 flex items-center gap-3 text-xs text-pg-muted">
      <NavButton disabled={spread === 0} label="Previous page" onClick={() => go(-1)} onKeyDown={onKeyDown}><path d="M10 4 6 8l4 4" /></NavButton>
      <span aria-live="polite" className="min-w-24 text-center tabular-nums">{first === last ? `${first}` : `${first}-${last}`} of {pages.length}</span>
      <NavButton disabled={spread === spreads - 1} label="Next page" onClick={() => go(1)} onKeyDown={onKeyDown}><path d="m6 4 4 4-4 4" /></NavButton>
    </div>
  </div>;
}

function Paper({ side, back = false, style, children }) {
  return <div style={style}
    className={`@container absolute top-0 h-full w-1/2 origin-top-left overflow-hidden text-[#1f2430] ring-1 ring-black/5 ${back ? "bg-[#f1efe9]" : "bg-[#fbfaf7]"} ${side === "left" ? "left-0 rounded-l-sm shadow-[inset_-1px_0_0_rgb(0_0_0/0.06)]" : "left-1/2 rounded-r-sm shadow-[inset_1px_0_0_rgb(0_0_0/0.06)]"}`}>
    {/* The back of a page reads the right way round once it is folded over. */}
    <div className={`size-full ${back ? "-scale-x-100" : ""}`}><div className="size-full">{children}</div></div>
    {/* The gutter: paper curving into the spine. */}
    <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 w-[8%] from-black/[0.07] to-transparent ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"}`} />
  </div>;
}

function NavButton({ children, label, disabled, onClick, onKeyDown }) {
  // aria-disabled instead of disabled: the last press keeps focus on the button, so the arrow keys keep working.
  return <button type="button" aria-disabled={disabled || undefined} aria-label={label} onClick={disabled ? undefined : onClick} onKeyDown={onKeyDown}
    className="flex size-9 items-center justify-center rounded-full text-pg-primary ring-1 ring-pg-primary/20 transition-colors duration-150 hover:bg-pg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pg-secondary aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent">
    <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} viewBox="0 0 16 16">{children}</svg>
  </button>;
}
