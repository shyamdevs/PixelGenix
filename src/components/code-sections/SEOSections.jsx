"use client";

import {
  Activity,
  ArrowRight,
  EyeOff,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Bug,
  CalendarDays,
  Code2,
  FileText,
  Gauge,
  Link2,
  MapPin,
  Search,
  ShieldCheck,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { safeHref } from "./safeHref";
import Tilt from "../motion/Tilt";
import StackCarousel from "../public/StackCarousel";
import ProjectModal from "../public/ProjectModal";
import { usePopup } from "../design/popups/PopupContext";
import RichText from "./service-pages/RichText";

const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const eyebrowClass = "text-[11px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink";
const headingClass = "font-display font-extrabold tracking-[-.035em] text-pg-primary";
const mutedClass = "text-pg-muted";
const SEO_POPUP_ID = "pixelgenix-shared-audit-form";

function SectionHeading({ eyebrow, title, text, center = true }) {
  return (
    <div className={`${center ? "mx-auto items-center text-center" : "items-start text-left"} mb-12 flex max-w-3xl flex-col`}>
      {eyebrow ? <span className={eyebrowClass}>{eyebrow}</span> : null}
      <RichText as="h2" text={title} className={`${headingClass} mt-3 text-3xl leading-tight sm:text-4xl`} />
      {text ? <RichText as="p" text={text} className={`${mutedClass} mt-4 max-w-3xl text-sm leading-7 sm:text-base`} /> : null}
    </div>
  );
}

function PrimaryLink({ href, children, outline = false, className = "", onClick }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold transition duration-300 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none ${
    outline
      ? "border border-pg-primary bg-white text-pg-primary hover:bg-pg-navy hover:text-white"
      : "bg-pg-accent hover:bg-pg-accent-dark text-white shadow-pg-accent"
  } ${className}`;
  const content = <>{children}<ArrowUpRight size={17} /></>;
  return onClick
    ? <button type="button" onClick={onClick} className={classes}>{content}</button>
    : <a href={safeHref(href)} className={classes}>{content}</a>;
}

export function SEOHero({
  eyebrow = "SEARCH ENGINE OPTIMIZATION",
  title = "Turn Search Visibility Into",
  highlight = "Business Growth.",
  description = "We help enterprises, mid-market leaders, and high-growth brands scale organic search rankings, attract purchase-ready commercial visitors, and turn algorithmic visibility into __repeatable, compounding revenue__.",
  primaryLabel = "Get Your Free SEO Audit",
  primaryHref = "#audit-request",
  secondaryLabel = "Explore Our SEO Strategy",
  secondaryHref = "#services-pillars",
}) {
  const { open } = usePopup();
  return (
    <section className="relative isolate w-full overflow-hidden border-b border-pg-border bg-gradient-to-b from-pg-bg-soft via-white to-pg-bg-soft py-16 lg:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(#31b4e8_1px,transparent_1px)] [background-size:28px_28px]" />
      <div aria-hidden className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-pg-secondary/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-10 right-10 h-96 w-96 rounded-full bg-pg-navy/5 blur-3xl" />
      <div className={`${wrap} relative z-10`}>
        <div className="grid grid-cols-1 items-center gap-12 @3xl:grid-cols-12 @3xl:gap-8">
          <div className="flex flex-col gap-6 @3xl:col-span-7">
            <div className="inline-flex self-start items-center gap-2.5 rounded-full bg-pg-navy px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.14em] text-white shadow-sm sm:text-xs">
              <span className="h-2 w-2 animate-ping rounded-full bg-pg-accent" />
              <span className="text-pg-accent-ink">•</span>
              <span>{eyebrow}</span>
            </div>
            <h1 className={`${headingClass} text-4xl leading-[1.1] sm:text-5xl lg:text-6xl`}>
              {title}{" "}
              <span className="bg-gradient-to-r from-pg-secondary via-pg-secondary to-pg-primary bg-clip-text text-transparent">{highlight}</span>
            </h1>
            <RichText as="p" text={description} className="max-w-2xl text-base leading-8 text-pg-muted sm:text-lg" />
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <PrimaryLink onClick={() => open(SEO_POPUP_ID)}>{primaryLabel}</PrimaryLink>
              <PrimaryLink href={secondaryHref} outline>{secondaryLabel}</PrimaryLink>
            </div>
            <div className="grid grid-cols-1 gap-4 border-t border-pg-border/80 pt-6 @2xl:grid-cols-3">
              {[
                [Code2, "Enterprise Search Architecture", "bg-sky-100 text-pg-secondary"],
                [ShieldCheck, "100% White-Hat Compliant", "bg-emerald-100 text-emerald-600"],
                [Activity, "Data-Driven Attribution", "bg-cyan-100 text-pg-secondary-ink"],
              ].map(([Icon, label, style]) => (
                <div key={label} className="flex items-center gap-2.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${style}`}><Icon size={19} /></span>
                  <span className="text-xs font-extrabold text-pg-primary">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative @3xl:col-span-5">
            <div aria-hidden className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-pg-secondary/30 to-pg-secondary/20 blur-xl" />
            <div className="seo-float-card relative flex flex-col gap-5 rounded-2xl border border-pg-border/90 bg-white p-4 shadow-2xl sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-pg-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-pg-secondary" />
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-pg-primary">Live Telemetry Engine</h3>
                    <p className="mt-0.5 text-[10px] text-pg-muted">Algorithm v4.2 • Continuous Index Check</p>
                  </div>
                </div>
                <span className="rounded bg-pg-bg px-2.5 py-1 text-[10px] font-bold text-pg-muted">Google (US &amp; Global)</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  ["Health Score", "94.8%", "+4.2%"],
                  ["Top 10 Terms", "1,420", "+318"],
                  ["Rank Velocity", "Top Tier", "High Intent"],
                ].map(([label, value, change], index) => (
                  <div key={label} className="rounded-xl border border-pg-border bg-pg-bg-soft p-2.5 sm:p-3">
                    <span className="text-[9px] font-bold uppercase leading-tight text-pg-muted">{label}</span>
                    <div className={`mt-1 text-base font-extrabold sm:text-lg ${index === 2 ? "text-pg-secondary-ink" : "text-pg-primary"}`}>{value}</div>
                    <span className={`mt-1 block text-[9px] font-bold ${index === 2 ? "text-pg-muted" : "text-emerald-600"}`}>{change}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-pg-border bg-gradient-to-b from-pg-bg-soft to-white p-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-extrabold text-pg-primary"><TrendingUp size={15} className="text-pg-secondary-ink" />Organic Traffic Trajectory</span>
                  <span className="font-extrabold text-pg-secondary-ink">+285% YTD</span>
                </div>
                <div className="h-28 w-full">
                  <svg className="h-full w-full overflow-visible" viewBox="0 0 340 100" preserveAspectRatio="none" role="img" aria-label="Illustrative organic traffic growth chart">
                    <defs><linearGradient id="seoHeroGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3ba7f2" stopOpacity=".35" /><stop offset="100%" stopColor="#3ba7f2" stopOpacity="0" /></linearGradient></defs>
                    {[20, 50, 80].map(y => <line key={y} x1="0" x2="340" y1={y} y2={y} stroke="#dceaf5" strokeDasharray="3 3" />)}
                    <path d="M0 85 Q40 82 70 68 T150 54 T220 32 T290 16 T340 6 L340 100 L0 100Z" fill="url(#seoHeroGradient)" />
                    <path d="M0 85 Q40 82 70 68 T150 54 T220 32 T290 16 T340 6" fill="none" stroke="#3ba7f2" strokeWidth="3" strokeLinecap="round" />
                    {[[70,68],[150,54],[220,32],[290,16]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="3.5" fill="#0b3d91" />)}
                    <circle cx="340" cy="6" r="5" fill="#3ba7f2" stroke="white" strokeWidth="2" />
                  </svg>
                </div>
                <div className="flex justify-between pt-2 text-[9px] font-bold text-pg-muted"><span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span className="text-pg-secondary-ink">JUN</span></div>
              </div>
              <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
                <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-2.5"><BadgeCheck size={18} className="shrink-0 text-emerald-600" /><div className="text-[10px] leading-tight"><b className="block text-pg-primary">Rank #1 Achieved</b><span className="text-emerald-700">Enterprise Cloud Platform</span></div></div>
                <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-sky-50 p-2.5"><Gauge size={18} className="shrink-0 text-pg-secondary" /><div className="text-[10px] leading-tight"><b className="block text-pg-primary">Core Web Vitals</b><span className="text-sky-700">99 / 100 (Pass Status)</span></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CountUpValue({ value, duration = 1800 }) {
  const match = String(value).match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);

  const prefix = match?.[1] ?? "";
  const target = match ? Number(match[2]) : null;
  const suffix = match?.[3] ?? "";
  const decimals = match?.[2]?.split(".")[1]?.length ?? 0;

  const [count, setCount] = useState(0);
  const elementRef = useRef(null);

  useEffect(() => {
    if (target === null) return;

    const element = elementRef.current;
    if (!element) return;

    // Respect the user's reduced-motion preference.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(target);
      return;
    }

    let frameId = null;
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;

        started = true;
        const startTime = performance.now();

        const animate = (currentTime) => {
          const progress = Math.min((currentTime - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);

          setCount(target * eased);

          if (progress < 1) {
            frameId = requestAnimationFrame(animate);
          } else {
            setCount(target);
          }
        };

        frameId = requestAnimationFrame(animate);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [target, duration]);

  // Non-numeric values such as "Top Tier" remain unchanged.
  if (target === null) return value;

  return (
    <span ref={elementRef} className="tabular-nums" aria-label={String(value)}>
      {prefix}
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function SEOImpact() {
  const metrics = [
    ["Traffic Multiplier", "3.2x+", "Average organic traffic acceleration achieved within 6 months.", TrendingUp, "text-pg-secondary-ink"],
    ["Keyword Visibility", "85%+", "Target enterprise keywords ranking on Google Page 1.", Search, "text-pg-secondary"],
    ["Search Share", "Top Tier", "Domination for commercial and high-intent buyer queries.", Target, "text-pg-accent-ink"],
    ["Pipeline ROI", "4.1x", "Higher inbound lead-to-opportunity close rate vs paid ads.", Activity, "text-emerald-600"],
  ];

  return (
    <section className="w-full border-b border-pg-border bg-white py-12">
      <div className={`${wrap} grid grid-cols-1 gap-4 sm:grid-cols-4 @3xl:grid-cols-4`}>
        {metrics.map(([label, value, text, Icon, iconColor]) => (
          <article
            key={label}
            className="flex flex-col justify-between rounded-2xl border border-pg-border/80 bg-pg-bg-soft p-6 transition duration-300 hover:-translate-y-1 hover:border-pg-secondary/50 hover:shadow-lg"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-pg-muted">
                {label}
              </span>
              <Icon size={20} className={iconColor} />
            </div>

            <div className="font-display text-3xl font-extrabold tracking-tight text-pg-primary sm:text-4xl">
              <CountUpValue value={value} duration={1800} />
            </div>

            <p className="mt-2 text-xs font-semibold leading-6 text-pg-muted">
              {text}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

const challenges = [
  [EyeOff, "Visibility Gap", "Low Google Visibility", "Your brand stays invisible on Page 2 or 3 while aggressive competitors siphon off your most lucrative commercial search queries.", "Losing qualified buyers daily", "text-red-600", "bg-red-50"],
  [Search, "Intent Mismatch", "Poor Keyword Rankings", "Ranking only for obscure, low-intent vanity terms that produce zero commercial discovery, demo inquiries, or pipeline.", "Wasted organic impressions", "text-amber-600", "bg-amber-50"],
  [Timer, "UX & CWV Failure", "Slow Website Performance", "Heavy code, unoptimized assets, and failing Core Web Vitals trigger algorithmic search demotions and immediate user bounce.", "53% bounce rate on mobile", "text-orange-600", "bg-orange-50"],
  [Users, "Traffic Irrelevance", "Low-Quality Website Traffic", "Inflated visitor graphs driven by broad informational queries that never convert into paying enterprise customers.", "Zero sales pipeline contribution", "text-purple-600", "bg-purple-50"],
  [TrendingDown, "CRO Deficit", "Weak Conversion Rates", "Landing pages with unaligned value messaging, confusing navigation paths, and zero psychological purchase cues.", "Sub-1% demo form completion", "text-rose-600", "bg-rose-50"],
  [Bug, "Indexation Faults", "Technical SEO Problems", "Crawl budget depletion, orphan architectures, canonical loops, and missing structured schema trapping your indexing potential.", "Crawlers ignoring key revenue pages", "text-pg-secondary", "bg-blue-50"],
];

export function SEOChallenges({
  eyebrow = "DIAGNOSTIC ASSESSMENT",
  title = "Your Website Deserves More Than Just __Traffic__.",
  description = "Most corporate websites quietly bleed high-value revenue due to invisible technical bottlenecks, incorrect searcher intent targeting, and weak content architecture.",
}) {
  return (
    <section className="w-full border-b border-pg-border/70 bg-pg-bg-soft py-16 lg:py-24">
      <div className={wrap}>
        <SectionHeading eyebrow={eyebrow} title={title} text={description} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 @3xl:grid-cols-3">
          {challenges.map(([Icon, tag, titleText, descriptionText, outcome, color, bg]) => (
            <article key={titleText} className="group flex flex-col justify-between rounded-2xl border border-pg-border/90 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div>
                <div className="mb-4 flex items-center justify-between gap-3"><span className={`grid h-12 w-12 place-items-center rounded-xl ${bg} ${color} transition-transform group-hover:scale-105`}><Icon size={25} /></span><span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${bg} ${color}`}>{tag}</span></div>
                <h3 className="font-display text-lg font-extrabold text-pg-primary">{titleText}</h3>
                <p className="mt-2 text-sm leading-7 text-pg-muted">{descriptionText}</p>
              </div>
              <div className={`mt-5 flex items-center gap-2 border-t border-pg-border pt-4 text-xs font-bold ${color}`}><Zap size={15} />{outcome}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const services = [
  [Code2, "Core Architecture", "Technical SEO", "Full-scope technical remediation including headless SSR hydration, server-response TTFB minimization, canonical mapping, XML taxonomy, and custom JSON-LD rich snippet schema.", "Explore Technical SEO"],
  [FileText, "Semantic Siloing", "On-Page SEO", "Granular entity alignment, internal PageRank distribution algorithms, dynamic search-intent heading hierarchies (H1-H4), metadata CTR optimization, and NLP body optimization.", "Explore On-Page Strategy"],
  [Link2, "Authority Signals", "Off-Page SEO & Digital PR", "Bespoke editorial link earning on top-tier industry publications, unlinked brand mention conversions, data-driven research PR campaigns, and proactive algorithmic penalty shields.", "Explore Authority Building"],
  [Search, "Commercial Intent", "Keyword Research & Intent", "Bottom-of-funnel (BOFU) transactional clustering, semantic search gap identification, competitor audience telemetry, and buyer-stage query mapping that drives pipeline.", "Explore Keyword Mapping"],
  [MapPin, "Geo-Targeting", "Local SEO & Maps", "Google Business Profile dominance, localized 3-pack visibility, NAP consistency synchronization, multi-location landing page clusters, and hyper-targeted geo-reputation management.", "Explore Local SEO"],
  [BookOpen, "Content Engines", "SEO Content Strategy", "Pillar-and-cluster editorial roadmaps written by seasoned domain experts, designed to capture search intent, satisfy helpful content guidelines, and resist AI search disruptions.", "Explore Content Strategy"],
];

export function SEOServices({
  eyebrow = "END-TO-END SEARCH EXCELLENCE",
  title = "Comprehensive Enterprise SEO __Capabilities__",
  description = "Engineered far beyond superficial keywords. We combine code-level technical integrity, semantic knowledge graphs, and premium digital PR to build permanent market moats.",
}) {
  return (
    <section id="services-pillars" className="w-full border-b border-pg-border bg-white py-16 lg:py-24">
      <div className={wrap}>
        <SectionHeading eyebrow={eyebrow} title={title} text={description} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 @3xl:grid-cols-3">
          {services.map(([Icon, tag, titleText, text, linkText]) => (
            <Tilt key={titleText} className="h-full" radius={16}><article className="group flex h-full flex-col justify-between rounded-2xl border border-pg-border/80 bg-pg-bg-soft p-7 transition duration-300 hover:-translate-y-1 hover:border-pg-secondary/60 hover:shadow-xl">
              <div>
                <div className="mb-5 flex items-center justify-between gap-3"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-pg-primary shadow-sm transition-colors group-hover:bg-pg-secondary"><Icon size={25} /></span><span className="rounded bg-white px-2.5 py-1 text-[10px] font-extrabold text-pg-primary ring-1 ring-slate-200">{tag}</span></div>
                <h3 className="font-display text-xl font-extrabold text-pg-primary transition-colors group-hover:text-pg-secondary-ink">{titleText}</h3>
                <p className="mt-3 text-sm leading-7 text-pg-muted">{text}</p>
              </div>
              {/* <a href="#audit-request" className="mt-6 inline-flex items-center gap-2 border-t border-pg-border/70 pt-4 text-xs font-extrabold text-pg-primary transition-colors hover:text-pg-secondary-ink">{linkText}<ArrowRight size={15} /></a> */}
            </article></Tilt>
          ))}
        </div>
      </div>
    </section>
  );
}

const process = [
  ["01", "Weeks 1 - 2", "Discover & Audit", "Full-spectrum technical crawl across 120+ ranking factors, backlink toxicology review, and competitor footprint analysis.", "Technical Diagnostic & Master Priority Matrix", "#0b3d91"],
  ["02", "Weeks 3 - 4", "Research & Strategy", "Constructing semantic entity clusters, mapping buyer search stages, and designing high-impact quick-win keyword roadmaps.", "Keyword Architecture & Content Gap Blueprint", "#3ba7f2"],
  ["03", "Month 2", "Technical Fixes", "Code-level optimization, site speed remediation, structured JSON-LD schema injection, and indexation hygiene cleanup.", "Core Web Vitals Pass & Clean Index Log", "#3ba7f2"],
  ["04", "Months 3 - 5", "Authority Ramp", "Deploying expert-led pillar content clusters paired with proactive digital PR campaigns to capture authoritative backlinks.", "Live Content Silos & High-DA Backlink Placements", "#ff692a"],
  ["05", "Ongoing", "Monitor & Improve", "Weekly telemetry rank checks, SERP volatility protection, algorithm defense adjustments, and ongoing landing page CRO.", "Interactive Executive Dashboard & Monthly ROI", "#059669"],
];

export function SEOProcess({
  eyebrow = "STRUCTURED EXECUTION",
  title = "A Smarter Strategy. __Sustainable Search Growth.__",
  description = "Our 5-stage roadmap transitions your website from baseline indexing to category leadership through disciplined sprints.",
}) {
  return (
    <section className="w-full border-b border-pg-border/80 bg-pg-bg-soft py-16 lg:py-24">
      <div className={wrap}>
        <div className="mb-12 flex flex-col gap-6 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div className="max-w-2xl"><span className={eyebrowClass}>{eyebrow}</span><RichText as="h2" text={title} className={`${headingClass} mt-3 text-3xl leading-tight sm:text-4xl`} /><RichText as="p" text={description} className="mt-3 text-sm leading-7 text-pg-muted sm:text-base" /></div>
          <span className="inline-flex items-center gap-2 self-start rounded-lg border border-pg-border bg-white px-3 py-2 text-xs font-extrabold text-pg-primary"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />Iterative Continuous Sprints</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 @5xl:grid-cols-5">
          {process.map(([number, time, titleText, text, deliverable, color]) => (
            <article key={number} className="group relative flex flex-col justify-between rounded-2xl border border-pg-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-pg-secondary">
              <div><div className="mb-4 flex items-center justify-between gap-2"><span className="rounded-md px-2.5 py-1 text-xs font-extrabold text-white" style={{ background: color }}>{number}</span><span className="text-[10px] font-bold text-pg-muted">{time}</span></div><h3 className="font-display text-base font-extrabold text-pg-primary">{titleText}</h3><p className="mt-2 text-xs leading-6 text-pg-muted">{text}</p></div>
              <div className="mt-5 border-t border-pg-border pt-4 text-[11px] font-semibold text-pg-primary"><span className="mb-1 block font-extrabold text-pg-secondary-ink">Key Deliverable:</span>{deliverable}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SEOAnalytics({
  eyebrow = "ILLUSTRATIVE ANALYTICS INTERFACE",
  title = "Real-Time Intelligence & __Telemetry__",
  description = "Every client gains unmetered transparency into ranking positions, crawling activity, search impression curves, and pipeline revenue attribution.",
}) {
  const bars = [["Positions 1 - 3 (Top Shelf)", "612 terms (32%)", "32%", "#3ba7f2"], ["Positions 4 - 10 (Page 1)", "1,240 terms (46%)", "46%", "#3ba7f2"], ["Positions 11 - 20 (Page 2 Strike)", "850 terms (15%)", "15%", "#94a3b8"], ["Positions 21 - 50", "1,578 terms (7%)", "7%", "#cbd5e1"]];
  return (
    <section className="w-full border-b border-pg-border bg-white py-16 lg:py-24">
      <div className={wrap}>
        <SectionHeading eyebrow={eyebrow} title={title} text={description} />
        <div className="rounded-2xl border border-pg-border/90 bg-pg-bg-soft p-4 shadow-2xl sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-pg-border pb-6 @3xl:flex-row @3xl:items-center">
            <div className="flex flex-wrap items-center gap-3"><span className="inline-flex items-center gap-2 rounded-lg border border-pg-border bg-white px-3 py-2 text-xs font-extrabold text-pg-primary shadow-sm"><span className="h-2 w-2 rounded-full bg-emerald-500" />domain: client-enterprise.com</span><span className="inline-flex items-center gap-2 rounded-lg border border-pg-border bg-white px-3 py-2 text-xs font-semibold text-pg-muted shadow-sm"><CalendarDays size={14} className="text-pg-secondary-ink" />Last 180 Days (Jan 1 - Jun 30)</span></div>
            <div className="flex items-center gap-2"><span className="inline-flex items-center gap-2 rounded-lg border border-pg-border bg-white px-3 py-2 text-xs font-semibold text-pg-primary"><ArrowUpRight size={14} />Export Report</span><span className="inline-flex items-center gap-2 rounded-lg bg-pg-navy px-3 py-2 text-xs font-extrabold text-white"><Zap size={13} className="text-pg-secondary" />Live Sync</span></div>
          </div>
          <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-pg-border bg-white p-5 shadow-sm @3xl:col-span-7">
              <div><div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="font-display text-sm font-extrabold text-pg-primary">Organic Search Trajectory</h3><p className="mt-1 text-xs text-pg-muted">Indexed Sessions vs Previous Period</p></div><span className="rounded bg-emerald-50 px-2 py-1 text-xs font-extrabold text-emerald-600">+312% Growth</span></div>
                <div className="h-48 w-full"><svg className="h-full w-full" viewBox="0 0 450 160" preserveAspectRatio="none" role="img" aria-label="Illustrative organic search trajectory chart"><defs><linearGradient id="seoDashboardGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3ba7f2" stopOpacity=".4" /><stop offset="100%" stopColor="#3ba7f2" stopOpacity="0" /></linearGradient></defs>{[30,70,110,150].map(y => <line key={y} x1="0" x2="450" y1={y} y2={y} stroke="#f1f5f9" />)}<path d="M0 140 Q90 135 180 130 T360 118 T450 110" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" /><path d="M0 135 Q80 120 150 95 T300 55 T450 18 L450 160 L0 160Z" fill="url(#seoDashboardGradient)" /><path d="M0 135 Q80 120 150 95 T300 55 T450 18" fill="none" stroke="#3ba7f2" strokeWidth="3" strokeLinecap="round" />{[[150,95],[300,55],[450,18]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="4" fill={cx === 450 ? "#3ba7f2" : "#0b3d91"} />)}</svg></div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-pg-border pt-4 text-xs text-pg-muted"><div className="flex flex-wrap items-center gap-4"><span className="inline-flex items-center gap-2"><i className="h-1 w-3 rounded bg-pg-secondary" />Current Campaign</span><span className="inline-flex items-center gap-2"><i className="h-1 w-3 rounded bg-slate-300" />Previous Baseline</span></div><b className="text-pg-primary">Total Clicks: 248,650</b></div>
            </div>
            <div className="flex flex-col gap-4 @3xl:col-span-5">
              <div className="rounded-xl border border-pg-border bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-2"><h3 className="font-display text-sm font-extrabold text-pg-primary">Keyword Distribution</h3><span className="text-xs font-extrabold text-pg-secondary-ink">4,280 Tracked</span></div><div className="space-y-3">{bars.map(([label, count, width, color]) => <div key={label}><div className="mb-1 flex justify-between gap-2 text-[10px] font-bold text-pg-primary"><span>{label}</span><span className="shrink-0">{count}</span></div><div className="h-2.5 w-full overflow-hidden rounded-full bg-pg-bg"><div className="h-full rounded-full" style={{ width, background: color }} /></div></div>)}</div></div>
              <div className="grid grid-cols-2 gap-4"><div className="rounded-xl border border-pg-border bg-white p-4 shadow-sm"><span className="text-[10px] font-extrabold uppercase text-pg-muted">Impressions</span><div className="mt-1 font-display text-2xl font-extrabold text-pg-primary">1.2M+</div><span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600"><TrendingUp size={12} />+48% MoM</span></div><div className="rounded-xl border border-pg-border bg-white p-4 shadow-sm"><span className="text-[10px] font-extrabold uppercase text-pg-muted">Average CTR</span><div className="mt-1 font-display text-2xl font-extrabold text-pg-primary">4.8%</div><span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600"><TrendingUp size={12} />+1.2%</span></div></div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-pg-border pt-6 sm:grid-cols-2 @3xl:grid-cols-3">
            {[[BadgeCheck, "Technical Health Score: 98/100", "Zero duplicate canonicals or orphan paths"], [Activity, "Crawled Pages: 14,280", "100% crawl budget efficiency"], [ShieldCheck, "Algorithm Protection Status", "Google Core updates fully resilient"]].map(([Icon, titleText, text]) => <div key={titleText} className="flex items-center gap-3"><Icon size={23} className="shrink-0 text-pg-secondary-ink" /><div className="text-xs"><b className="block text-pg-primary">{titleText}</b><span className="mt-1 block text-pg-muted">{text}</span></div></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

const advantages = [
  [BarChart3, "Data-Driven SEO Strategies", "Decisions backed by log file analysis, actual search intent metrics, and statistical significance testing."],
  [Activity, "Transparent Telemetry Access", "Live dashboard access with zero vanity shielding. You see rankings, crawl logs, and conversions in real-time."],
  [Code2, "Deep Technical Engineering", "Our in-house developers resolve complex JavaScript rendering, canonical sprawl, and server bottlenecks directly."],
  [Target, "Customized Optimization Plans", "No templated packages. Every campaign is engineered specifically around your vertical, competitors, and unit economics."],
  [ShieldCheck, "Sustainable Zero-Penalty Growth", "100% compliant white-hat link acquisition and entity modeling that survives every Google Core Algorithm update."],
  [TrendingUp, "Pipeline & Revenue-Focused", "We measure success in qualified SQLs, demo bookings, and closed ARR—not just arbitrary traffic numbers."],
];

export function SEOAdvantages({
  eyebrow = "THE PIXELGENIX ADVANTAGE",
  title = "Engineering-First Organic Growth.",
  paragraphOne = "Traditional SEO agencies rely on cookie-cutter blog posts and toxic link schemes. At PIXELGenix, we treat search as an engineering discipline.",
  paragraphTwo = "Our multidisciplinary team integrates web architects, data scientists, and senior digital PR strategists to engineer deep structural moats that compound quarter after quarter.",
}) {
  return (
    <section className="w-full border-b border-pg-border/80 bg-pg-bg-soft py-16 lg:py-24">
      <div className={`${wrap} grid grid-cols-1 items-center gap-12 @3xl:grid-cols-12`}>
        <div className="flex flex-col gap-5 @3xl:col-span-5"><span className={eyebrowClass}>{eyebrow}</span><RichText as="h2" text={title} className={`${headingClass} text-3xl leading-tight sm:text-4xl`} /><p className="text-sm leading-7 text-pg-muted sm:text-base">{paragraphOne}</p><p className="text-sm leading-7 text-pg-muted sm:text-base">{paragraphTwo}</p><div className="flex items-center gap-4 rounded-xl border border-pg-border bg-white p-4 shadow-sm"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-pg-navy font-display text-lg font-extrabold text-white">10+</span><div><h3 className="text-xs font-extrabold uppercase text-pg-primary">Years of Technical R&amp;D</h3><p className="mt-1 text-xs leading-5 text-pg-muted">Continuous algorithmic testing across 500+ client projects</p></div></div></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 @3xl:col-span-7">{advantages.map(([Icon, titleText, text]) => <article key={titleText} className="rounded-xl border border-pg-border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"><span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-cyan-50 text-pg-secondary-ink"><Icon size={20} /></span><h3 className="font-display text-sm font-extrabold text-pg-primary">{titleText}</h3><p className="mt-2 text-xs leading-6 text-pg-muted">{text}</p></article>)}</div>
      </div>
    </section>
  );
}

const caseStudies = [
  {
    domain: "fintech-saas-cloud.io/audit-results",
    type: "Cloud FinTech SaaS",
    badge: "bg-pg-secondary text-pg-night",
    title: "Scaling Commercial Demo Pipeline via Entity Topic Clusters",
    challenge: "Trapped behind established multi-billion dollar legacy competitors with zero first-page visibility for commercial intent ‘enterprise payment gateway’ queries.",
    solution: "Deployed headless Next.js SSR restructuring, built 4 comprehensive pillar-and-cluster hubs, and executed targeted digital PR across Tier-1 finance journals.",
    metrics: [["Organic Traffic", "+340%", "Consistent 6-mo ramp"], ["Core Intent Rankings", "#1 Rank", "18 Core Buyer Terms"]],
  },
  {
    domain: "global-logistics-corp.com/recovery",
    type: "B2B Global Logistics",
    badge: "bg-pg-accent text-white",
    title: "Google Algorithm Penalty Recovery & Pipeline Surge",
    challenge: "Suffered an algorithmic Helpful Content hit resulting in a catastrophic 60% loss of organic traffic and direct quote submissions.",
    solution: "Executed forensic backlink disavow, pruned 1,200 thin programmatic landing pages, injected rich logistics schema, and aligned intent across 80 key URLs.",
    metrics: [["Qualified Inbound Leads", "+280%", "Exceeded pre-penalty peak"], ["Audit Recovery Time", "90 Days", "100% Index Restoration"]],
  },
];

const caseProjects = caseStudies.map(item => ({
  id: item.domain,
  title: item.title,
  client: item.type,
  category: item.type,
  tags: [item.type],
  summary: item.challenge,
  description: `Challenge: ${item.challenge}\n\nSolution: ${item.solution}`,
  metrics: item.metrics.map(([label, value, note]) => ({ value, label: `${label} · ${note}` })),
  media: [],
}));

export function SEOCaseStudies({
  eyebrow = "PROVEN TRACK RECORD",
  title = "Engineered for Real __Organic Impact__",
  description = "Explore how our technical rigor and semantic authority strategies helped industry challengers outrank global incumbents.",
}) {
  const [selected, setSelected] = useState(null);
  return (
    <section className="relative isolate w-full overflow-hidden border-b border-pg-border bg-white py-16 lg:py-24">
      <div className={wrap}>
        <SectionHeading eyebrow={eyebrow} title={title} text={description} />
        <StackCarousel items={caseProjects} onOpen={setSelected} paused={Boolean(selected)} label="SEO case studies" />
        <div className="mt-10 border-t border-pg-border pt-8 text-center"><a href="#audit-request" className="inline-flex items-center gap-2 text-xs font-extrabold text-pg-primary transition-colors hover:text-pg-secondary-ink">Request Case Study Teardown<ArrowRight size={15} /></a></div>
      </div>
      {selected && <ProjectModal key={selected.id} project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

const faqs = [
  ["What is SEO and why does my business need it?", "Search Engine Optimization (SEO) is the scientific process of structuring your technical website code, content architecture, and authority signals so search engines like Google rank your business at the top of results for high-value search queries. Unlike paid ads—which stop producing leads the second your budget runs out—SEO builds an organic, compounding digital asset that consistently brings high-intent customers to your pipeline."],
  ["How long does SEO take to show meaningful results?", "Typically, high-impact technical fixes and indexation remediations yield quick diagnostic wins within 30 to 60 days. Substantial organic traffic growth and competitive keyword position takeover generally materialize between months 3 and 6, followed by steep compounding pipeline gains from month 6 onward as domain authority matures."],
  ["What is included in your SEO services?", "Our retainers cover end-to-end execution: full technical audits, Core Web Vitals code fixes, comprehensive keyword and search intent mapping, entity-based content creation, structured JSON-LD schema injection, high-tier editorial link building, weekly telemetry rank monitoring, and direct conversion rate optimization (CRO) guidance."],
  ["Do you offer Local SEO for multi-branch organizations?", "Yes. We optimize Google Business Profiles (GBP), deploy automated localized landing page hubs for enterprise branches, synchronize citations across all major directory aggregators, and capture high-intent Google Maps 3-pack rankings for regional services."],
  ["Can SEO directly improve website leads and sales pipeline?", "Absolutely. That is our primary metric. Rather than chasing irrelevant vanity traffic, we optimize specifically for high-intent Bottom-of-the-Funnel (BOFU) terms where searchers have active commercial purchase intent. We then optimize page UX and CTAs to maximize form submissions and demo requests."],
  ["How do you measure and report on SEO performance?", "You receive access to a live real-time telemetry dashboard pulling directly from Google Search Console, Google Analytics 4, and server crawl logs. We conduct bi-weekly strategy reviews with your executive team highlighting ranking movements, organic pipeline creation, and next-phase sprint priorities."],
];

export function SEOFAQ({
  eyebrow = "CLARITY & CONFIDENCE",
  title = "Everything You Need to Know About __Enterprise SEO__",
  description = "Straight answers to the most common questions leaders ask before partnering with PIXELGenix.",
}) {
  return (
    <section className="w-full border-b border-pg-border/80 bg-pg-bg-soft py-16 lg:py-24">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} text={description} />
        <div className="space-y-4">{faqs.map(([question, answer], index) => <details key={question} open={index === 0} className="group overflow-hidden rounded-xl border border-pg-border bg-white shadow-sm"><summary className="flex cursor-pointer select-none items-center justify-between gap-4 p-5 sm:p-6"><span className="font-display text-base font-extrabold text-pg-primary transition-colors group-hover:text-pg-secondary-ink sm:text-lg">{question}</span><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cyan-50 text-pg-secondary-ink transition-transform group-open:rotate-180"><ArrowRight size={15} className="rotate-90" /></span></summary><div className="border-t border-pg-border px-5 pb-6 pt-4 text-sm leading-7 text-pg-muted sm:px-6">{answer}</div></details>)}</div>
      </div>
    </section>
  );
}

export function SEOFinalCTA({
  eyebrow = "ZERO-OBLIGATION OPPORTUNITY",
  title = "Ready to Get Found by the __Right People__?",
  description = "Let's build an SEO strategy that helps your business become more visible, attract the right audience, and grow organically without relying solely on paid ads.",
  primaryLabel = "Get Your Free SEO Audit",
  primaryHref = "#audit-request",
  secondaryLabel = "Talk to Our Experts",
  secondaryHref = "mailto:contact@pixelgenix.com",
  note = "100% Confidential • No obligation • Custom 25-page technical audit delivered within 48h",
}) {
  const { open } = usePopup();
  return (
    <section id="audit-request" className="w-full bg-white py-16 lg:py-24">
      <div className={wrap}>
        <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-pg-primary via-pg-night to-pg-night p-8 text-white shadow-2xl sm:p-12 lg:p-20">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-pg-secondary/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-pg-secondary/20 blur-3xl" />
          <div className="relative z-10 flex max-w-3xl flex-col gap-6">
            <span className="inline-flex self-start items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-pg-secondary backdrop-blur"><Zap size={15} />{eyebrow}</span>
            <RichText as="h2" text={title} className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl" />
            <RichText as="p" text={description} className="text-base leading-8 text-slate-300 sm:text-lg" />
            <div className="flex flex-wrap items-center gap-4 pt-2"><PrimaryLink onClick={() => open(SEO_POPUP_ID)}>{primaryLabel}</PrimaryLink><a href={safeHref(secondaryHref)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">{secondaryLabel}<ArrowUpRight size={17} /></a></div>
            <div className="flex items-start gap-2 border-t border-white/10 pt-5 text-xs font-medium leading-6 text-slate-300"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-pg-secondary" />{note}</div>
          </div>
        </div>
      </div>
    </section>
  );
}