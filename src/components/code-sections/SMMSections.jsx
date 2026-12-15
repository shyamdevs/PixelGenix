"use client";

import { useEffect, useRef, useState } from "react";
import { usePopup } from "../design/popups/PopupContext";
import Fx from "../motion/Fx";
import Tilt from "../motion/Tilt";
import RichText from "./service-pages/RichText";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  EyeOff,
  Facebook,
  Filter,
  Handshake,
  Instagram,
  MessageCircle,
  MessagesSquare,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  Youtube,
  Zap,
} from "lucide-react";

const NAVY = "#0b3d91";
const TEAL = "#1a6fc4";
const CYAN = "#3ba7f2";
const INK = "#172033";
const MUTED = "#64748b";
const SURFACE = "#f4faff";
const SOFT = "#e8f6ff";
const CONTAINER = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
const SMM_POPUP_ID = "pixelgenix-shared-audit-form";

const MOTION_CSS = `
  @keyframes smmFloat {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(0, -9px, 0); }
  }
  @keyframes smmBarRise {
    from { height: 8%; opacity: .45; }
    to { height: var(--smm-bar-height); opacity: 1; }
  }
  @keyframes smmGlow {
    0%, 100% { opacity: .35; transform: scale(1); }
    50% { opacity: .65; transform: scale(1.08); }
  }
  .smm-float-main { animation: smmFloat 7s ease-in-out infinite; }
  .smm-float-badge { animation: smmFloat 8s 900ms ease-in-out infinite; }
  .smm-chart-bar {
    height: var(--smm-bar-height);
    animation: smmBarRise 900ms cubic-bezier(.22,1,.36,1) both;
  }
  .smm-ambient-glow { animation: smmGlow 9s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    .smm-float-main, .smm-float-badge, .smm-chart-bar, .smm-ambient-glow {
      animation: none !important;
    }
  }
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
    if (reduced || !("IntersectionObserver" in window)) {
      setValue(target);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!started) return undefined;
    let frame = 0;
    let raf = 0;
    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      frame = 0;
      cancelAnimationFrame(raf);
    };
  }, [started, target]);

  const formatted = decimals > 0
    ? value.toFixed(decimals)
    : Math.round(value).toLocaleString("en-IN");

  return (
    <span ref={ref} aria-label={`${prefix}${target}${suffix}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`${centered ? "mx-auto text-center" : ""} max-w-3xl`}>
      {eyebrow ? (
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-pg-secondary-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-pg-secondary" />
          {eyebrow}
        </span>
      ) : null}
      {title ? (
        <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-pg-primary sm:text-4xl lg:text-[44px]">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p className="mt-4 max-w-2xl text-sm leading-7 text-pg-muted sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}

function IconTile({ icon: Icon, className = "" }) {
  return (
    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${className}`}>
      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function PrimaryLink({ href, children, secondary = false, onClick }) {
  const classes = secondary
    ? "group inline-flex items-center justify-center gap-2 rounded-xl border border-pg-primary/20 bg-white px-6 py-3.5 text-sm font-bold text-pg-primary shadow-sm transition duration-300 hover:-translate-y-1 hover:border-pg-secondary hover:bg-pg-primary hover:text-white motion-reduce:transform-none"
    : "group inline-flex items-center justify-center gap-2 rounded-xl bg-pg-accent hover:bg-pg-accent-dark px-6 py-3.5 text-sm font-extrabold text-white shadow-pg-accent transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(255,105,42,.38)] motion-reduce:transform-none";
  const content = <>{children}<ArrowUpRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></>;
  return onClick ? <button type="button" onClick={onClick} className={classes}>{content}</button> : <a href={href || "#audit-cta"} className={classes}>{content}</a>;
}

export function SMMHero({
  eyebrow = "Social Media Marketing",
  title = "Turn Social Attention Into",
  highlight = "Brand Authority & Revenue",
  description = "We engineer full-funnel social media ecosystems—combining thumb-stopping short-form video, executive thought leadership, and data-backed community growth that converts followers into __pipeline__.",
  primaryLabel = "Get Your Free Social Audit",
  primaryHref = "#audit-cta",
  secondaryLabel = "Explore SMM Strategy",
  secondaryHref = "#smm-services",
}) {
  const { open } = usePopup();
  const bars = [35, 52, 44, 68, 60, 85, 100];
  return (
    <section className="relative isolate w-full overflow-hidden bg-pg-bg-soft py-16 sm:py-20 lg:py-24">
      <style>{MOTION_CSS}</style>
      <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(#0798a9_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="smm-ambient-glow pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-pg-sky-soft/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-pg-bg/70 blur-3xl" />

      <div className={`relative z-10 ${CONTAINER}`}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <Reveal from="left" className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-pg-secondary/40 bg-pg-sky-soft/40 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.16em] text-pg-primary">
              <span className="h-2 w-2 animate-pulse rounded-full bg-pg-accent" />
              {eyebrow}
            </span>

            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-pg-primary sm:text-5xl lg:text-[54px]">
              {title}{" "}
              <span className="bg-gradient-to-r from-pg-primary via-pg-secondary to-pg-secondary bg-clip-text text-transparent">
                {highlight}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-8 text-pg-muted sm:text-lg">
              {description}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <PrimaryLink onClick={() => open(SMM_POPUP_ID)}>{primaryLabel}</PrimaryLink>
              <PrimaryLink href={secondaryHref} secondary>{secondaryLabel}</PrimaryLink>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 border-t border-pg-primary/10 pt-6 sm:grid-cols-3">
              {[
                [BadgeCheck, "Multi-Platform Mastery"],
                [Clapperboard, "Creative Studio In-House"],
                [TrendingUp, "ROI-Driven Campaigns"],
              ].map(([Icon, label]) => (
                <div key={label} className="flex items-center gap-2.5 text-xs font-bold text-pg-ink">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pg-bg text-pg-secondary-ink">
                    <Icon size={19} />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal from="right" delay={150} className="relative mx-auto w-full max-w-[610px]">
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-pg-secondary/40 via-pg-secondary/10 to-pg-primary/15 blur-2xl" />
            <div className="smm-float-main relative rounded-2xl border border-pg-primary/10 bg-white p-5 shadow-[0_30px_90px_rgba(11,61,145,.16)] sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-pg-primary/10 pb-5">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[.2em] text-pg-muted">Live Campaign Telemetry</span>
                  <h2 className="mt-1 font-display text-lg font-extrabold text-pg-primary sm:text-xl">Omnichannel Growth Pulse</h2>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-pg-bg px-3 py-1.5 text-[10px] font-extrabold text-pg-primary">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-pg-secondary" />
                  Live Sync
                </span>
              </div>

              <div className="my-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-pg-bg p-4">
                  <span className="text-[11px] font-semibold text-pg-muted">Avg. Engagement Rate</span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <strong className="font-display text-2xl font-extrabold text-pg-primary sm:text-3xl">+4.8%</strong>
                    <span className="text-[10px] font-bold text-pg-secondary-ink">+1.9% MoM</span>
                  </div>
                </div>
                <div className="rounded-xl bg-pg-bg p-4">
                  <span className="text-[11px] font-semibold text-pg-muted">Monthly Organic Reach</span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <strong className="font-display text-2xl font-extrabold text-pg-primary sm:text-3xl">1.4M+</strong>
                    <span className="text-[10px] font-bold text-pg-accent-ink">Viral Velocity</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-pg-bg p-4">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-pg-primary">Viral Reel & Short-Form Velocity</span>
                  <span className="text-[10px] font-semibold text-pg-muted">Last 7 Days</span>
                </div>
                <div className="flex h-28 items-end justify-between gap-2">
                  {bars.map((height, index) => (
                    <div
                      key={index}
                      className={`smm-chart-bar w-full rounded-t-md ${index === 6 ? "bg-pg-primary" : index > 3 ? "bg-pg-secondary" : "bg-pg-sky-soft"}`}
                      style={{ "--smm-bar-height": `${height}%`, animationDelay: `${index * 85}ms` }}
                    />
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[9px] font-bold tracking-wider text-pg-muted">
                  <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span className="text-pg-secondary-ink">SUN</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ["Instagram", "620K", Instagram],
                  ["LinkedIn", "340K", BriefcaseBusiness],
                  ["YouTube", "290K", Youtube],
                  ["X / Twitter", "150K", AtSign],
                ].map(([label, metric, Icon]) => (
                  <div key={label} className="rounded-lg bg-pg-bg p-3 text-center">
                    <Icon size={16} className="mx-auto text-pg-secondary-ink" />
                    <span className="mt-1 block text-[10px] font-semibold text-pg-muted">{label}</span>
                    <strong className="mt-0.5 block font-display text-sm font-extrabold text-pg-primary">{metric}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="smm-float-badge absolute -bottom-5 left-3 hidden items-center gap-3 rounded-xl bg-pg-primary px-5 py-3.5 text-white shadow-xl sm:flex sm:-left-7">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-pg-secondary"><Zap size={22} /></span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-widest text-pg-sky">Pipeline Attribution</span>
                <strong className="mt-0.5 block text-sm">4.2x Avg. Social ROAS</strong>
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function SMMImpact() {
  const metrics = [
    { target: 3.8, decimals: 1, suffix: "x+", label: "Avg. Engagement Lift", description: "Across reels, carousels, and executive posts within 90 days." },
    { target: 1.5, decimals: 1, suffix: "M+", label: "Monthly Organic Reach", description: "Generated for partner brands without bloated ad spend." },
    { target: 240, decimals: 0, suffix: "%", label: "Follower-to-Lead Conversion", description: "Driven by DM automation, bio funnels, and intent CTAs." },
    { target: 95, decimals: 0, suffix: "%", label: "Client Retention Rate", description: "Long-term partnerships built on transparent revenue attribution." },
  ];

  return (
    <section className="w-full bg-pg-bg py-12 sm:py-14">
      <div className={CONTAINER}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <Reveal key={metric.label} delay={(index % 4) * 90} from={side(index, 4)}>
              <div className="h-full rounded-2xl border border-pg-primary/5 bg-white p-6 shadow-[0_8px_26px_rgba(11,61,145,.05)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(11,61,145,.10)]">
                <strong className="block font-display text-3xl font-extrabold tracking-tight text-pg-primary sm:text-4xl">
                  <CountUp target={metric.target} decimals={metric.decimals} suffix={metric.suffix} />
                </strong>
                <span className="mt-2 block text-xs font-extrabold uppercase tracking-wider text-pg-secondary-ink">{metric.label}</span>
                <p className="mt-3 text-xs leading-6 text-pg-muted">{metric.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMChallenges({
  eyebrow = "THE SOCIAL GAP",
  title = "Your Brand Deserves More Than Just __Likes__.",
  description = "Most businesses treat social media as a digital bulletin board. Without a conversion architecture, impressions never turn into revenue.",
}) {
  const items = [
    [MessageCircle, "Inconsistent Brand Voice", "Disjointed messaging across platforms confuses buyers and dilutes your market positioning."],
    [EyeOff, "Low Organic Reach", "Posting without algorithmic hook engineering leaves your best content buried in feeds."],
    [Filter, "Weak Content-to-Lead Funnel", "Vanity views mean nothing when there is no structured path from post to landing page or DM."],
    [Palette, "Generic Template Creatives", "Cookie-cutter graphics get scrolled past in milliseconds. Audiences crave native, high-craft storytelling."],
    [MessagesSquare, "Poor Community Engagement", "Unanswered comments and slow DM responses kill buyer trust at the exact moment of intent."],
    [BarChart3, "No Attribution & ROI Tracking", "Without UTM frameworks and CRM integration, you cannot prove which campaigns drive pipeline."],
  ];

  return (
    <section className="w-full bg-pg-bg-soft py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12">
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        </Reveal>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map(([Icon, heading, copy], index) => (
            <Reveal key={heading} delay={(index % 3) * 90} from={side(index, 3)}>
              <Tilt className="h-full" radius={16} max={5}><article className="group h-full rounded-2xl border border-pg-primary/[.07] bg-white p-7 shadow-[0_8px_28px_rgba(11,61,145,.045)] transition duration-300 hover:-translate-y-2 hover:border-pg-secondary/30 hover:shadow-[0_22px_50px_rgba(11,61,145,.11)]">
                <IconTile icon={Icon} className="mb-5 bg-pg-bg text-pg-secondary-ink transition duration-300 group-hover:bg-pg-secondary group-hover:text-white group-hover:scale-105" />
                <h3 className="font-display text-lg font-extrabold text-pg-primary">{heading}</h3>
                <p className="mt-3 text-sm leading-7 text-pg-muted">{copy}</p>
              </article></Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMServices({
  eyebrow = "FULL-FUNNEL CAPABILITIES",
  title = "6 Core Pillars of __Social Growth__",
  description = "Every pillar is engineered to compound organic authority while feeding measurable demand into your sales pipeline.",
}) {
  const items = [
    [Zap, "Foundation", "Social Media Strategy & Positioning", "Audience persona mapping, competitor whitespace analysis, and bespoke content pillars aligned with revenue goals."],
    [Video, "High Velocity", "Short-Form Video & Reels Production", "Scripted hooks, kinetic motion graphics, and platform-native editing built for Instagram Reels, Shorts, and TikTok."],
    [BadgeCheck, "B2B Growth", "LinkedIn B2B Thought Leadership", "Executive ghostwriting, founder-led carousels, and outbound social selling that turn C-suite profiles into lead engines."],
    [Users, "Retention", "Community Management & ORM", "Proactive comment engagement, DM qualification workflows, and brand sentiment protection around the clock."],
    [Handshake, "Amplification", "Influencer & Creator Partnerships", "End-to-end creator vetting, campaign briefing, usage-rights negotiation, and whitelisted performance tracking."],
    [Activity, "Attribution", "Social Analytics & Attribution", "Custom Looker Studio dashboards, UTM taxonomy, and multi-touch revenue attribution tied directly to your CRM."],
  ];

  return (
    <section id="smm-services" className="w-full bg-pg-bg py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading eyebrow={eyebrow} title={title} />
          <RichText as="p" text={description} className="max-w-md text-sm leading-7 text-pg-muted sm:text-base" />
        </Reveal>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map(([Icon, tag, heading, copy], index) => (
            <Reveal key={heading} delay={(index % 3) * 90} from={side(index, 3)}>
              <Tilt className="h-full" radius={16} max={5}><article className="group flex h-full flex-col justify-between rounded-2xl bg-white p-7 shadow-[0_8px_28px_rgba(11,61,145,.05)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_55px_rgba(11,61,145,.12)]">
                <div>
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <IconTile icon={Icon} className="bg-pg-bg text-pg-secondary-ink transition group-hover:bg-pg-primary group-hover:text-white" />
                    <span className="rounded-full bg-pg-bg px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-pg-primary">{tag}</span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold leading-snug text-pg-primary transition-colors group-hover:text-pg-secondary-ink">{heading}</h3>
                  <p className="mt-3 text-sm leading-7 text-pg-muted">{copy}</p>
                </div>
                <a href="#audit-cta" className="mt-7 inline-flex items-center gap-2 border-t border-pg-primary/10 pt-5 text-xs font-extrabold text-pg-secondary-ink">
                  Explore Service <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </a>
              </article></Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMPlatforms({
  eyebrow = "CHANNEL SPECIALIZATION",
  title = "__Platform-Native__ Execution Across Every Feed",
}) {
  const platforms = [
    [Instagram, "Instagram", "Reels & Visual Storytelling"],
    [BriefcaseBusiness, "LinkedIn", "B2B Pipeline & Authority"],
    [Youtube, "YouTube", "Shorts & Deep-Dive Video"],
    [AtSign, "X (Twitter)", "Real-Time & Founder Threads"],
    [Facebook, "Facebook / Meta", "Community & Paid Scale"],
  ];

  return (
    <section className="w-full bg-pg-bg-soft py-16 sm:py-20">
      <div className={CONTAINER}>
        <Reveal from="up" className="mb-10 text-center">
          <SectionHeading eyebrow={eyebrow} title={title} centered />
        </Reveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {platforms.map(([Icon, name, description], index) => (
            <Reveal key={name} delay={(index % 5) * 90} from={side(index, 5)}>
              <div className="group h-full rounded-2xl border border-pg-primary/5 bg-pg-bg p-5 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_18px_40px_rgba(11,61,145,.10)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display text-base font-extrabold text-pg-primary">{name}</h3>
                  <Icon size={20} className="text-pg-secondary-ink transition-transform duration-300 group-hover:scale-110" />
                </div>
                <span className="inline-flex rounded-full bg-pg-sky-soft/50 px-3 py-1.5 text-[10px] font-bold leading-4 text-pg-primary">{description}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMProcess({
  eyebrow = "EXECUTION FRAMEWORK",
  title = "Our 5-Stage __SMM Growth__ Process",
}) {
  const steps = [
    ["01", "Brand & Audience Audit", "Deep-dive into your current channels, competitor benchmarks, and buyer psychology."],
    ["02", "Content Pillars & Calendar", "Structured monthly editorial roadmaps balancing education, proof, and conversion."],
    ["03", "Creative Production", "In-house scripting, video editing, motion design, and high-converting copywriting."],
    ["04", "Publishing & Community", "Peak-time scheduling, active comment moderation, and DM lead-capture workflows."],
    ["05", "Analytics & Scaling", "Bi-weekly sprint reviews, winning-hook iteration, and paid amplification of top posts."],
  ];

  return (
    <section className="w-full bg-pg-bg py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12">
          <SectionHeading eyebrow={eyebrow} title={title} />
        </Reveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(([number, heading, copy], index) => (
            <Reveal key={number} delay={(index % 5) * 90} from={side(index, 5)}>
              <Tilt className="h-full" radius={16} max={5}><article className="relative h-full rounded-2xl border border-pg-primary/5 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-lg">
                <span className="mb-4 block font-display text-3xl font-extrabold text-pg-secondary-ink">{number}</span>
                <h3 className="font-display text-base font-extrabold leading-snug text-pg-primary">{heading}</h3>
                <p className="mt-3 text-xs leading-6 text-pg-muted">{copy}</p>
                {index < steps.length - 1 ? (
                  <span className="absolute -right-3 top-8 z-10 hidden h-6 w-6 place-items-center rounded-full border border-pg-secondary/15 bg-pg-bg text-pg-secondary-ink lg:grid">
                    <ArrowRight size={13} />
                  </span>
                ) : null}
              </article></Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMCaseStudies({
  eyebrow = "PROVEN OUTCOMES",
  title = "Case Studies __Spotlight__",
  description = "Real-world growth engineered for D2C disruptors and enterprise B2B SaaS leaders.",
}) {
  const studies = [
    {
      type: "D2C Lifestyle Brand",
      title: "+320% Reels Reach & 4.2x ROAS in 90 Days",
      description: "Rebuilt their short-form video engine with creator-style hooks, automated DM product drops, and whitelisted Meta amplification.",
      metricA: "+320%",
      labelA: "Organic Reels Reach",
      metricB: "4.2x",
      labelB: "Blended Social ROAS",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA67ZDEgSsGNFF65zaZttldV8EnSnR8jnCg9w9lFaNjQrQ8Y3_NvNnyfQcQgF5LIzQGCb1vnkpCv2XJg275dToRMtsAyefK8L63cGuP-WShLvgqbu1gU0r9mKWF65KQX8qJH9uyqK8213UA2g6vi8RDgBP6c4f2k-HPNvgGWGXCuDWt4jsDId4-iTnkLB4tLYXFORe5CQcs4TgvcoSGDrbZxhV8vYSAfkStLKbihXI",
      alt: "Creative studio producing short-form vertical video for a D2C lifestyle brand",
      path: "case-study://d2c-lifestyle-reels-engine",
    },
    {
      type: "B2B SaaS Enterprise",
      title: "+185% LinkedIn Inbound Leads & $420K Pipeline",
      description: "Positioned the founding team as category authorities through data-backed carousels, executive ghostwriting, and intent-based outreach.",
      metricA: "+185%",
      labelA: "Inbound Demo Requests",
      metricB: "$420K",
      labelB: "Attributed Pipeline",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDlzXtkQADEpxhzdLkJz3aCoxNZ3XhLS5U1YAU6WLvUXxlVPyKy2MgSuB18IhqegdDEsYXrsYKwSpg4DTvhkmNU0ZhjJhp42E99QbRLN_mQ3kiGL78BGAV4RHhyHOQs-wl60EwcpSND7fyD2n2odTpY6lt352hnJZYI_GjvBOwDemYl8Ggnx8B0vnugy31kLNTycrqgbcJsgneNOKsi5D_0ohWrsycvu1b7Dhryte0",
      alt: "B2B SaaS executive reviewing a social analytics dashboard",
      path: "case-study://b2b-saas-linkedin-pipeline",
    },
  ];

  return (
    <section className="w-full bg-pg-bg-soft py-20 lg:py-24">
      <div className={CONTAINER}>
        <Reveal from="left" className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading eyebrow={eyebrow} title={title} />
          <RichText as="p" text={description} className="max-w-md text-sm leading-7 text-pg-muted" />
        </Reveal>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {studies.map((study, index) => (
            <Reveal key={study.path} delay={(index % 2) * 90} from={side(index, 2)}>
              <Tilt className="h-full" radius={16} max={5}><article className="h-full overflow-hidden rounded-2xl bg-white shadow-[0_14px_40px_rgba(11,61,145,.09)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_55px_rgba(11,61,145,.15)]">
                <div className="flex items-center gap-2 bg-pg-bg px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-pg-accent/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-pg-secondary" />
                  <span className="h-2.5 w-2.5 rounded-full bg-pg-primary/30" />
                  <span className="ml-2 truncate text-[10px] font-semibold text-pg-muted">{study.path}</span>
                </div>
                <div className="h-52 overflow-hidden bg-pg-primary/5 sm:h-60">
                  <img
                    src={study.image}
                    alt={study.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 hover:scale-105"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <span className="inline-flex rounded-full bg-pg-bg px-3 py-1 text-[10px] font-extrabold text-pg-primary">{study.type}</span>
                  <h3 className="mt-4 font-display text-xl font-extrabold leading-snug text-pg-primary">{study.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-pg-muted">{study.description}</p>
                  <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-pg-bg p-4">
                    <div>
                      <strong className="block font-display text-2xl font-extrabold text-pg-primary">{study.metricA}</strong>
                      <span className="mt-1 block text-[10px] font-semibold text-pg-muted">{study.labelA}</span>
                    </div>
                    <div>
                      <strong className="block font-display text-2xl font-extrabold text-pg-secondary-ink">{study.metricB}</strong>
                      <span className="mt-1 block text-[10px] font-semibold text-pg-muted">{study.labelB}</span>
                    </div>
                  </div>
                </div>
              </article></Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SMMFAQ({
  eyebrow = "CLARITY FIRST",
  title = "Frequently Asked Questions",
}) {
  const faqs = [
    {
      question: "How soon can we expect measurable results from SMM?",
      answer: "You will see immediate improvements in content quality, posting consistency, and engagement velocity within the first 30 days. Meaningful organic reach compounding and qualified inbound lead flow typically accelerate between days 60 and 90.",
    },
    {
      question: "Do you handle content creation, scripting, and video editing?",
      answer: "Yes. Our in-house creative studio handles end-to-end scripting, graphic design, carousel architecture, and short-form video editing. We also provide simple remote filming briefs if your team records founder-led clips.",
    },
    {
      question: "Which social platforms should our business focus on?",
      answer: "We never recommend being everywhere at once. During your audit, we identify the 2–3 highest-leverage channels where your buyers actively research—typically LinkedIn and X for B2B, or Instagram, YouTube Shorts, and Meta for D2C.",
    },
    {
      question: "How do you measure Social Media Marketing ROI?",
      answer: "We track beyond vanity likes. Every campaign uses structured UTM parameters, bio/DM funnel tracking, and CRM integration so you can see exact website sessions, demo requests, and revenue attributed to social.",
    },
    {
      question: "Can you combine organic SMM with paid social advertising?",
      answer: "Absolutely. Organic content acts as our creative testing lab—once a post or reel proves high engagement, we amplify it with targeted paid social campaigns to scale reach and conversions predictably.",
    },
  ];
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="w-full bg-pg-bg py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal from="up" className="mb-12 text-center">
          <SectionHeading eyebrow={eyebrow} title={title} centered />
        </Reveal>
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            const panelId = `smm-faq-panel-${index}`;
            return (
              <Reveal key={faq.question} delay={index * 60} from={index % 2 ? "right" : "left"}>
                <Tilt className="h-full" radius={12} max={2}><article className="overflow-hidden rounded-xl border border-pg-primary/5 bg-white shadow-sm transition hover:shadow-md">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(open ? -1 : index)}
                      className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left font-display text-sm font-extrabold leading-6 text-pg-primary sm:px-6 sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown size={19} className={`shrink-0 text-pg-secondary-ink transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    hidden={!open}
                    className="border-t border-pg-primary/[.07] px-5 pb-5 pt-4 text-sm leading-7 text-pg-muted sm:px-6"
                  >
                    {faq.answer}
                  </div>
                </article></Tilt>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SMMFinalCTA({
  eyebrow = "FREE 30-MINUTE GROWTH AUDIT",
  title = "Ready to Build a Social Presence That __Converts__?",
  description = "Get a custom breakdown of your current social channels, competitor content gaps, and a 90-day roadmap to turn attention into pipeline.",
  primaryLabel = "Get Your Free Social Audit",
  primaryHref = "#contact",
  secondaryLabel = "Talk to Our Strategists",
  secondaryHref = "#contact",
}) {
  const { open } = usePopup();
  return (
    <section id="audit-cta" className="w-full bg-pg-bg-soft py-16 lg:py-20">
      <div className={CONTAINER}>
        <Reveal from="zoom">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-pg-primary via-pg-primary to-pg-primary px-7 py-10 text-white shadow-[0_24px_70px_rgba(11,61,145,.22)] sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-pg-secondary/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-pg-sky/15 blur-3xl" />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-pg-sky">
                {eyebrow}
              </span>
              <h2 className="mt-5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {title}
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
                {description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <PrimaryLink onClick={() => open(SMM_POPUP_ID)}>{primaryLabel}</PrimaryLink>
                <button type="button" onClick={() => open(SMM_POPUP_ID)} className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/20 motion-reduce:transform-none">
                  {secondaryLabel} <ArrowUpRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}