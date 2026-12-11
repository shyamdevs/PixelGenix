"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";

/* Project detail "unfold" - replaces the old centred pop-up.
   The clicked card itself opens up into the detail sheet (the sheet is revealed through a clip-path that starts exactly on the card and grows
   to full size), the cover zooms out while the text settles in line by line, and switching between a project's images plays a shutter
   of brand-coloured blades. Closing folds the sheet back into the card it came from.
   Only the Web Animations API is used (no extra package). Reduced-motion users get the sheet without any movement. */

export function ProjectMedia({ media, title, compact = false }) {
  if (!media?.url) return <div className="flex h-full min-h-[170px] items-center justify-center bg-[radial-gradient(circle_at_20%_15%,rgba(59,167,242,.3),transparent_40%),linear-gradient(135deg,#0b3d91,#0a1740)] text-white"><div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10"><Sparkles size={22}/></span><p className="mt-3 max-w-[220px] px-4 text-xs font-bold">{title}</p></div></div>;
  if (media.kind === "video") return <video src={media.url} controls={!compact} muted={compact} loop={compact} autoPlay={compact} playsInline preload="metadata" className={`h-full w-full object-cover ${compact ? "" : "max-h-[65vh]"}`} aria-label={`${title} video`} />;
  return <img src={media.url} alt={title} loading="lazy" className={`h-full w-full object-contain ${compact ? "" : "max-h-[65vh]"}`} />;
}

const EASE_IN_OUT = "cubic-bezier(.7,0,.16,1)";
const EASE_OUT = "cubic-bezier(.22,1,.36,1)";
const BLADES = 7;

// remember which card / button was clicked last, so the sheet can grow out of it (works for every place that uses this modal)
let lastOrigin = null;
if (typeof document !== "undefined" && !window.__pgProjectOrigin) {
  window.__pgProjectOrigin = true;
  document.addEventListener("click", event => {
    const el = event.target?.closest?.("button, a, [role='button']");
    if (!el) return;
    const r = el.getBoundingClientRect();
    lastOrigin = { left: r.left, top: r.top, width: r.width, height: r.height, at: performance.now() };
  }, true);
}
const freshOrigin = () => (lastOrigin && performance.now() - lastOrigin.at < 1500 && lastOrigin.width > 0 ? lastOrigin : null);
const prefersReduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// clip-path that makes the sheet look exactly like `box` (a card rectangle in viewport coordinates)
function insetFor(box, sheet, radius) {
  const top = Math.max(0, box.top - sheet.top), left = Math.max(0, box.left - sheet.left);
  const right = Math.max(0, sheet.right - (box.left + box.width)), bottom = Math.max(0, sheet.bottom - (box.top + box.height));
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
}
function centerBox(sheet) {
  const w = sheet.width * 0.5, h = sheet.height * 0.5;
  return { left: sheet.left + (sheet.width - w) / 2, top: sheet.top + (sheet.height - h) / 2, width: w, height: h };
}

const CSS = `
.pm-root{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:clamp(12px,3vw,40px)}
.pm-back{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(var(--pg-primary-rgb)/.6),rgba(var(--pg-night-rgb)/.94));-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2)}
.pm-panel{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);width:min(1120px,100%);height:min(86vh,700px);background:#fff;border-radius:28px;overflow:hidden;color:rgb(var(--pg-ink-rgb))}
.pm-media{position:relative;overflow:hidden;background:rgb(var(--pg-night-rgb));min-height:0}
.pm-ghost{position:absolute;inset:-8%;width:116%;height:116%;object-fit:cover;filter:blur(34px) saturate(1.3) brightness(.55);opacity:.9}
.pm-stage{position:absolute;inset:0;display:grid;place-items:center;will-change:transform}
.pm-stage>img,.pm-stage>video,.pm-stage>div{position:relative;width:100%;height:100%;max-height:none!important}
.pm-blades{position:absolute;inset:0;z-index:3;display:flex;pointer-events:none}
.pm-blades i{flex:1;margin-right:-1px;transform:scaleY(0);background:linear-gradient(180deg,rgb(var(--pg-primary-rgb)),rgb(var(--pg-night-rgb)));box-shadow:inset 0 3px 0 rgb(var(--pg-accent-rgb))}
.pm-ctl{position:absolute;left:18px;right:18px;bottom:16px;z-index:4;display:flex;align-items:center;gap:12px}
.pm-arrow{display:grid;place-items:center;width:38px;height:38px;flex:none;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(10,23,64,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;transition:background .25s,border-color .25s,transform .25s}
.pm-arrow:hover{background:rgb(var(--pg-accent-rgb));border-color:transparent;transform:scale(1.06)}
.pm-bars{display:flex;flex:1;gap:6px}
.pm-bars button{position:relative;flex:1;height:18px;background:none;border:0;padding:0;cursor:pointer}
.pm-bars button::before{content:"";position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1.5px;border-radius:3px;background:rgba(255,255,255,.35);transition:background .3s,height .3s,margin .3s}
.pm-bars button[aria-current="true"]::before{background:rgb(var(--pg-accent-rgb));height:4px;margin-top:-2px}
.pm-bars button:hover::before{background:rgba(255,255,255,.75)}
.pm-count{flex:none;font:500 11px/1 var(--font-mono,"DM Mono",monospace);color:#fff;padding:7px 10px;border-radius:999px;background:rgba(10,23,64,.55)}
.pm-body{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:clamp(26px,3.2vw,46px) clamp(22px,3vw,44px) 40px}
.pm-body::-webkit-scrollbar{width:6px}.pm-body::-webkit-scrollbar-thumb{background:rgba(var(--pg-primary-rgb)/.25);border-radius:6px}
.pm-rule{display:block;width:44px;height:4px;border-radius:4px;background:rgb(var(--pg-accent-rgb))}
.pm-chip{display:inline-block;margin-top:18px;padding:5px 11px;border-radius:999px;background:rgba(var(--pg-accent-rgb)/.12);font-size:11px;font-weight:800;color:rgb(var(--pg-accent-ink-rgb))}
.pm-title{margin-top:12px;padding-right:44px;font:800 clamp(28px,3.1vw,40px)/1.05 var(--font-display,Manrope,sans-serif);letter-spacing:-.045em;color:rgb(var(--pg-primary-rgb));overflow-wrap:anywhere}
.pm-client{margin-top:10px;font:500 12px/1.4 var(--font-mono,"DM Mono",monospace);color:rgb(var(--pg-muted-rgb))}
.pm-tags{display:flex;flex-wrap:wrap;gap:7px;margin-top:20px}
.pm-tags span{padding:5px 11px;border-radius:999px;background:rgb(var(--pg-bg-rgb));border:1px solid rgb(var(--pg-border-rgb));font:500 11px/1.2 var(--font-mono,"DM Mono",monospace);color:rgb(var(--pg-primary-rgb))}
.pm-sum{margin-top:24px;font-size:15px;font-weight:700;line-height:1.7;color:rgb(var(--pg-ink-rgb))}
.pm-desc{margin-top:12px;white-space:pre-line;font-size:13px;line-height:1.85;color:rgb(var(--pg-muted-rgb))}
.pm-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:26px}
.pm-metrics div{padding:14px;border-radius:16px;background:rgb(var(--pg-bg-soft-rgb));border:1px solid rgba(var(--pg-primary-rgb)/.1)}
.pm-metrics b{display:block;font:800 24px/1 var(--font-display,Manrope,sans-serif);letter-spacing:-.03em;color:rgb(var(--pg-primary-rgb))}
.pm-metrics span{display:block;margin-top:6px;font-size:11px;font-weight:600;color:rgb(var(--pg-muted-rgb))}
.pm-cta{display:inline-flex;align-items:center;gap:10px;margin-top:30px;padding:13px 20px;border-radius:14px;background:rgb(var(--pg-primary-rgb));color:#fff;font-size:13px;font-weight:800;box-shadow:var(--pg-shadow-primary);transition:background .3s,box-shadow .3s}
.pm-cta svg{transition:transform .35s cubic-bezier(.22,1,.36,1)}
.pm-cta:hover{background:rgb(var(--pg-accent-rgb));box-shadow:var(--pg-shadow-accent)}
.pm-cta:hover svg{transform:translate(3px,-3px) rotate(45deg)}
.pm-close{position:absolute;top:16px;right:16px;z-index:6;display:grid;place-items:center;width:42px;height:42px;border-radius:999px;border:0;background:rgba(var(--pg-night-rgb)/.85);color:#fff;cursor:pointer;transition:background .25s}
.pm-close svg{transition:transform .45s cubic-bezier(.22,1,.36,1)}
.pm-close:hover{background:rgb(var(--pg-accent-rgb))}.pm-close:hover svg{transform:rotate(90deg)}
.pm-close:focus-visible,.pm-arrow:focus-visible,.pm-bars button:focus-visible,.pm-cta:focus-visible{outline:0;box-shadow:var(--pg-focus)}
@media (max-width:767px){
  .pm-root{padding:0}
  .pm-panel{display:flex;flex-direction:column;width:100%;height:100dvh;border-radius:0;overflow-y:auto;overscroll-behavior:contain}
  .pm-media{flex:none;height:min(44vh,340px)}
  .pm-body{overflow:visible;flex:none}
  .pm-close{position:fixed}
}
`;

export default function ProjectModal({ project, onClose }) {
  const media = project.media || [];
  const [mediaIndex, setMediaIndex] = useState(0);
  const current = media[mediaIndex];
  const rootRef = useRef(null), backRef = useRef(null), panelRef = useRef(null), stageRef = useRef(null), bladesRef = useRef(null), closeRef = useRef(null);
  const onCloseRef = useRef(onClose), originRef = useRef(null), closingRef = useRef(false), busyRef = useRef(false), indexRef = useRef(0), goRef = useRef(() => {});
  onCloseRef.current = onClose;
  indexRef.current = mediaIndex;

  const sheetRect = () => panelRef.current.getBoundingClientRect();
  const radius = () => (window.innerWidth < 768 ? 0 : 28);

  // opening: the sheet grows out of the card that was clicked
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersReduced()) return undefined;
    originRef.current = freshOrigin();
    const sheet = sheetRect();
    const from = insetFor(originRef.current || centerBox(sheet), sheet, 22);
    const full = `inset(0px 0px 0px 0px round ${radius()}px)`;
    const running = [];
    running.push(backRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: "ease-out", fill: "both" }));
    running.push(panel.animate([{ clipPath: from }, { clipPath: full }], { duration: 850, easing: EASE_IN_OUT, fill: "both" }));
    if (stageRef.current) running.push(stageRef.current.animate([{ transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 1300, easing: EASE_OUT, fill: "both" }));
    panel.querySelectorAll("[data-rv]").forEach((el, i) => running.push(el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 750, delay: 420 + i * 70, easing: EASE_OUT, fill: "both" })));
    return () => running.forEach(animation => animation.cancel());
  }, []);

  // closing: the sheet folds back into the card
  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const panel = panelRef.current;
    if (!panel || prefersReduced()) { onCloseRef.current(); return; }
    const sheet = panel.getBoundingClientRect();
    const r = window.innerWidth < 768 ? 0 : 28;
    const to = insetFor(originRef.current || centerBox(sheet), sheet, 22);
    panel.querySelectorAll("[data-rv]").forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-in", fill: "both" }));
    const fold = panel.animate([{ clipPath: `inset(0px 0px 0px 0px round ${r}px)` }, { clipPath: to }], { duration: 600, delay: 60, easing: EASE_IN_OUT, fill: "both" });
    backRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 160, easing: "ease-in", fill: "both" });
    fold.finished.then(() => onCloseRef.current(), () => onCloseRef.current());
  }, []);

  // switching image: blades sweep up over the picture, the picture is swapped behind them, then they sweep away
  const go = useCallback(async target => {
    const total = media.length;
    if (busyRef.current || total < 2 || target === indexRef.current) return;
    busyRef.current = true;
    const blades = bladesRef.current ? Array.from(bladesRef.current.children) : [];
    if (prefersReduced() || !blades.length) { setMediaIndex(target); busyRef.current = false; return; }
    try {
      blades.forEach(b => { b.style.transformOrigin = "50% 100%"; });
      await Promise.all(blades.map((b, i) => b.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 430, delay: i * 45, easing: EASE_IN_OUT, fill: "both" }).finished));
      setMediaIndex(target);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      stageRef.current?.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 900, easing: EASE_OUT });
      blades.forEach(b => { b.style.transformOrigin = "50% 0%"; });
      await Promise.all(blades.map((b, i) => b.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], { duration: 520, delay: i * 45, easing: EASE_IN_OUT, fill: "both" }).finished));
    } catch { /* closed while animating */ }
    busyRef.current = false;
  }, [media.length]);
  goRef.current = go;
  const shift = direction => go((indexRef.current + direction + media.length) % media.length);

  useEffect(() => {
    const previous = document.activeElement;
    const onKeyDown = event => {
      if (event.key === "Escape") { event.preventDefault(); requestClose(); return; }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") { if (event.target?.tagName === "VIDEO") return; goRef.current((indexRef.current + (event.key === "ArrowRight" ? 1 : -1) + media.length) % media.length); return; }
      if (event.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll("a[href],button:not([disabled]),video[controls]"));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    window.lenis?.stop?.();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      window.lenis?.start?.();
      if (previous && document.contains(previous)) previous.focus?.({ preventScroll: true });
    };
  }, [requestClose, media.length]);

  const modal = <div ref={rootRef} className="pm-root" onMouseDown={event => { if (event.target === event.currentTarget || event.target === backRef.current) requestClose(); }}>
    <style>{CSS}</style>
    <div ref={backRef} className="pm-back" />
    <section ref={panelRef} role="dialog" aria-modal="true" aria-label={`${project.title} project details`} className="pm-panel">
      <button ref={closeRef} type="button" onClick={requestClose} aria-label="Close project details" className="pm-close"><X size={18} /></button>
      <div className="pm-media">
        {current?.kind !== "video" && current?.url && <img className="pm-ghost" src={current.url} alt="" aria-hidden="true" />}
        <div ref={stageRef} className="pm-stage">{current ? <ProjectMedia media={current} title={project.title} /> : <ProjectMedia title={project.title} />}</div>
        <div ref={bladesRef} className="pm-blades" aria-hidden="true">{Array.from({ length: BLADES }, (_, i) => <i key={i} />)}</div>
        {media.length > 1 && <div className="pm-ctl">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous media" className="pm-arrow"><ChevronLeft size={18} /></button>
          <div className="pm-bars">{media.map((_, i) => <button key={i} type="button" aria-label={`Show media ${i + 1}`} aria-current={i === mediaIndex} onClick={() => go(i)} />)}</div>
          <span className="pm-count">{mediaIndex + 1} / {media.length}</span>
          <button type="button" onClick={() => shift(1)} aria-label="Next media" className="pm-arrow"><ChevronRight size={18} /></button>
        </div>}
      </div>
      <div className="pm-body" data-lenis-prevent>
        <span data-rv className="pm-rule" />
        <span data-rv className="pm-chip">{project.category || "Selected project"}</span>
        <h3 data-rv className="pm-title">{project.title}</h3>
        {project.client && <p data-rv className="pm-client">{project.client}</p>}
        {project.tags?.length > 0 && <div data-rv className="pm-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
        {project.summary && <p data-rv className="pm-sum">{project.summary}</p>}
        {project.description && <p data-rv className="pm-desc">{project.description}</p>}
        {project.metrics?.length > 0 && <div data-rv className="pm-metrics">{project.metrics.map((metric, index) => <div key={index}><b>{metric.value}</b><span>{metric.label}</span></div>)}</div>}
        {project.liveUrl && <a data-rv href={project.liveUrl} target="_blank" rel="noreferrer" className="pm-cta">Visit project <ArrowUpRight size={16} /></a>}
      </div>
    </section>
  </div>;
  // rendered in <body>: the Projects page moves its list with a transform, which would otherwise trap a fixed pop-up
  return typeof document === "undefined" ? modal : createPortal(modal, document.body);
}