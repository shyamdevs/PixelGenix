"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/* Full-screen page that rises from the bottom of the screen (replaces a pop-up).
   Look = the two reference videos:
   - it opens bottom -> top, covering the page behind it;
   - the top edge of the rising sheet is a soft "hill" that is highest in the middle and flattens out as the sheet reaches the top of the screen.
   Two layers are used: a dark brand-coloured curtain that leads by a few milliseconds (the dark curved band you see above the sheet while it rises)
   and the light page itself. The page behind is nudged up a little (parallax) through onProgress(0..1).
   Closing plays the same movement backwards. Esc and the close button both close it. Reduced motion = no animation. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const HILL = 0.26;                       // hill height (fraction of the screen height) when the sheet starts
const OPEN_MS = 1000, CLOSE_MS = 800;    // movement time
const LAG_MS = 30;                       // how long the dark curtain leads the page
const POINTS = 44;                       // smoothness of the curved edge

const clamp01 = value => Math.min(1, Math.max(0, value));
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic

/** CSS polygon of a sheet that has risen `p` (0 = hidden below the screen, 1 = covers everything with a flat top edge). */
export function hillPolygon(p) {
  const sides = (1 + HILL) * (1 - p);          // height of the two upper corners (0 = top of screen, 1 = bottom)
  const hill = HILL * Math.pow(1 - p, 0.85);   // how much higher the middle is than the corners
  const pts = [];
  for (let i = 0; i <= POINTS; i++) {
    const x = i / POINTS;
    const bell = 0.5 * (1 - Math.cos(2 * Math.PI * x)); // 0 at both sides, 1 in the middle
    pts.push(`${(x * 100).toFixed(2)}% ${((sides - hill * bell) * 100).toFixed(3)}%`);
  }
  return `polygon(${pts.join(",")},100% 101%,0% 101%)`;
}

const CSS = `
.rv{position:fixed;inset:0;z-index:140}
.rv-lead,.rv-sheet{position:absolute;inset:0;will-change:clip-path;backface-visibility:hidden}
.rv-lead{background:linear-gradient(165deg,#06122b 0%,#0B3D91 120%)}
.rv-sheet{background:#F4FAFF;overflow:hidden}
.rv-scroll{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:smooth;-webkit-overflow-scrolling:touch}
.rv-focus{outline:0}
`;

export default function PageRevealSheet({ label = "Page", onClose, onProgress, children }) {
  const lead = useRef(null), sheet = useRef(null), root = useRef(null);
  const raf = useRef(0), now = useRef({ lead: 0, sheet: 0 }), closing = useRef(false);
  const [ready, setReady] = useState(false);
  const progress = useRef(onProgress); progress.current = onProgress;
  const close = useRef(onClose); close.current = onClose;

  const paint = (pLead, pSheet) => {
    now.current = { lead: pLead, sheet: pSheet };
    const a = hillPolygon(pLead), b = hillPolygon(pSheet);
    if (lead.current) { lead.current.style.clipPath = a; lead.current.style.webkitClipPath = a; }
    if (sheet.current) { sheet.current.style.clipPath = b; sheet.current.style.webkitClipPath = b; }
    progress.current?.(pSheet);
  };
  const play = (opening, onDone) => {
    cancelAnimationFrame(raf.current);
    const from = { ...now.current }, duration = opening ? OPEN_MS : CLOSE_MS, start = performance.now();
    const step = time => {
      const t = time - start;
      if (opening) paint(ease(clamp01(t / duration)), ease(clamp01((t - LAG_MS) / duration)));
      else paint(from.lead * (1 - ease(clamp01((t - LAG_MS) / duration))), from.sheet * (1 - ease(clamp01(t / duration))));
      if (t < duration + LAG_MS) raf.current = requestAnimationFrame(step); else onDone();
    };
    raf.current = requestAnimationFrame(step);
  };
  const calm = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const requestClose = () => {
    if (closing.current) return;
    closing.current = true;
    if (calm()) { paint(0, 0); close.current?.(); return; }
    if (lead.current) lead.current.style.visibility = "visible";
    play(false, () => close.current?.());
  };

  useIsoLayoutEffect(() => {
    paint(0, 0);
    setReady(true); // the page content starts its own entrance while the sheet is still rising (it is hidden by the sheet's edge until the sheet reaches it)
    if (calm()) { paint(1, 1); if (lead.current) lead.current.style.visibility = "hidden"; return undefined; }
    play(true, () => { paint(1, 1); if (lead.current) lead.current.style.visibility = "hidden"; }); // the dark curtain is fully covered now: stop drawing it
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const onKey = event => { if (event.key === "Escape") { event.preventDefault(); requestClose(); } };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.focus({ preventScroll: true });
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; progress.current?.(0); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div ref={root} tabIndex={-1} className="rv rv-focus" role="dialog" aria-modal="true" aria-label={label}>
      <style>{CSS}</style>
      <div ref={lead} className="rv-lead" aria-hidden="true" style={{ clipPath: hillPolygon(0) }} />
      <div ref={sheet} className="rv-sheet" style={{ clipPath: hillPolygon(0) }}>
        <div className="rv-scroll" data-lenis-prevent>{typeof children === "function" ? children({ close: requestClose, ready }) : children}</div>
      </div>
    </div>,
    document.body,
  );
}
