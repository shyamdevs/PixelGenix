"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, ShieldCheck } from "lucide-react";
import { usePopup } from "../design/popups/PopupContext";
import RichText from "./service-pages/RichText";

export const AUDIT_POPUP_ID = "pixelgenix-shared-audit-form";

export const SERVICE_MOTION_CSS = `
  @keyframes serviceFloat { 0%,100% { transform: translate3d(0,0,0) rotate(0deg); } 50% { transform: translate3d(0,-12px,0) rotate(.4deg); } }
  @keyframes serviceFloatSlow { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,10px,0); } }
  @keyframes servicePulse { 0%,100% { opacity:.45; transform:scale(.96); } 50% { opacity:.85; transform:scale(1.04); } }
  @keyframes serviceTicker { from { transform:translateX(0); } to { transform:translateX(-50%); } }
  @keyframes serviceLine { to { stroke-dashoffset:0; } }
  @keyframes serviceBar { from { transform:scaleY(.08); opacity:.35; } to { transform:scaleY(1); opacity:1; } }
  @keyframes serviceShimmer { 0% { background-position:180% 0; } 100% { background-position:-180% 0; } }
  .service-float { animation:serviceFloat 7s ease-in-out infinite; }
  .service-float-slow { animation:serviceFloatSlow 8s ease-in-out infinite; }
  .service-pulse { animation:servicePulse 6s ease-in-out infinite; }
  .service-line { stroke-dasharray:650; stroke-dashoffset:650; animation:serviceLine 2.1s .2s cubic-bezier(.22,1,.36,1) forwards; }
  .service-bar { transform-origin:bottom; animation:serviceBar 1s cubic-bezier(.22,1,.36,1) both; }
  .service-reveal { opacity:0; transform:translateY(22px); transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1); }
  .service-reveal.is-visible { opacity:1; transform:translateY(0); }
  .service-grid-bg { background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px); background-size:48px 48px; }
  .service-light-grid { background-image:linear-gradient(rgba(11,61,145,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(11,61,145,.055) 1px,transparent 1px); background-size:42px 42px; }
  @media (prefers-reduced-motion:reduce) { .service-float,.service-float-slow,.service-pulse,.service-line,.service-bar { animation:none!important; } .service-reveal { opacity:1!important; transform:none!important; transition:none!important; } html { scroll-behavior:auto!important; } }
`;

export function MotionStyles() {
  return <style>{SERVICE_MOTION_CSS}</style>;
}

export function Reveal({ children, className = "", delay = 0, once = false }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const view = node.ownerDocument?.defaultView || window;
    const reduced = view.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !("IntersectionObserver" in view)) {
      setVisible(true);
      return undefined;
    }
    const observer = new view.IntersectionObserver(entries => {
      const entry = entries[0];
      if (entry?.isIntersecting) {
        setVisible(true);
        if (once) observer.disconnect();
      } else if (!once) setVisible(false);
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`service-reveal ${visible ? "is-visible" : ""} ${className}`}>{children}</div>;
}

export function ServiceLabel({ children, light = false, dot = true }) {
  return <span className={`inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.2em] ${light ? "text-pg-sky" : "text-pg-secondary-ink"}`}>{dot && <span className={`h-1.5 w-1.5 rounded-full ${light ? "bg-pg-sky" : "bg-pg-sky"}`} />}{children}</span>;
}

export function ServiceHeading({ eyebrow, title, description, light = false, align = "left", className = "" }) {
  return <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
    {eyebrow && <ServiceLabel light={light}>{eyebrow}</ServiceLabel>}
    <RichText as="h2" text={title} className={`mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-.04em] sm:text-4xl lg:text-[clamp(2.35rem,4vw,3.6rem)] ${light ? "text-white" : "text-pg-primary"}`} />
    {description && <RichText as="p" text={description} className={`mt-5 max-w-2xl text-sm leading-7 sm:text-base sm:leading-8 ${light ? "text-white/65" : "text-pg-muted"} ${align === "center" ? "mx-auto" : ""}`} />}
  </div>;
}

export function AuditButton({ children = "Get a free audit", secondary = false, light = false, className = "", onClick }) {
  const { open } = usePopup();
  const action = onClick || (() => open(AUDIT_POPUP_ID));
  return <button type="button" onClick={action} className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-extrabold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_35px_rgba(26,111,196,.2)] focus:outline-none focus:ring-4 focus:ring-pg-secondary/25 motion-reduce:transform-none ${secondary ? (light ? "border border-white/20 bg-white/5 text-white hover:bg-white/10" : "border border-pg-primary/15 bg-white text-pg-primary hover:border-pg-secondary/50 hover:bg-pg-bg-soft") : "bg-gradient-to-r from-pg-secondary via-pg-sky to-pg-sky text-pg-ink shadow-[0_12px_28px_rgba(12,178,190,.22)]"} ${className}`}>{children}<ArrowUpRight size={17} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></button>;
}

export function TextLink({ href = "#", children, light = false }) {
  return <a href={href} className={`group inline-flex items-center gap-2 text-sm font-extrabold transition-colors ${light ? "text-white hover:text-pg-sky" : "text-pg-primary hover:text-pg-secondary-ink"}`}>{children}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></a>;
}

export function MiniStat({ label, value, note, dark = false }) {
  return <div className={`rounded-2xl border p-4 sm:p-5 ${dark ? "border-white/10 bg-white/[.055]" : "border-pg-primary/[.08] bg-white shadow-[0_10px_35px_rgba(11,61,145,.045)]"}`}>
    <div className={`text-[9px] font-extrabold uppercase tracking-[.16em] ${dark ? "text-white/45" : "text-pg-muted"}`}>{label}</div>
    <div className={`mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${dark ? "text-white" : "text-pg-primary"}`}>{value}</div>
    {note && <div className={`mt-1 text-[10px] leading-5 ${dark ? "text-white/45" : "text-pg-muted"}`}>{note}</div>}
  </div>;
}

export function FeatureCard({ icon: Icon, number, eyebrow, title, description, points = [], dark = false, accent = "#3ba7f2", className = "" }) {
  return <article className={`group relative flex h-full flex-col overflow-hidden rounded-[1.45rem] border p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_25px_65px_rgba(20,25,75,.12)] sm:p-7 ${dark ? "border-white/10 bg-white/[.055] hover:border-white/20 hover:bg-white/[.09]" : "border-pg-primary/[.08] bg-white shadow-[0_12px_35px_rgba(11,61,145,.045)] hover:border-pg-secondary/35"} ${className}`}>
    <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25" style={{ background: accent }} />
    <div className="relative flex items-center justify-between">
      <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: `${accent}18`, color: accent }}><Icon size={22} strokeWidth={1.8} /></span>
      {number && <span className={`font-mono text-xs font-bold tracking-widest ${dark ? "text-white/25" : "text-pg-muted"}`}>{number}</span>}
    </div>
    {eyebrow && <span className={`relative mt-6 text-[9px] font-extrabold uppercase tracking-[.18em] ${dark ? "text-pg-sky" : "text-pg-secondary-ink"}`}>{eyebrow}</span>}
    <h3 className={`relative mt-2 font-display text-lg font-extrabold leading-snug sm:text-xl ${dark ? "text-white" : "text-pg-primary"}`}>{title}</h3>
    <RichText as="p" text={description} className={`relative mt-3 text-sm leading-7 ${dark ? "text-white/60" : "text-pg-muted"}`} />
    {points.length > 0 && <ul className="relative mt-auto space-y-2.5 pt-5">{points.map(point => <li key={point} className={`flex items-start gap-2 text-xs leading-5 ${dark ? "text-white/65" : "text-pg-muted"}`}><Check size={14} className="mt-0.5 shrink-0" style={{ color: accent }} />{point}</li>)}</ul>}
  </article>;
}

export function FAQAccordion({ items, dark = false, idPrefix = "service-faq" }) {
  const [openIndex, setOpenIndex] = useState(0);
  return <div className="space-y-3">{items.map(([question, answer], index) => {
    const open = openIndex === index;
    const panelId = `${idPrefix}-panel-${index}`;
    return <article key={question} className={`overflow-hidden rounded-2xl border transition-all duration-300 ${dark ? "border-white/10 bg-white/[.045] hover:bg-white/[.07]" : "border-pg-primary/[.08] bg-white shadow-[0_8px_24px_rgba(11,61,145,.035)] hover:shadow-[0_15px_35px_rgba(11,61,145,.07)]"}`}>
      <h3><button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenIndex(open ? -1 : index)} className={`flex w-full items-center justify-between gap-4 px-5 py-5 text-left font-display text-sm font-extrabold leading-6 sm:px-6 sm:text-base ${dark ? "text-white" : "text-pg-primary"}`}><span>{question}</span><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all ${open ? "rotate-180 bg-pg-secondary text-pg-ink" : dark ? "bg-white/10 text-pg-sky" : "bg-pg-bg text-pg-secondary-ink"}`}><ChevronDown size={17} /></span></button></h3>
      <div id={panelId} hidden={!open} className={`border-t px-5 pb-5 pt-4 text-sm leading-7 sm:px-6 ${dark ? "border-white/10 text-white/60" : "border-pg-primary/[.07] text-pg-muted"}`}>{answer}</div>
    </article>;
  })}</div>;
}

export function ScrollCue({ href = "#next-section", light = false, label = "Explore the approach" }) {
  return <a href={href} className={`inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.18em] transition-colors ${light ? "text-white/55 hover:text-white" : "text-pg-muted hover:text-pg-secondary-ink"}`}><span className="grid h-8 w-8 place-items-center rounded-full border border-current/20"><ArrowDown size={14} /></span>{label}</a>;
}

export function Disclaimer({ children, dark = false }) {
  return <p className={`mt-5 text-[10px] leading-5 ${dark ? "text-white/35" : "text-pg-muted"}`}><ShieldCheck size={12} className="mr-1 inline" />{children}</p>;
}