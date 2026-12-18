"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Bot,
  Building2, Calculator, CheckCircle2, ChevronDown, CircleDollarSign,
  EyeOff, Filter, Gauge, Globe, Link2, Lock, Megaphone, MousePointerClick,
  PlayCircle, Search, ShieldCheck, ShoppingBag, Target, TrendingDown,
  TrendingUp, Video, Wallet, Zap,
} from "lucide-react";
import { usePopup } from "../design/popups/PopupContext";
import Fx from "../motion/Fx";
import Tilt from "../motion/Tilt";
import RichText from "./service-pages/RichText";

const NAVY = "#0b3d91";
const TEAL = "#1a6fc4";
const CYAN = "#3ba7f2";
const INK = "#172033";
const MUTED = "#64748b";
const SURFACE = "#f4faff";
const SOFT = "#e8f6ff";
const CONTAINER = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
const PPC_POPUP_ID = "pixelgenix-shared-audit-form";

const PPC_MOTION = `
  @keyframes ppcFloat { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,-9px,0); } }
  @keyframes ppcRise { from { transform: scaleY(.08); opacity:.3; } to { transform: scaleY(1); opacity:1; } }
  @keyframes ppcDraw { to { stroke-dashoffset: 0; } }
  @keyframes ppcGlow { 0%,100% { opacity:.3; transform:scale(1); } 50% { opacity:.65; transform:scale(1.08); } }
  @keyframes ppcTicker { 0%,100% { opacity:.7; } 50% { opacity:1; } }
  .ppc-float { animation: ppcFloat 7s ease-in-out infinite; }
  .ppc-float-delay { animation: ppcFloat 8s 700ms ease-in-out infinite; }
  .ppc-rise { transform-origin: bottom; animation: ppcRise 950ms cubic-bezier(.22,1,.36,1) both; }
  .ppc-draw { stroke-dasharray: 560; stroke-dashoffset: 560; animation: ppcDraw 2.2s 250ms cubic-bezier(.22,1,.36,1) forwards; }
  .ppc-glow { animation: ppcGlow 8s ease-in-out infinite; }
  .ppc-ticker-dot { animation: ppcTicker 1.7s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .ppc-float,.ppc-float-delay,.ppc-rise,.ppc-draw,.ppc-glow,.ppc-ticker-dot { animation:none !important; } }
`;

function Reveal({ children, className = "", delay = 0, from = "up" }) {
  // Same side-entrance as the rest of the site (<Fx>): text and cards glide in from the left / right / below, and replay when you scroll back.
  return <Fx from={from} delay={delay} className={className}>{children}</Fx>;
}
// which side a card comes from: first column from the left, last column from the right, the ones in between from below
const side = (index, cols = 3) => { const c = index % cols; return c === 0 ? "left" : c === cols - 1 ? "right" : "up"; };

function CountUp({ target, decimals = 0, suffix = "", prefix = "" }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !("IntersectionObserver" in window)) { setValue(target); return undefined; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setStarted(true); observer.disconnect(); }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);
  useEffect(() => {
    if (!started) return undefined;
    const duration = 1450;
    const start = performance.now();
    let frame = 0;
    const tick = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);
  const formatted = decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString("en-IN");
  return <span ref={ref} aria-label={`${prefix}${target}${suffix}`}>{prefix}{formatted}{suffix}</span>;
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`${centered ? "mx-auto text-center" : ""} max-w-3xl`}>
      {eyebrow ? <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-pg-secondary-ink"><span className="h-1.5 w-1.5 rounded-full bg-pg-secondary" />{eyebrow}</span> : null}
      <RichText as="h2" text={title} className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-pg-primary sm:text-4xl lg:text-[42px]" />
      {description ? <RichText as="p" text={description} className="mt-4 max-w-3xl text-sm leading-7 text-pg-muted sm:text-base" /> : null}
    </div>
  );
}

function AuditButton({ children, secondary = false, className = "" }) {
  const { open } = usePopup();
  return (
    <button type="button" onClick={() => open(PPC_POPUP_ID)} className={`${secondary ? "border border-pg-primary/20 bg-white text-pg-primary hover:bg-pg-primary hover:text-white" : "bg-pg-accent hover:bg-pg-accent-dark text-white shadow-pg-accent"} group inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none ${className}`}>
      {children}<ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );
}

export function PPCTicker({
  statement = "Campaign performance monitoring active across enterprise ad portfolios.",
  blendedRoas = "4.72x",
  cpaReduction = "-38.4%",
}) {
  const { open } = usePopup();
  return (
    <section className="w-full bg-pg-primary px-4 py-3 text-white shadow-inner">
      <div className={`${CONTAINER} flex flex-col gap-2 text-xs font-semibold sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex items-center gap-2.5">
          <span className="ppc-ticker-dot h-2 w-2 rounded-full bg-pg-secondary" />
          <span className="font-extrabold tracking-wide text-pg-sky">CAMPAIGN SNAPSHOT:</span>
          <span className="hidden text-slate-200 sm:inline">{statement}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-slate-300">
          <span>Blended Median ROAS: <strong className="text-pg-sky">{blendedRoas}</strong></span>
          <span>Avg CPA Reduction: <strong className="text-pg-secondary">{cpaReduction}</strong></span>
          <button type="button" onClick={() => open(PPC_POPUP_ID)} className="font-extrabold text-white underline decoration-pg-secondary underline-offset-4 hover:text-pg-sky">Run Account Diagnostic <ArrowUpRight size={13} className="inline" /></button>
        </div>
      </div>
    </section>
  );
}

export function PPCHero({
  eyebrow = "PERFORMANCE MARKETING & PAID ADS",
  title = "Turn Every Rupee into",
  highlight = "Scalable, High-Intent Revenue.",
  description = "We architect full-funnel paid media engines across Google Search, Meta, LinkedIn, and programmatic networks — combining ruthless __ROAS attribution__, algorithmic bidding, and hyper-converting ad creatives engineered to scale.",
  primaryLabel = "Get Your Free PPC & Ad Audit",
  secondaryLabel = "Calculate Projected ROAS",
}) {
  const bars = [35, 52, 44, 68, 60, 85, 100];
  return (
    <section className="relative isolate w-full overflow-hidden bg-pg-bg-soft py-16 sm:py-20 lg:py-24">
      <style>{PPC_MOTION}</style>
      <div aria-hidden className="ppc-glow pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-pg-secondary/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-pg-primary/5 blur-3xl" />
      <div className={`${CONTAINER} relative z-10`}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <Reveal from="left" className="flex flex-col items-start lg:col-span-7">
            <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full bg-pg-bg px-4 py-2 shadow-sm">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-pg-secondary" />
              <span className="text-[10px] font-extrabold uppercase tracking-[.15em] text-pg-primary sm:text-xs">{eyebrow}</span>
              <span className="rounded-full bg-pg-sky-soft px-2 py-0.5 text-[9px] font-black text-pg-primary">ROAS FIRST</span>
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-pg-primary sm:text-5xl lg:text-6xl">{title} <span className="bg-gradient-to-r from-pg-secondary via-pg-secondary to-pg-primary bg-clip-text text-transparent">{highlight}</span></h1>
            <RichText as="p" text={description} className="mt-6 max-w-2xl text-base leading-8 text-pg-muted sm:text-lg" />
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <AuditButton>{primaryLabel}</AuditButton>
              <a href="#roas-calculator" className="inline-flex items-center justify-center gap-2 rounded-xl bg-pg-bg px-6 py-3.5 text-sm font-extrabold text-pg-primary shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-pg-bg"><Calculator size={17} />{secondaryLabel}<ArrowRight size={15} /></a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-pg-primary/10 pt-6 text-xs font-semibold text-pg-muted">
              <span className="inline-flex items-center gap-2"><BadgeCheck size={18} className="text-pg-secondary-ink" />Verified platform partner*</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={18} className="text-pg-secondary-ink" />Transparent account access</span>
              <span className="inline-flex items-center gap-2"><Target size={18} className="text-pg-primary" />Revenue-focused reporting</span>
            </div>
            <p className="mt-3 text-[10px] leading-5 text-pg-muted">*Partner and certification claims should be published only where current credentials can be substantiated.</p>
          </Reveal>

          <Reveal from="right" delay={150} className="relative lg:col-span-5">
            <div aria-hidden className="ppc-glow absolute -inset-2 rounded-3xl bg-gradient-to-tr from-pg-secondary to-pg-primary opacity-20 blur-xl" />
            <div className="ppc-float relative rounded-2xl border border-pg-primary/10 bg-white p-5 shadow-[0_24px_70px_rgba(11,61,145,.16)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3"><span className="ppc-ticker-dot h-3 w-3 rounded-full bg-pg-secondary" /><div><span className="block text-[10px] font-black uppercase tracking-[.14em] text-pg-primary">Blended Attribution Telemetry</span><span className="mt-1 block text-[10px] text-pg-muted">Illustrative dashboard • Last 30 days</span></div></div>
                <span className="shrink-0 rounded-md bg-pg-bg px-2.5 py-1 text-[9px] font-black text-pg-secondary-ink">LIVE VIEW</span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[["Blended ROAS", "4.62x", "+1.2x target", TrendingUp], ["Cost Per Acquisition", "-34.8%", "CPA reduction", TrendingDown], ["Total Ad Spend", "₹32.4L", "/ month", Wallet], ["Pipeline Generated", "₹1.49Cr", "CRM-synced", Building2]].map(([label, value, note, Icon], index) => (
                  <div key={label} className="rounded-xl bg-pg-bg p-3.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-pg-muted"><span>{label}</span><Icon size={14} className="text-pg-secondary-ink" /></div>
                    <div className={`mt-2 font-display text-xl font-extrabold ${index === 1 ? "text-pg-secondary-ink" : "text-pg-primary"}`}>{value}</div>
                    <div className="mt-1 text-[9px] font-bold text-pg-secondary-ink">{note}</div>
                    {(index === 0 || index === 1) && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-pg-bg"><span className="block h-full rounded-full bg-pg-secondary" style={{ width: index === 0 ? "82%" : "68%" }} /></div>}
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-pg-primary/[.06] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2 text-[10px]"><span className="font-extrabold text-pg-primary">Spend velocity vs attributed revenue</span><span className="font-bold text-pg-secondary-ink">CAPI match: 99.4%*</span></div>
                <div className="mt-3 h-28 w-full">
                  <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label="Illustrative revenue and spend trend chart">
                    <defs><linearGradient id="ppcRevenueGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1a6fc4" stopOpacity=".28" /><stop offset="100%" stopColor="#1a6fc4" stopOpacity="0" /></linearGradient></defs>
                    {[30,65,100].map(y => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#dceaf5" strokeWidth="1" />)}
                    <path d="M0 90 Q40 80 80 68 T160 45 T240 40 T320 22 T400 10 L400 120 L0 120Z" fill="url(#ppcRevenueGrad)" />
                    <path className="ppc-draw" d="M0 90 Q40 80 80 68 T160 45 T240 40 T320 22 T400 10" fill="none" stroke="#1a6fc4" strokeWidth="3" strokeLinecap="round" />
                    <path d="M0 105 Q60 98 120 95 T240 85 T360 78 T400 75" fill="none" stroke="#0b3d91" strokeDasharray="4 4" strokeWidth="2" />
                    <circle cx="320" cy="22" r="5" fill="#3ba7f2" stroke="#1a6fc4" strokeWidth="2" />
                  </svg>
                </div>
                <div className="flex justify-between text-[9px] text-pg-muted"><span>Day 1: Setup</span><span>Day 14: Intent</span><span>Day 30: Scale</span></div>
                <div className="mt-3 flex h-7 items-end gap-1.5" aria-label="Illustrative weekly campaign activity bars">
                  {[34, 48, 42, 62, 57, 80, 96].map((height, index) => <span key={index} className="ppc-rise flex-1 rounded-t-sm bg-gradient-to-t from-pg-secondary to-pg-secondary" style={{ height: `${height}%`, animationDelay: `${index * 80}ms` }} />)}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-[9px] font-bold text-pg-primary">
                <span className="rounded-md bg-pg-bg px-2.5 py-1.5">Google Search <b className="text-pg-secondary-ink">5.2x</b></span>
                <span className="rounded-md bg-pg-bg px-2.5 py-1.5">Meta Reels <b className="text-pg-secondary-ink">4.1x</b></span>
                <span className="rounded-md bg-pg-bg px-2.5 py-1.5">LinkedIn ABM <b className="text-pg-secondary-ink">3.9x</b></span>
              </div>
              <p className="mt-3 text-[9px] leading-4 text-pg-muted">*Dashboard values are illustrative examples from the supplied design, not live connected analytics.</p>
            </div>
            <div className="ppc-float-delay absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-xl bg-pg-primary px-4 py-3 text-white shadow-xl sm:flex"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-pg-secondary"><Zap size={19} /></span><span><span className="block text-[9px] uppercase tracking-wider text-pg-sky">Performance focus</span><b className="mt-0.5 block text-xs">Better qualified revenue</b></span></div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function PPCMetrics() {
  const metrics = [
    { label: "Average return", value: 4.8, decimals: 1, suffix: "x+", caption: "Blended client ROAS", description: "Benchmark supplied in the original page copy.", icon: TrendingUp },
    { label: "Cost efficiency", value: 38, suffix: "%", prefix: "-", caption: "Average CPA reduction", description: "Driven by search intent controls and landing page optimisation.", icon: TrendingDown },
    { label: "Direct scale", value: 65, suffix: "Cr+", prefix: "₹", caption: "Paid revenue attributed", description: "Attribution figure supplied in the source design.", icon: CircleDollarSign },
    { label: "Client trust", value: 98.4, decimals: 1, suffix: "%", caption: "Annual retainer retention", description: "Based on the supplied marketing page copy.", icon: ShieldCheck },
  ];
  return (
    <section className="w-full bg-white py-12 shadow-sm">
      <div className={`${CONTAINER} grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4`}>
        {metrics.map((item, index) => {
          const Icon = item.icon;
          return <Reveal key={item.label} delay={(index % 4) * 90} from={side(index, 4)}><Tilt className="h-full" radius={16} max={5}><article className="group flex h-full flex-col rounded-2xl bg-pg-bg p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"><div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-muted">{item.label}</span><Icon size={20} className="text-pg-secondary-ink transition-transform group-hover:scale-110" /></div><strong className="font-display text-3xl font-extrabold text-pg-primary sm:text-4xl"><CountUp target={item.value} decimals={item.decimals || 0} suffix={item.suffix} prefix={item.prefix || ""} /></strong><span className="mt-2 text-sm font-extrabold text-pg-secondary-ink">{item.caption}</span><p className="mt-2 text-xs leading-6 text-pg-muted">{item.description}</p></article></Tilt></Reveal>;
        })}
      </div>
    </section>
  );
}

const leakItems = [
  [Filter, "Broad Match Bleed", "Default automated broad-match parameters can route capital into unrelated informational queries without strict negative keyword controls.", "Strict three-tier exact and phrase intent routing."],
  [EyeOff, "Ad Fatigue & Creative Decay", "Repeated static creative can lose attention, push up costs and slow acquisition velocity.", "Bi-weekly modular video and hook testing sprints."],
  [Link2, "Broken Attribution & iOS Blindspots", "Client-side-only tracking can miss conversion events because of browser privacy settings and incomplete event setup.", "First-party server-side tagging and Meta CAPI implementation."],
  [Globe, "Landing Page Disconnect", "Sending expensive high-intent traffic to generic pages can weaken message match and reduce conversion rates.", "Purpose-built landing pages and conversion-rate optimisation."],
  [Bot, "Smart Bidding Blackbox", "Automated bidding trained on low-quality leads can optimise toward cheap form fills instead of qualified opportunities.", "Value-based bidding informed by qualified and offline sales signals."],
  [BarChart3, "Vanity Metric Fixation", "Impressions and inexpensive clicks do not explain whether campaigns contribute to revenue.", "North-star reporting tied to qualified pipeline and closed-won outcomes."],
];

export function PPCBudgetLeakage({ eyebrow = "BUDGET LEAKAGE ANALYSIS", title = "Where Most Paid Campaigns Burn __Cash__ Without Results.", description = "Paid media needs more than a daily budget. Without intent controls, relevant creative and accurate measurement, spend can drift away from valuable outcomes." }) {
  return (
    <section className="w-full bg-pg-bg-soft py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-14 max-w-3xl"><div className="mb-3 inline-flex items-center gap-2 rounded-md bg-[#ffdad6] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#93000a]"><EyeOff size={15} />{eyebrow}</div><RichText as="h2" text={title} className="font-display text-3xl font-extrabold tracking-tight text-pg-primary sm:text-4xl" /><RichText as="p" text={description} className="mt-4 text-sm leading-7 text-pg-muted sm:text-base" /></Reveal>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {leakItems.map(([Icon, titleText, text, fix], index) => <Reveal key={titleText} delay={(index % 3) * 90} from={side(index, 3)}><Tilt className="h-full" radius={16} max={5}><article className="flex h-full flex-col justify-between rounded-2xl border border-pg-primary/[.06] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"><div><div className="mb-5 flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-pg-bg text-pg-primary"><Icon size={21} /></span><span className="rounded-full bg-[#ffdad6] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#93000a]">Budget leak #{index + 1}</span></div><h3 className="font-display text-lg font-extrabold text-pg-primary">{titleText}</h3><p className="mt-3 text-sm leading-7 text-pg-muted">{text}</p></div><div className="mt-6 flex items-start gap-2 rounded-xl bg-pg-bg p-3 text-xs font-semibold leading-6 text-pg-primary"><CheckCircle2 size={16} className="mt-1 shrink-0 text-pg-secondary-ink" /><span><b className="text-pg-secondary-ink">PIXELGenix approach:</b> {fix}</span></div></article></Tilt></Reveal>)}
        </div>
      </div>
    </section>
  );
}

const pillars = [
  [Search, "Google Search & Intent Ads", "Capture bottom-of-funnel buyers actively searching for your solutions through tightly grouped keyword intent, negative keyword controls and relevant search ads.", ["Single-intent ad group structure", "Negative keyword review", "Search impression share monitoring"]],
  [Video, "Meta Ads & Creative Studio", "Scale across Instagram and Facebook with short-form UGC concepts, Advantage+ campaigns and structured creative testing.", ["Three-second hook testing", "Advantage+ shopping and lead campaigns", "Creative iteration and fatigue checks"]],
  [Building2, "LinkedIn B2B ABM Engines", "Reach decision-makers with matched account lists, sponsored thought leadership and relevant native lead capture.", ["Role and company targeting", "CRM audience enrichment", "Document and case-study ads"]],
  [PlayCircle, "YouTube Video Performance", "Use skippable in-stream and Shorts video to explain high-consideration products and build informed demand.", ["Short-form action hooks", "Custom intent audiences", "Connected TV consideration campaigns"]],
  [Globe, "Programmatic Retargeting", "Reconnect with engaged visitors through consent-aware, sequential messages across suitable display and video inventory.", ["Dynamic product ads", "Sequential retargeting messages", "Frequency-cap controls"]],
  [Activity, "Server-Side CAPI & Tracking", "Improve measurement resilience with server-side tagging, Meta Conversions API and CRM conversion feedback.", ["First-party server-side containers", "Event match-quality monitoring", "Offline conversion imports"]],
];

export function PPCPillars({ eyebrow = "ARCHITECTED FOR ROAS", title = "The 6 Core Pillars of __PPC Dominance__.", description = "We don't just manage ad campaigns — we build paid acquisition systems around measurable commercial intent." }) {
  return (
    <section className="w-full bg-pg-bg py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="up" className="mx-auto mb-14 max-w-3xl text-center"><SectionHeading eyebrow={eyebrow} title={title} description={description} centered /></Reveal>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map(([Icon, name, text, points], index) => <Reveal key={name} delay={(index % 3) * 90} from={side(index, 3)}><Tilt className="h-full" radius={16} max={5}><article className="group flex h-full flex-col rounded-2xl bg-white p-7 shadow-[0_12px_35px_rgba(11,61,145,.06)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_50px_rgba(11,61,145,.12)]"><span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink transition duration-300 group-hover:bg-pg-primary group-hover:text-pg-secondary"><Icon size={23} /></span><span className="text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-muted">Pillar {String(index + 1).padStart(2, "0")}</span><h3 className="mt-2 font-display text-xl font-extrabold text-pg-primary">{name}</h3><p className="mt-3 text-sm leading-7 text-pg-muted">{text}</p><ul className="mt-auto space-y-2.5 pt-6">{points.map(point => <li key={point} className="flex items-start gap-2 text-xs font-semibold leading-5 text-pg-ink"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-pg-secondary-ink" />{point}</li>)}</ul></article></Tilt></Reveal>)}
        </div>
      </div>
    </section>
  );
}

const platforms = [
  [Search, "Google Ads Network", "Search & Performance Max", "High-intent discovery and competitor searches.", "Bottom-of-funnel visitors ready to enquire or buy.", "4.5x – 7.2x"],
  [Megaphone, "Meta (Instagram & Facebook)", "Visual & Reels", "Interest discovery, video hooks and dynamic retargeting.", "D2C purchases and high-volume lead acquisition.", "3.8x – 5.5x"],
  [Building2, "LinkedIn Ads", "B2B ABM", "Enterprise contracts and buying-committee reach.", "High-value deals where precision matters more than raw volume.", "3.2x – 6.0x LTV"],
  [PlayCircle, "YouTube Video Ads", "Storytelling", "Brand education and consideration building.", "Webinars, high-ticket services and complex products.", "3.4x – 4.8x"],
  [ShoppingBag, "Amazon Ads", "Retail Media", "Sponsored products, sponsored brands and retail discovery.", "Consumer goods and product-led retail growth.", "Target ACoS <14.5%"],
  [Globe, "Programmatic DSP & X", "Targeted Reach", "Contextual targeting, premium inventory and cross-device presence.", "Category visibility and coordinated retargeting.", "3.0x – 4.4x"],
];

export function PPCPlatformMatrix({ eyebrow = "OMNICHANNEL PORTFOLIO", title = "Multi-Platform __Execution Matrix__.", description = "Every ad platform has a distinct sweet spot. Channel selection and budget distribution should follow audience intent, economics and the measurement setup." }) {
  return (
    <section className="w-full bg-white py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12 max-w-3xl"><SectionHeading eyebrow={eyebrow} title={title} description={description} /></Reveal>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {platforms.map(([Icon, name, tag, focus, sweetSpot, range], index) => <Reveal key={name} delay={(index % 3) * 90} from={side(index, 3)}><Tilt className="h-full" radius={16} max={5}><article className="flex h-full flex-col rounded-2xl border border-pg-primary/[.07] bg-pg-bg-soft p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink"><Icon size={20} /></span><h3 className="font-display text-base font-extrabold text-pg-primary">{name}</h3></div><span className="shrink-0 rounded-md bg-pg-bg px-2 py-1 text-[9px] font-extrabold text-pg-secondary-ink">{tag}</span></div><div className="mt-5 space-y-3 text-xs leading-6 text-pg-muted"><p><b className="text-pg-primary">Core focus:</b> {focus}</p><p><b className="text-pg-primary">Sweet spot:</b> {sweetSpot}</p></div><div className="mt-auto flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[10px] shadow-sm"><span className="font-semibold text-pg-muted">{range.startsWith("Target") ? "Target metric" : "Illustrative range"}</span><b className="text-sm font-extrabold text-pg-secondary-ink">{range}</b></div></article></Tilt></Reveal>)}
        </div>
        <p className="mt-5 text-[10px] leading-5 text-pg-muted">Ranges are illustrative figures reproduced from the supplied page copy. Actual results depend on market, margin, tracking quality, offer and campaign maturity.</p>
      </div>
    </section>
  );
}

const stages = [
  ["01", "Day 1–7", "Tracking Forensics", "Review existing pixels, Google Ads conversion tracking and tag containers. Identify measurement gaps before increasing spend.", "Server-side tracking plan"],
  ["02", "Day 8–14", "Intent Mapping", "Review competitors, classify search queries and map customer personas to high-intent campaign groups.", "Negative keyword and intent map"],
  ["03", "Day 15–21", "Creative & CRO Sprint", "Prepare ad creative variations and focused landing pages with message match and clear conversion paths.", "Creative and landing page test plan"],
  ["04", "Day 22–45", "Bidding Calibration", "Deploy controlled spend, assess lead quality and isolate campaigns that meet agreed efficiency targets.", "Target CPA review"],
  ["05", "Day 46+", "Algorithmic Scale", "Scale proven campaigns gradually, refresh creative and expand remarketing based on reliable conversion signals.", "Continuous optimisation roadmap"],
];

export function PPCFramework({ eyebrow = "THE BLUEPRINT FOR SCALE", title = "Our 5-Stage __Performance Ad Framework__.", description = "Move campaigns from audit to structured scaling through an iterative operating rhythm. The schedule below is a planning framework, not a guaranteed results timeline." }) {
  return (
    <section className="w-full bg-pg-bg py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-14 max-w-3xl"><SectionHeading eyebrow={eyebrow} title={title} description={description} /></Reveal>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {stages.map(([number, when, name, text, output], index) => <Reveal key={number} delay={(index % 5) * 90} from={side(index, 5)}><Tilt className="h-full" radius={16} max={5}><article className="relative flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"><div className="mb-5 flex items-center justify-between"><span className="font-display text-3xl font-black text-pg-secondary-ink">{number}</span><span className="rounded-full bg-pg-bg px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-pg-primary">{when}</span></div><h3 className="font-display text-base font-extrabold text-pg-primary">{name}</h3><p className="mt-3 text-xs leading-6 text-pg-muted">{text}</p><div className="mt-auto flex items-start gap-2 border-t border-pg-primary/[.07] pt-4 mt-5 text-[10px] font-bold leading-5 text-pg-secondary-ink"><CheckCircle2 size={14} className="mt-0.5 shrink-0" />{output}</div></article></Tilt></Reveal>)}
        </div>
      </div>
    </section>
  );
}

const caseStudies = [
  { type: "D2C Apparel & Lifestyle", title: "Scaling monthly spend from ₹5L to ₹45L at a 4.6x blended ROAS.", description: "A paid acquisition programme combining modular short-form creative tests, Advantage+ shopping campaigns and server-side conversion measurement.", metrics: [["Spend scaled", "9x lift"], ["Blended ROAS", "4.62x"], ["Revenue added", "₹2.07Cr"]], channels: "Meta Advantage+, Google Performance Max and dynamic retargeting", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC4qNw6bJJVrC58vZBPmHZRlWuCuc9EsKcMIkfwjl6GbcQUfuSg6hhl9p9m7Z9cwNxJISyG0OLvpT7z7VI6UXu2hN61P8GKMum19P_niCnmpiOjLwX1lZWOY20YGN23DcExj85RfW8_8zko5qyGxUh4q8PuRnN0OZ7k7rs58M2F3aB4YNucbMbtkNFntLwfspnTuSTJaxTS9GvpVCIdhAKh0VKubS8855tpZ6A-tYA", alt: "Direct to consumer paid media campaign creative" },
  { type: "Enterprise B2B SaaS", title: "Reducing cost per demo by 52% and building a ₹1.8Cr qualified pipeline.", description: "A focused mix of high-intent search groups and LinkedIn account targeting, with conversion paths aligned to enterprise buying teams.", metrics: [["Cost per demo", "-52.4%"], ["SQL conversion", "31.8%"], ["Attributed pipeline", "₹1.84Cr"]], channels: "Google Search intent groups, LinkedIn ABM audiences and Salesforce offline sync", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDzFdQRvwtH9FEMuuunRt6LDtTdBDaMHKG9S-YE6Rl93q300LfFkgW-9AYJGdW1wAIFzyVToMjkcL_QGTbM0aEgc5GAShFSXr9rJEHDx68XUg-vmz85fGwjLrozPyEYHiyYdNXQXc9LUMl_QuKgW_QWyPP7z9Q4zaLkOv5WlCzi6PvltrceYe8dCjMFNusygoFWlzUJ-zxrprUPiJrijRtGZ1BjVPLk9t9tJXul5to", alt: "Enterprise software analytics dashboard" },
];

export function PPCCaseStudies({ eyebrow = "PROVEN TRACK RECORD", title = "Verified __Performance__ Case Studies.", description = "Explore the kind of outcomes a structured paid acquisition programme aims to measure — from spend efficiency to qualified pipeline." }) {
  return (
    <section className="w-full bg-pg-bg-soft py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12 max-w-3xl"><SectionHeading eyebrow={eyebrow} title={title} description={description} /></Reveal>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {caseStudies.map((study, index) => <Reveal key={study.type} delay={(index % 2) * 90} from={side(index, 2)}><Tilt className="h-full" radius={16} max={5}><article className="h-full overflow-hidden rounded-2xl bg-white shadow-[0_14px_40px_rgba(11,61,145,.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_55px_rgba(11,61,145,.15)]"><div className="relative h-56 overflow-hidden bg-pg-primary/5"><img src={study.image} alt={study.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" /><div className="absolute inset-0 flex items-end bg-gradient-to-t from-pg-primary/85 via-pg-primary/20 to-transparent p-6"><span className="rounded-full bg-pg-sky-soft px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-pg-primary">{study.type}</span></div></div><div className="p-6 sm:p-8"><h3 className="font-display text-xl font-extrabold leading-snug text-pg-primary sm:text-2xl">{study.title}</h3><p className="mt-4 text-sm leading-7 text-pg-muted">{study.description}</p><div className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-pg-bg p-3 sm:gap-3 sm:p-4">{study.metrics.map(([label, value]) => <div key={label}><span className="block text-[8px] font-extrabold uppercase tracking-wider text-pg-muted sm:text-[9px]">{label}</span><b className="mt-1 block break-words font-display text-base font-extrabold text-pg-primary sm:text-xl">{value}</b></div>)}</div><div className="mt-5 flex items-start gap-2 text-[10px] font-semibold leading-5 text-pg-ink"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-pg-secondary-ink" />Platform mix: {study.channels}</div></div></article></Tilt></Reveal>)}
        </div>
        <p className="mt-5 text-[10px] leading-5 text-pg-muted">Case-study metrics and customer outcomes above are reproduced from the provided design and have not been independently verified. Replace them with approved client evidence before publication.</p>
      </div>
    </section>
  );
}

const faqs = [
  ["What minimum ad budget do we need to start seeing measurable results?", "The source design recommends a minimum monthly media spend of ₹1,50,000 ($2,000 USD). The right budget depends on your market, conversion volume, margins and sales cycle, so confirm the working range during the account review."],
  ["How fast do paid campaigns generate qualified leads or e-commerce sales?", "Paid campaigns can begin generating traffic soon after launch, but reliable optimisation takes time. The first weeks are normally used for tracking checks, search-term reviews, creative testing and lead-quality feedback before scaling decisions are made."],
  ["Do you design the ad creatives, video copy, and landing pages in-house?", "The supplied service outline includes ad copy, motion and video creative, and conversion-focused landing pages as part of the delivery model. Confirm the exact scope and production volume in the proposal."],
  ["How do you protect our ad budget against click fraud and bot traffic?", "Controls can include platform invalid-traffic checks, exclusion lists, consent-aware analytics and form validation such as honeypot fields. No system can promise that all invalid traffic will be eliminated."],
  ["What makes PIXELGenix different from standard marketing agencies?", "The page positions PIXELGenix as an IT solutions and technical performance firm, with emphasis on measurement, custom web experiences and reporting that connects campaign activity with qualified opportunities."],
];

export function PPCFAQ({ eyebrow = "TRANSPARENCY FIRST", title = "Frequently Asked Questions.", description = "Answers about paid acquisition methodology, budget planning, measurement and onboarding." }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section className="w-full bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal from="up" className="mb-12 text-center"><SectionHeading eyebrow={eyebrow} title={title} description={description} centered /></Reveal>
        <div className="space-y-3">{faqs.map(([question, answer], index) => { const open = openIndex === index; const id = `ppc-faq-${index}`; return <Reveal key={question} delay={index * 60} from={index % 2 ? "right" : "left"}><Tilt className="h-full" radius={12} max={2}><article className="overflow-hidden rounded-xl border border-pg-primary/[.07] bg-pg-bg-soft shadow-sm transition hover:shadow-md"><h3><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpenIndex(open ? -1 : index)} className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left font-display text-sm font-extrabold leading-6 text-pg-primary sm:px-6 sm:text-base"><span>{question}</span><ChevronDown size={19} className={`shrink-0 text-pg-secondary-ink transition-transform duration-300 ${open ? "rotate-180" : ""}`} /></button></h3><div id={id} hidden={!open} className="border-t border-pg-primary/[.07] px-5 pb-5 pt-4 text-sm leading-7 text-pg-muted sm:px-6">{answer}</div></article></Tilt></Reveal>; })}</div>
      </div>
    </section>
  );
}

const inr = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

// The slider runs from Rs 1 to Rs 1 lakh; below Rs 10,000 it moves in steps of Rs 500, above that in steps of Rs 5,000.
const snapSpend = value => (value < 10000 ? Math.max(1, Math.round(value / 500) * 500) : Math.min(100000, Math.round(value / 5000) * 5000));

export function PPCROASCalculator({ eyebrow = "PROJECTION TOOL", title = "Estimate Your Projected __Ad Revenue__.", description = "Adjust your monthly spend and target return to explore a simple gross revenue projection. This is a planning estimate, not a forecast or guarantee." }) {
  const [spend, setSpend] = useState(50000);
  const [roas, setRoas] = useState(4.2);
  const revenue = spend * roas;
  const netLift = revenue - spend;
  return (
    <section id="roas-calculator" className="w-full bg-pg-bg py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <Reveal from="zoom"><div className="rounded-3xl bg-white p-6 shadow-[0_20px_65px_rgba(11,61,145,.1)] sm:p-9 lg:p-10"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink">{eyebrow}</span><RichText as="h2" text={title} className="mt-2 font-display text-2xl font-extrabold text-pg-primary sm:text-3xl" /><RichText as="p" text={description} className="mt-3 max-w-xl text-sm leading-6 text-pg-muted" /></div><span className="inline-flex items-center gap-1.5 self-start rounded-lg bg-pg-bg px-3 py-2 text-[10px] font-extrabold text-pg-primary"><Calculator size={15} /> LIVE MODEL</span></div><div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2"><div className="space-y-7"><div><div className="mb-3 flex items-center justify-between gap-3 text-xs font-bold text-pg-primary"><label htmlFor="ppc-spend-range">Monthly ad spend (INR)</label><output className="text-sm font-extrabold text-pg-secondary-ink">{inr(spend)}</output></div><input id="ppc-spend-range" className="h-2 w-full cursor-pointer accent-pg-secondary" type="range" min="1" max="100000" step="1" value={spend} onChange={event => setSpend(snapSpend(Number(event.target.value)))} /><div className="mt-2 flex justify-between text-[9px] text-pg-muted"><span>₹1</span><span>₹50,000</span><span>₹1 lakh</span></div></div><div><div className="mb-3 flex items-center justify-between gap-3 text-xs font-bold text-pg-primary"><label htmlFor="ppc-roas-range">Estimated target ROAS</label><output className="text-sm font-extrabold text-pg-secondary-ink">{roas.toFixed(1)}x</output></div><input id="ppc-roas-range" className="h-2 w-full cursor-pointer accent-pg-secondary" type="range" min="2.5" max="7" step="0.1" value={roas} onChange={event => setRoas(Number(event.target.value))} /><div className="mt-2 flex justify-between text-[9px] text-pg-muted"><span>2.5x conservative</span><span>4.5x target</span><span>7.0x optimised</span></div></div><p className="rounded-xl bg-pg-bg p-4 text-[11px] leading-6 text-pg-muted">ROAS is gross revenue divided by ad spend. This estimate does not deduct product costs, agency fees, taxes, fulfilment, refunds or operating expenses.</p></div><div className="rounded-2xl bg-gradient-to-br from-pg-bg to-pg-bg p-6 sm:p-7"><span className="text-[10px] font-extrabold uppercase tracking-[.14em] text-pg-muted">Projected monthly gross revenue</span><div className="mt-2 break-words font-display text-3xl font-black text-pg-primary sm:text-4xl">{inr(revenue)}</div><div className="mt-5 border-t border-pg-primary/10 pt-4"><span className="text-xs font-semibold text-pg-muted">Revenue above ad spend (before other costs)</span><strong className="mt-1 block font-display text-2xl font-extrabold text-pg-secondary-ink">{inr(netLift)}</strong></div><div className="mt-6"><AuditButton className="w-full">Get a custom media plan</AuditButton></div></div></div></div></Reveal>
      </div>
    </section>
  );
}

export function PPCFinalCTA({
  eyebrow = "CONFIDENTIAL 48-HOUR AD ACCOUNT AUDIT",
  title = "Ready to Scale Your Revenue with __High-ROI Paid Ads__?",
  description = "Request a review of your Google, Meta or LinkedIn campaigns. We will look for __budget leakage__, conversion measurement gaps and opportunities for a more focused 90-day plan.",
  primaryLabel = "Claim Your Free PPC Audit",
}) {
  const { open } = usePopup();
  return (
    <section id="audit-request" className="relative isolate w-full overflow-hidden bg-pg-primary py-20 text-white lg:py-24">
      <div aria-hidden className="ppc-glow pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-pg-secondary/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-pg-secondary/30 blur-3xl" />
      <div className={`${CONTAINER} relative z-10`}><Reveal from="zoom" className="mx-auto flex max-w-4xl flex-col items-center text-center"><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-sky"><span className="ppc-ticker-dot h-2 w-2 rounded-full bg-pg-sky-soft" />{eyebrow}</span><RichText as="h2" text={title} className="mt-6 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl" /><RichText as="p" text={description} className="mt-5 max-w-2xl text-sm leading-8 text-white/75 sm:text-base" /><button type="button" onClick={() => open(PPC_POPUP_ID)} className="group mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-pg-accent hover:bg-pg-accent-dark px-7 py-4 text-sm font-extrabold text-white shadow-pg-accent transition duration-300 hover:-translate-y-1 hover:shadow-xl">{primaryLabel}<ArrowUpRight size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></button><div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-semibold text-white/70"><span className="inline-flex items-center gap-1.5"><Lock size={14} className="text-pg-sky" />No obligation</span><span>100% confidential</span><span>Custom audit scope</span></div></Reveal></div>
    </section>
  );
}