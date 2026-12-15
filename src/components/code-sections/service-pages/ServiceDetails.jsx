"use client";

import { Check } from "lucide-react";
import { getService } from "./content";
import Accordion from "./fx/Accordion";
import ElasticDivider from "./fx/ElasticDivider";
import { CONTAINER, Heading, MOTION_CSS, Reveal } from "./ui";

const pick = (value, fallback) => (String(value || "").trim() ? value : fallback);

// "What's included" checklist (ticks pop in one by one) + short FAQ accordion
export function ServiceDetails({ page, eyebrow, title }) {
  const { details } = getService(page);
  return (
    <section className="svc-tint relative w-full bg-pg-bg py-20 lg:py-24">
      <style>{MOTION_CSS}</style>
      <div className={`${CONTAINER} pointer-events-none absolute inset-x-0 top-0 z-10`}><div className="pointer-events-auto"><ElasticDivider /></div></div>
      <div className={CONTAINER}>
        <div className="mb-12"><Heading eyebrow={pick(eyebrow, details.eyebrow)} title={pick(title, details.title)} /></div>
        <div className="grid items-start gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
          <Reveal from="left">
            <ul className="space-y-3">
              {details.includes.map((item, i) => (
                <Reveal key={item} delay={i * 90} from="up">
                  <li className="svc-card flex items-start gap-3 rounded-xl border bg-white px-4 py-3.5 text-sm font-semibold leading-6 text-pg-primary">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pg-secondary text-white"><Check size={12} strokeWidth={3} /></span>{item}
                  </li>
                </Reveal>
              ))}
            </ul>
          </Reveal>
          <Reveal from="right" delay={120}>
            <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink">{details.faqTitle}</p>
            <Accordion items={details.faqs} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
