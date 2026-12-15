"use client";

import { Check } from "lucide-react";
import { usePopup } from "../../design/popups/PopupContext";
import Tilt from "../../motion/Tilt";
import RichText from "./RichText";
import { getService } from "./content";
import ElasticDivider from "./fx/ElasticDivider";
import ProcessRail from "./fx/ProcessRail";
import TextReveal from "./fx/TextReveal";
import TrackingPanel from "./fx/TrackingPanel";
import { CONTAINER, CtaButton, Heading, IconTile, MOTION_CSS, POPUP_ID, Reveal, side, spot } from "./ui";

// Every text can be overridden in Design Studio; an empty field falls back to ./content/<page>.js
const pick = (value, fallback) => (String(value || "").trim() ? value : fallback);
const CARD = "svc-card svc-spot group h-full rounded-2xl border bg-white p-7 shadow-[0_8px_28px_rgba(11,61,145,.045)] transition duration-300 hover:-translate-y-2 hover:border-pg-secondary/30 hover:shadow-[0_22px_50px_rgba(11,61,145,.12)]";
// thin line at the top edge of a section that springs when the pointer sweeps across it
const Divider = () => <div className={`${CONTAINER} pointer-events-none absolute inset-x-0 top-0 z-10`}><div className="pointer-events-auto"><ElasticDivider /></div></div>;

export function ServiceIntro({ page, eyebrow, title, description }) {
  const { intro } = getService(page);
  return (
    <section className="svc-tint w-full bg-pg-bg py-20 lg:py-24">
      <style>{MOTION_CSS}</style>
      <div className={`${CONTAINER} grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14`}>
        <div>
          <Heading eyebrow={pick(eyebrow, intro.eyebrow)} title={pick(title, intro.title)} description={pick(description, intro.description)} />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {intro.facts.map(([label, value], i) => (
              <Reveal key={label} delay={350 + i * 110}>
                <div onPointerMove={spot} className="svc-card svc-spot h-full rounded-2xl border bg-white p-4 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(11,61,145,.12)]">
                  <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-pg-secondary-ink">{label}</p>
                  <RichText text={value} className="mt-2 text-[13px] font-semibold leading-6 text-pg-primary" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal from="right" delay={120}>
          <div className="svc-float relative">
            <div className="svc-glow pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-pg-sky/20 blur-2xl" />
            <Tilt radius={24} max={4}><TrackingPanel title={intro.cardTitle} points={intro.points} /></Tilt>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ServiceOfferings({ page, eyebrow, title, description }) {
  const { services } = getService(page);
  return (
    <section id="service-offerings" className="relative w-full bg-pg-bg-soft py-20 lg:py-24">
      <style>{MOTION_CSS}</style>
      <Divider />
      <div className={CONTAINER}>
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="w-full md:max-w-[62%]"><Heading eyebrow={pick(eyebrow, services.eyebrow)} title={pick(title, services.title)} /></div>
          <Reveal from="right" delay={200}><p className="max-w-md text-sm leading-7 text-pg-muted sm:text-base">{pick(description, services.description)}</p></Reveal>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.items.map(([Icon, tag, heading, copy], index) => (
            <Reveal key={heading} delay={(index % 3) * 90} from={side(index, 3)}>
              <Tilt className="h-full" radius={16} max={5}>
                <article className={CARD} onPointerMove={spot}>
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <IconTile icon={Icon} className="bg-pg-bg text-pg-secondary-ink transition duration-300 group-hover:scale-105 group-hover:bg-pg-primary group-hover:text-white" />
                    <span className="rounded-full bg-pg-bg px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-pg-primary">{tag}</span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold leading-snug text-pg-primary transition-colors group-hover:text-pg-secondary-ink">{heading}</h3>
                  <RichText text={copy} className="mt-3 text-sm leading-7 text-pg-muted" />
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceProcess({ page, eyebrow, title }) {
  const { process } = getService(page);
  return (
    <section className="svc-tint relative w-full bg-pg-bg py-20 lg:py-24">
      <style>{MOTION_CSS}</style>
      <Divider />
      <div className={CONTAINER}>
        <div className="mb-14"><Heading eyebrow={pick(eyebrow, process.eyebrow)} title={pick(title, process.title)} /></div>
        <ProcessRail steps={process.steps} />
      </div>
    </section>
  );
}

export function ServiceCTA({ page, eyebrow, title, description, primaryLabel, secondaryLabel = "Talk to Our Team" }) {
  const { cta } = getService(page);
  const { open } = usePopup();
  return (
    <section className="relative w-full bg-pg-bg-soft py-16 lg:py-20">
      <style>{MOTION_CSS}</style>
      <Divider />
      <div className={CONTAINER}>
        <Reveal from="up">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-pg-primary via-pg-primary to-pg-primary px-7 py-10 text-white shadow-[0_24px_70px_rgba(11,61,145,.22)] sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            <div className="svc-glow pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-pg-secondary/20 blur-3xl" />
            <div className="svc-glow pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-pg-sky/15 blur-3xl" />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-pg-sky"><Check size={12} />{pick(eyebrow, cta.eyebrow)}</span>
              <TextReveal className="mt-5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">{pick(title, cta.title)}</TextReveal>
              <RichText text={pick(description, cta.description)} className="mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8" />
              <div className="mt-8 flex flex-wrap gap-3">
                <CtaButton onClick={() => open(POPUP_ID)}>{pick(primaryLabel, cta.label)}</CtaButton>
                <CtaButton secondary onClick={() => open(POPUP_ID)}>{secondaryLabel}</CtaButton>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
