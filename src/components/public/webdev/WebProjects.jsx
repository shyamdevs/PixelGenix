"use client";
import ProjectGallery, { ProjectCaption } from "./ProjectGallery";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cubicBezier, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { WEB_TYPES, fill, projectsOfType, rand, seeAllHref, typeOfSlug, withFeatured } from "./webProjectsConfig";
import "./webProjects.css";
import "./projectDeck.css";

/** Web Development page - the project showcases that follow the featured section: Static (GSAP columns), Dynamic (Motion tiles) and
 *  E-commerce (GSAP shelf). Each one has its category name on the left and "See all" on the right (opens the searchable list).
 *  Lenis (window.lenis, started in SmoothScroll.jsx) smooths the page scroll; GSAP is kept in sync with it below. */

const useCols = (wide, mid, narrow) => {
  const [cols, setCols] = useState(wide);
  useEffect(() => {
    const pick = () => setCols(window.innerWidth >= 1024 ? wide : window.innerWidth >= 640 ? mid : narrow);
    pick(); window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, [wide, mid, narrow]);
  return cols;
};
const useReduced = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)); }, []);
  return reduced;
};
/** Runs a GSAP scroll timeline on `section`, kept in step with Lenis. `build(tl, el)` adds the tweens. */
function useScrollTimeline(section, build, deps, off) {
  useEffect(() => {
    const el = section.current;
    if (!el || off) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true }); // the phone's address bar sliding in/out no longer re-measures everything mid-scroll
    const coarse = window.matchMedia?.("(pointer: coarse)").matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: coarse ? true : 0.7, invalidateOnRefresh: true } });
      build(tl, el);
    }, el);
    const sync = () => ScrollTrigger.update();
    window.lenis?.on?.("scroll", sync);
    const late = setTimeout(() => ScrollTrigger.refresh(), 400); // images / fonts may move things a little after mount
    return () => { clearTimeout(late); window.lenis?.off?.("scroll", sync); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, off]);
}

/* ---------- Hover preview (Netflix / streaming style) ----------
 * Hover a tile (mouse) or tap it (phone): the tile blurs, a play button pops in and a bigger card opens beside it with the picture,
 * title, description and a "View live site" button. One shared card is drawn in a portal on <body>, so the pinned / transformed
 * showcase sections can never clip it. It closes on scroll, Escape, or when the pointer leaves both the tile and the card. */
const PreviewCtx = createContext(null);
const snap = el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };

function PreviewProvider({ children }) {
  const [detail, show] = useState(null);
  const [view, setView] = useState(null), [mounted, setMounted] = useState(false), timer = useRef(0), marked = useRef(null);
  useEffect(() => { setMounted(true); return () => { clearTimeout(timer.current); marked.current?.classList.remove("is-previewing"); }; }, []);
  // The "previewing" look is toggled straight on the tile's DOM node: re-rendering every tile of the page on each hover made the hover lag.
  const mark = useCallback(el => { if (marked.current === el) return; marked.current?.classList.remove("is-previewing"); marked.current = el; el?.classList.add("is-previewing"); }, []);
  const open = useCallback((p, el, touch = false) => {
    if (!el || document.querySelector("dialog.px-case[open]")) return;
    clearTimeout(timer.current);
    touch = touch || window.innerWidth < 720;
    const go = () => { mark(el); setView({ p, touch, rect: snap(el) }); };
    if (touch) go(); else timer.current = setTimeout(go, 40); // tiny "intent" delay: sweeping the mouse across tiles does not flash cards
  }, [mark]);
  const close = useCallback(now => {
    clearTimeout(timer.current);
    const done = () => { mark(null); setView(null); };
    if (now) done(); else timer.current = setTimeout(done, 140);
  }, [mark]);
  const hold = useCallback(() => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!view) return undefined;
    const off = () => { mark(null); setView(null); }, key = e => { if (e.key === "Escape") off(); };
    if (!view.touch) {
      window.addEventListener("scroll", off, { passive: true });
      window.addEventListener("resize", off);
    }
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("scroll", off); window.removeEventListener("resize", off); window.removeEventListener("keydown", key); };
  }, [view, mark]);
  const value = useMemo(() => ({ open, close, hold, show }), [open, close, hold]);
  return <PreviewCtx.Provider value={value}>
    {children}
    {detail && <ProjectGallery project={detail} close={()=>show(null)}/>}
    {mounted && !detail && view && createPortal(<PreviewCard view={view} onEnter={hold} onLeave={() => close()} onClose={() => close(true)} />, document.body)}
  </PreviewCtx.Provider>;
}

function PreviewCard({ view, onEnter, onLeave, onClose }) {
  const ref = useRef(null), [shown, setShown] = useState(false);
  const { p, rect } = view, type = typeOfSlug(p.type || "static");
  const sheet = view.touch;
  const modal = useRef(null);
  useLayoutEffect(() => {
    if (!sheet) return;
    const node = modal.current;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    node.showModal();
    return () => {
      root.style.overflow = previous;
      node.close();
    };
  }, [sheet]);
  const place = useMemo(() => {
    if (sheet) return { side: "sheet" };
    const vw = window.innerWidth, w = Math.round(Math.min(380, Math.max(290, rect.width * 1.65)));
    let side = "right", left = rect.right - 18;
    if (left + w > vw - 12) { side = "left"; left = rect.left - w + 18; }
    if (left < 12) { side = "center"; left = Math.max(12, (vw - w) / 2); }
    return { side, left, width: w };
  }, [sheet, rect]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !sheet) { const h = el.offsetHeight, vh = window.innerHeight, cy = rect.top + rect.height / 2; el.style.top = `${Math.round(Math.min(Math.max(10, cy - h / 2), vh - h - 10))}px`; }
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [sheet, rect]);
  const tags = (p.tags || []).slice(0, 3);
  const card = (
    <div ref={ref} className="wp-pop" role={sheet ? undefined : "dialog"} aria-label={p.title} data-side={place.side} data-show={shown}
      style={sheet ? undefined : { left: place.left, width: place.width }} onPointerEnter={onEnter} onPointerLeave={e => { if (!sheet && e.pointerType === "mouse") onLeave(); }}>
      <div className="wp-pop-media">
        {p.video?.url ? <video src={p.video.url} poster={p.image.url} muted autoPlay loop playsInline onError={e => { e.currentTarget.hidden = true; }} /> : null}
        <img src={p.image.url} alt="" draggable={false} />
        <span className="wp-pop-type">{type?.label || "Website"}</span>
        {p.featured && <span className="wp-pop-feat">★ Featured</span>}
        {p.liveUrl && <span className="wp-pop-live"><i aria-hidden="true" />Live</span>}
        {sheet && <button type="button" className="wp-pop-x" onClick={onClose} aria-label="Close preview">&times;</button>}
      </div>
      <div className="wp-pop-body">
        <h4>{p.title}</h4>
        {tags.length > 0 && <div className="wp-pop-tags">{tags.map(t => <span key={t}>{t}</span>)}</div>}
        {p.summary && <p>{p.summary}</p>}
        <div className="wp-pop-actions">
          {p.liveUrl && <a className="wp-pop-btn" href={p.liveUrl} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>View live site</a>}
          <a className="wp-pop-ghost" href={seeAllHref(p.type || "static")} aria-label={`See all ${type?.label || ""} projects`}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
        </div>
      </div>
    </div>
  );
  if (!sheet) return card;
  return <dialog className="wp-phone-dialog" ref={modal} data-lenis-prevent=""
    aria-label={p.title} onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    {card}
  </dialog>;
}

function Tile({ p, className = "", style, tag = "" }) {
  const ctx = useContext(PreviewCtx), ref = useRef(null), touch = useRef(false);
  return <button type="button" ref={ref} className={`wp-tile ${className}`} style={style} aria-label={p.title} aria-haspopup="dialog"
    onPointerEnter={e => { if (e.pointerType === "mouse" && window.innerWidth >= 720) { touch.current = false; ctx?.open(p, ref.current); } }}
    onPointerLeave={e => { if (!touch.current && e.pointerType === "mouse") ctx?.close(); }}
    onPointerDown={e => { touch.current = e.pointerType !== "mouse"; }}
    onFocus={e => { if (!touch.current && window.innerWidth >= 720 && e.target.matches?.(":focus-visible")) ctx?.open(p, ref.current); }}
    onBlur={() => { if (!touch.current) ctx?.close(); }}
    onClick={() => {
      touch.current = true;
      ctx.close(true);
      ctx.show(p);
    }}>
    <img src={p.image.url} alt={p.title} loading="lazy" decoding="async" draggable={false} />
    {p.featured ? <span className="wp-tag wp-tag-feat">★ Featured</span> : tag && <span className="wp-tag">{tag}</span>}
    <ProjectCaption project={p}/>
    <span className="wp-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
  </button>;
}

const Shell = ({ type, innerRef, height, heightM, children, count }) => <section ref={innerRef} className="wp-block" data-type={type.id} style={{ "--wp-h": height, "--wp-hm": heightM }} aria-label={type.full}>
  <div className="wp-sticky">
    <header className="wp-head">
      <h3><span className="wp-dot" aria-hidden="true" />{type.label}<small>{count} {count === 1 ? "project" : "projects"}</small></h3>
      <a className="wp-all" href={seeAllHref(type.id)}>See all<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
    </header>
    {children}
  </div>
</section>;

/* ---------- STATIC: columns rise from below, centre column first, forming a pyramid, then settle into an even grid (GSAP) ---------- */
function CompactProjects({ type, items }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(items.length / 4);
  const current = Math.min(page, pages - 1);
  return <Shell type={type} height="auto" heightM="auto" count={items.length}>
    <div key={current} className="wp-compact" aria-live="polite">
      {items.slice(current * 4, current * 4 + 4).map((p,i) =>
        <Tile key={p.id || i} p={p} className="wp-deck-tile" style={{"--delay":i*55+"ms"}} />)}
    </div>
    {pages > 1 && <nav className="wp-pager" aria-label={type.label+" projects"}>
      <button type="button" aria-label="Previous projects" onClick={()=>setPage((current+pages-1)%pages)}>←</button>
      <span>{current+1} / {pages}</span>
      <button type="button" aria-label="Next projects" onClick={()=>setPage((current+1)%pages)}>→</button>
    </nav>}
  </Shell>;
}

function StaticBlock({ type, items }) {
  const ref = useRef(null), reduced = useReduced(), cols = 4, rows = items.length > 4 ? 2 : 1;
  const tiles = items.slice(0, cols * rows);
  useScrollTimeline(ref, (tl, el) => {
    const list = gsap.utils.toArray(".wp-col", el), mid = (list.length - 1) / 2 || 1;
    list.forEach((col, i) => {
      const d = Math.abs(i - (list.length - 1) / 2) / mid; // 0 = centre, 1 = outer edge
      tl.fromTo(col, { y: () => window.innerHeight * 1.1 }, { y: 0, ease: "power2.out", duration: 1 }, d * 0.55);
    });
    tl.to({}, { duration: 0.35 }); // rests as a finished grid for a moment before the page moves on
  }, [cols, items.length], reduced);
  return <Shell type={type} innerRef={ref} height={reduced ? "auto" : "250vh"} heightM={reduced ? "auto" : "150vh"} count={items.length}>
    <div className="wp-stage wp-static" style={{ "--cols": cols, "--rows": rows }}>
      <div className="wp-cols">
        {Array.from({ length: Math.min(cols, tiles.length) }, (_, c) => <div className="wp-col" key={c}>
          {tiles.filter((_,i) => i % cols === c).map((p,r) => <Tile key={p.id || r} p={p} className="wp-deck-tile" />)}
        </div>)}
      </div>
    </div>
  </Shell>;
}

/* ---------- DYNAMIC: small tilted tiles gather in the middle, then fly out and flatten into a full-width grid (Framer Motion) ---------- */
function MotionTile({ p, i, cols, rows, progress, reduced }) {
  const c = i % cols, r = Math.floor(i / cols), cx = (cols - 1) / 2;
  const j = k => rand(i + 1, k) - 0.5;
  const end = 0.53 + rand(i + 1, 9) * 0.25; // tiles do not all land together
  const ease = cubicBezier(0.4, 0, 0.2, 1); // gentle, so the motion follows the scroll instead of finishing early
  const from = { x: (cx - c) * 92 + j(1) * 40, y: (rows - r) * 78 + 60 + j(2) * 50, rx: 50 + rand(i, 3) * 30, ry: j(4) * 110, sk: j(5) * 34, sc: 0.22 + rand(i, 6) * 0.2 };
  // One combined transform per tile (it used to be seven separate motion values per tile - too heavy for phones).
  const transform = useTransform(progress, v => {
    const k = ease(Math.min(1, Math.max(0, v / end))), m = 1 - k;
    return `translate3d(${(from.x * m).toFixed(2)}%, ${(from.y * m).toFixed(2)}%, 0) rotateX(${(from.rx * m).toFixed(2)}deg) rotateY(${(from.ry * m).toFixed(2)}deg) skewY(${(from.sk * m).toFixed(2)}deg) scale(${(from.sc + (1 - from.sc) * k).toFixed(3)})`;
  });
  const opacity = useTransform(progress, [0, 0.12, end], [0, 0.9, 1]);
  return <motion.div className="wp-mcell" style={reduced ? undefined : { transform, opacity }}>
    <Tile p={p} className="wp-deck-tile" />
  </motion.div>;
}
function DynamicBlock({ type, items }) {
  const ref = useRef(null), reduced = useReducedMotion(), cols = 4, rows = items.length > 4 ? 2 : 1;
  const tiles = items.slice(0, cols * rows);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 55%", "end end"] });
  return <Shell type={type} innerRef={ref} height={reduced ? "auto" : "320vh"} heightM={reduced ? "auto" : "170vh"} count={items.length}>
    <div className="wp-stage wp-dynamic" style={{ "--cols": cols, "--rows": rows }}>
      <div className="wp-mgrid">
        {tiles.map((p, i) => <MotionTile key={i} p={p} i={i} cols={cols} rows={rows} progress={scrollYProgress} reduced={reduced} />)}
      </div>
    </div>
  </Shell>;
}

/* ---------- E-COMMERCE: a slanted "shop shelf" - three rows of cards drop in, then glide sideways in opposite directions (GSAP) ---------- */
function EcomBlock({ type, items }) {
  const ref = useRef(null), reduced = useReduced(), small = useCols(0, 0, 1) === 1, per = small ? 6 : 8, nrows = small ? 4 : 3;
  const shift = Math.ceil(items.length / nrows), rows = Array.from({ length: nrows }, (_, r) => { const at = (r * shift) % items.length; return fill(items.slice(at).concat(items.slice(0, at)), per); }); // each row starts at a different project
  useScrollTimeline(ref, (tl, el) => {
    gsap.utils.toArray(".wp-row", el).forEach((row, r) => {
      const dir = r % 2 ? -1 : 1;
      tl.fromTo(row, { xPercent: 14 * dir }, { xPercent: -14 * dir, ease: "none", duration: 1.4 }, 0);
      tl.from(row.querySelectorAll(".wp-tile"), { y: 120, opacity: 0, scale: 0.78, ...(small ? {} : { rotateX: 40 }), stagger: 0.05, duration: 0.32, ease: "power3.out" }, r * 0.08);
    });
    tl.to(el.querySelector(".wp-slant"), { rotate: -2, scale: 1, ease: "none", duration: 1.4 }, 0);
  }, [items.length, small], reduced);
  return <Shell type={type} innerRef={ref} height={reduced ? "auto" : "250vh"} heightM={reduced ? "auto" : "150vh"} count={items.length}>
    <div className="wp-stage wp-ecom">
      <div className="wp-slant">
        {rows.map((row, r) => <div className="wp-row" key={r}>{row.map((p, i) => <Tile key={i} p={p} tag="Store" />)}</div>)}
      </div>
    </div>
  </Shell>;
}

export default function WebProjects({ projects = [], featured = [] }) {
  const all = useMemo(() => withFeatured(projects, featured), [projects, featured]); // each type shows its own featured projects first, labelled "Featured"
  const groups = WEB_TYPES.map(type => ({ type, items: projectsOfType(all, type.id) })).filter(g => g.items.length);
  const compact = useCols(false, true, true);
  if (!groups.length) return null;
  const Block = { static: compact ? CompactProjects : StaticBlock, dynamic: compact ? CompactProjects : DynamicBlock, ecommerce: EcomBlock };
  return <PreviewProvider><div className="wp" id="website-projects">
    {groups.map(({ type, items }) => { const B = Block[type.id]; return <B key={type.id} type={type} items={items} />; })}
  </div></PreviewProvider>;
}

