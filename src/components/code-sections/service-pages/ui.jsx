"use client";

import { ArrowUpRight } from "lucide-react";
import Fx from "../../motion/Fx";
import RichText from "./RichText";
import TextReveal from "./fx/TextReveal";

// Same look as SEO / SMM / PPC pages: Fx side-entrance, Tilt cards, pg-* colour tokens.
export const CONTAINER = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
export const POPUP_ID = "pixelgenix-shared-audit-form";

export const MOTION_CSS = `
  @keyframes svcFloat { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -9px, 0); } }
  @keyframes svcGlow { 0%, 100% { opacity: .35; transform: scale(1); } 50% { opacity: .65; transform: scale(1.08); } }
  .svc-float { animation: svcFloat 7s ease-in-out infinite; }
  .svc-glow { animation: svcGlow 9s ease-in-out infinite; }
  /* theme tokens: light by default, dark when <html data-theme="dark"> (see app/theme.css) */
  :root { --svc-dot-off: #dbe7f5; --svc-ring: #ffffff; --svc-rail: rgba(11,61,145,.14); --svc-line: rgba(11,61,145,.28); --svc-edge: rgba(11,61,145,.08); }
  html[data-theme="dark"] { --svc-dot-off: #25417a; --svc-ring: #071229; --svc-rail: rgba(255,255,255,.18); --svc-line: rgba(255,255,255,.26); --svc-edge: rgba(255,255,255,.12); }
  /* bg-pg-bg turns see-through in dark mode, so the section would show the white design wrapper: make it solid */
  html[data-theme="dark"] .svc-tint { background-color: #0c1d42 !important; }
  .svc-card { border-color: var(--svc-edge); }
  .svc-rail { background: var(--svc-rail); }
  .svc-dot { background: var(--svc-dot-off); border: 4px solid var(--svc-ring); transform: scale(.6); transition: background-color .4s, transform .4s cubic-bezier(.34,1.56,.64,1); }
  .svc-dot[data-on="1"] { background: #3ba7f2; transform: scale(1); }
  /* cursor spotlight on cards */
  .svc-spot { position: relative; }
  .svc-spot::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .35s; background: radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(59,167,242,.18), transparent 70%); }
  .svc-spot:hover::before { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { .svc-float, .svc-glow { animation: none !important; } .svc-dot { transition: none; } }
`;

export const spot = event => {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
};

// first column glides in from the left, last from the right, the rest from below
export const side = (index, cols = 3) => {
  const c = index % cols;
  return c === 0 ? "left" : c === cols - 1 ? "right" : "up";
};

export const Reveal = ({ children, className = "", delay = 0, from = "up" }) => (
  <Fx from={from} delay={delay} className={className}>{children}</Fx>
);

export function Heading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`${centered ? "mx-auto text-center" : ""} w-full max-w-3xl`}>
      {eyebrow ? (
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-pg-secondary-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-pg-secondary" />{eyebrow}
        </span>
      ) : null}
      <TextReveal className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-pg-primary sm:text-4xl lg:text-[44px]">{title}</TextReveal>
      {description ? <Reveal delay={250}><RichText text={description} className="mt-4 max-w-2xl text-sm leading-7 text-pg-muted sm:text-base" /></Reveal> : null}
    </div>
  );
}

export function IconTile({ icon: Icon, className = "" }) {
  return (
    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${className}`}>
      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export function CtaButton({ onClick, secondary = false, children }) {
  const classes = secondary
    ? "inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/20 motion-reduce:transform-none"
    : "group inline-flex items-center justify-center gap-2 rounded-xl bg-pg-accent px-6 py-3.5 text-sm font-extrabold text-white shadow-pg-accent transition duration-300 hover:-translate-y-1 hover:bg-pg-accent-dark hover:shadow-[0_16px_34px_rgba(255,105,42,.38)] motion-reduce:transform-none";
  return (
    <button type="button" onClick={onClick} className={classes}>
      {children}<ArrowUpRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );
}
