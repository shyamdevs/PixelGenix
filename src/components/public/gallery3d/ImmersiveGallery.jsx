"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { categoryLabel } from "../galleryConfig";
import { T, clamp, totalUnits } from "./timeline";
import MobileDeck from "./MobileDeck";
import ProjectDetail from "./ProjectDetail";
import GalleryWorld from "./GalleryWorld";
import "./gallery3d.css";

/** Copy shown in the middle of the ring. Edit here. */
const COPY = { before: "Step", em: "inside", after: "the gallery.", hintIntro: "Scroll to step into the gallery · drag to spin the ring", hintRoom: "Scroll or drag to look round · hover a work to see details", hintRoomTouch: "Scroll or swipe to look round · tap a work to open it" };

/** Same scene on every device - only the render cost changes. */
const QUALITY = {
  desktop: { dpr: 2, antialias: true, dust: 500, texDim: 1024, concurrency: 3 },
  tablet: { dpr: 1.5, antialias: true, dust: 200, texDim: 768, concurrency: 2 },
  mobile: { dpr: 1.5, antialias: true, dust: 90, texDim: 512, concurrency: 2 },
};

let webgl2Cache = null;
function hasWebGL2() {
  if (webgl2Cache !== null) return webgl2Cache;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl2Cache = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { webgl2Cache = false; }
  return webgl2Cache;
}

/** "pending" (first client render) | "deck" (reduced motion or no WebGL2 only) | "mobile" | "tablet" | "desktop" */
function useMode() {
  const [mode, setMode] = useState("pending");
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    const calc = () => {
      setReduced(mq.matches);
      if (mq.matches || !hasWebGL2()) return setMode("deck");
      setMode(window.innerWidth < 768 ? "mobile" : window.innerWidth < 1100 ? "tablet" : "desktop");
    };
    const onResize = () => { clearTimeout(timer); timer = setTimeout(calc, 200); };
    calc();
    window.addEventListener("resize", onResize);
    mq.addEventListener?.("change", calc);
    return () => { clearTimeout(timer); window.removeEventListener("resize", onResize); mq.removeEventListener?.("change", calc); };
  }, []);
  return { mode, reduced };
}

function Stage({ items, quality, description, onFallback, preview = false }) {
  const n = items.length;
  const alive = useRef(true);           // false once this Stage is unmounting: the context loss React Three Fiber causes on cleanup must NOT switch the page to the deck
  const lostTimer = useRef(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(lostTimer.current); }; }, []);
  const track = useRef(null), stage = useRef(null);
  const introEl = useRef(null), capL = useRef(null), capR = useRef(null), hintA = useRef(null), hintB = useRef(null), tipEl = useRef(null), loadEl = useRef(null);
  const nav = useRef(88);
  const hoverRef = useRef(-1);
  const [hoverItem, setHoverItem] = useState(-1);
  const [detail, setDetail] = useState(-1);
  const units = useMemo(() => totalUnits(n), [n]);
  const cats = useMemo(() => [...new Set(items.map(item => item.category).filter(Boolean))].map(categoryLabel).filter(Boolean), [items]);

  /** Scroll position inside the pinned track, in screens. */
  const getUnits = useCallback(() => {
    if (preview) return T.DIVE1 + 0.001; // Design Studio preview: no scroll story, just stand inside the room
    const t = track.current, s = stage.current;
    if (!t || !s) return 0;
    return clamp((nav.current - t.getBoundingClientRect().top) / (s.clientHeight || 1), 0, units);
  }, [units, preview]);

  // keep the pin offset in step with the sticky site header
  useEffect(() => {
    const header = document.querySelector("header.pg-nav") || document.querySelector("header");
    const apply = () => { const h = Math.round(header?.getBoundingClientRect().height || 88); nav.current = h; track.current?.style.setProperty("--g3d-nav", `${h}px`); };
    apply();
    if (!header || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(apply); ro.observe(header);
    return () => ro.disconnect();
  }, []);

  // run the render loop only while the stage is on screen and the tab is visible
  const [live, setLive] = useState(true);
  useEffect(() => {
    if (preview) return undefined; // the studio preview lives in an iframe: keep it rendering
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    let inView = true, tabVisible = !document.hidden;
    const apply = () => setLive(inView && tabVisible);
    const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; apply(); }, { rootMargin: "120px 0px" });
    const onVis = () => { tabVisible = !document.hidden; apply(); };
    io.observe(el); document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [preview]);

  const coarse = useMemo(() => typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches), []);
  const onProgress = useCallback(({ done, total }) => { if (loadEl.current) loadEl.current.textContent = done >= total ? "" : `Loading ${done}/${total}`; }, []);
  const onOpen = useCallback(i => { if (!preview) setDetail(i); }, [preview]);
  const onFrame = useCallback(f => {
    const a = introEl.current, l = capL.current, r = capR.current, h1 = hintA.current, h2 = hintB.current, tip = tipEl.current;
    if (a) { a.style.opacity = f.intro.toFixed(3); a.style.visibility = f.intro < 0.01 ? "hidden" : "visible"; a.style.transform = `scale(${(1 + (1 - f.intro) * 0.4).toFixed(3)})`; }
    [l, r].forEach(el => { if (el) { el.style.opacity = f.intro.toFixed(3); el.style.visibility = f.intro < 0.01 ? "hidden" : "visible"; } });
    if (h1) h1.style.opacity = f.intro.toFixed(3);
    if (h2) h2.style.opacity = f.room.toFixed(3);
    if (hoverRef.current !== f.hoverItem) { hoverRef.current = f.hoverItem; setHoverItem(f.hoverItem); }
    if (tip) {
      const w = stage.current?.clientWidth || 0, hh = stage.current?.clientHeight || 0;
      const x = clamp(f.px + 18, 8, Math.max(8, w - 280)), y = clamp(f.py + 18, 8, Math.max(8, hh - 90));
      tip.style.transform = `translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0)`;
      tip.style.opacity = f.hoverItem >= 0 && f.room > 0.4 ? "1" : "0";
    }
  }, []);

  useEffect(() => { const id = setTimeout(() => window.lenis?.resize?.(), 120); return () => clearTimeout(id); }, [units]);

  const tipItem = hoverItem >= 0 ? items[hoverItem] : null;
  const close = useCallback(() => setDetail(-1), []);

  return <div ref={track} className={`g3d-track${preview ? " g3d-preview" : ""}`} style={{ "--g3d-units": units + 1 }} data-no-motion role="region" aria-label="Immersive 3D gallery. Scroll to travel into the gallery, then look around and click a work to open it.">
    <div ref={stage} className="g3d-stage">
      <Canvas className="g3d-canvas" aria-hidden="true" frameloop={live ? "always" : "never"} dpr={[1, quality.dpr]}
        gl={{ antialias: quality.antialias, alpha: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.1, far: 600 }}
        onCreated={({ gl }) => {
          const el = gl.domElement;
          // a REAL context loss (GPU reset) is given a moment to restore itself before falling back to the light deck
          el.addEventListener("webglcontextlost", e => { e.preventDefault(); if (!alive.current) return; clearTimeout(lostTimer.current); lostTimer.current = setTimeout(() => { if (alive.current) onFallback(); }, 2500); });
          el.addEventListener("webglcontextrestored", () => clearTimeout(lostTimer.current));
        }}>
        <GalleryWorld items={items} quality={quality} getUnits={getUnits} dim={detail >= 0} onFrame={onFrame} onOpen={onOpen} onProgress={onProgress} />
      </Canvas>
      <div ref={loadEl} className="g3d-load" aria-hidden="true" />

      <div ref={introEl} className="g3d-intro">
        <h2 className="g3d-h">{COPY.before} <span className="g3d-em">{COPY.em}</span><br />{COPY.after}</h2>
      </div>
      <p ref={capL} className="g3d-cap g3d-cap-l">{description || `${n} ${n === 1 ? "image" : "images"}${cats.length > 1 ? ` across ${cats.length} collections` : ""}`}</p>
      {cats.length > 0 && <p ref={capR} className="g3d-cap g3d-cap-r">{cats.length > 1 ? `${cats.slice(0, -1).join(", ")} and ${cats[cats.length - 1]}.` : `${cats[0]}.`}</p>}

      <div className="g3d-hud" aria-hidden="true">
        <span className="g3d-hint"><span ref={hintA} className="g3d-hint-a"><i />{COPY.hintIntro}</span><span ref={hintB} className="g3d-hint-b">{coarse ? COPY.hintRoomTouch : COPY.hintRoom}</span></span>
      </div>

      <div ref={tipEl} className="g3d-tip" aria-hidden="true">
        {tipItem && <>
          <span className="g3d-tip-img"><img src={tipItem.image?.url} alt="" /></span>
          <span className="g3d-tip-txt"><small>{String(hoverItem + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</small><b>{tipItem.title}</b>{categoryLabel(tipItem.category) && <em>{categoryLabel(tipItem.category)}</em>}</span>
        </>}
      </div>

      {/* keyboard / screen-reader route to every project */}
      <ul className="g3d-sr">{items.map((entry, i) => <li key={entry.id}><button type="button" onClick={() => setDetail(i)}>Open {entry.title}</button></li>)}</ul>
    </div>
    {!preview && detail >= 0 && <ProjectDetail items={items} index={detail} onIndex={setDetail} onClose={close} />}
  </div>;
}

/**
 * The "All" tab of the gallery: a scroll-driven 3D experience (ring seen from above -> down into the exhibition room ->
 * look round, hover and click a work for its page) built with React Three Fiber + three.js on top of the site's Lenis smooth scroll.
 * The same scene runs on phones, tablets and desktops. Only reduced-motion users and browsers without WebGL2 get a light
 * snap-scroll deck instead (which opens the gallery's existing details pop-up through `onOpen`).
 */
export default function ImmersiveGallery({ items, description = "", onOpen, preview = false }) {
  const { mode, reduced } = useMode();
  const [broken, setBroken] = useState(false);
  const fallback = useCallback(() => setBroken(true), []);
  const key = useMemo(() => items.map(item => item.id).join("|"), [items]);
  const base = QUALITY[mode === "mobile" || mode === "tablet" ? mode : "desktop"];
  const quality = useMemo(() => (items.length > 60 ? { ...base, texDim: Math.min(base.texDim, 640) } : base), [base, items.length]);

  if (mode === "pending") return <div className="g3d-pending" style={{ minHeight: "70svh" }} aria-hidden="true" />;
  if (mode === "deck" || broken) return <MobileDeck items={items} onOpen={onOpen} reduced={reduced} />;
  return <Stage key={`${key}${preview ? "-p" : ""}`} items={items} quality={quality} description={description} onFallback={fallback} preview={preview} />;
}