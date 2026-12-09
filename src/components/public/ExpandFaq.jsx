"use client";
import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import Fx from "../motion/Fx";

/*
 * FAQ cards that open like the DesignBookmark "Expand Card" component: no CSS transitions, a small spring
 * engine drives everything. Same spring values as the reference (tokens / expand-card):
 *   progress (card opening)  stiffness 240, damping 21  -> one small overshoot
 *   answer fade + slide      stiffness 260, damping 28  -> starts 0.16s after the card begins opening
 * The simulation uses 4 sub-steps per frame and dt is capped at 1/30s, like the reference engine.
 */
const K_OPEN = [240, 21];
const K_FADE = [260, 28];
const ANSWER_DELAY_MS = 160;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const spring = (x, [k, c]) => ({
  x,
  v: 0,
  t: x,
  k,
  c: reducedMotion() ? 2 * Math.sqrt(k) : c,
});
const step = (s, dt) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};
const settled = (s) => Math.abs(s.x - s.t) < 0.0008 && Math.abs(s.v) < 0.0008;

function FaqCard({ index, question, answer, open, onToggle }) {
  const wrap = useRef(null);
  const inner = useRef(null);
  const icon = useRef(null);
  const sim = useRef(null);
  const raf = useRef(0);
  const delay = useRef(0);
  const panelId = `dm-faq-panel-${index}`;
  if (!sim.current)
    sim.current = {
      p: spring(open ? 1 : 0, K_OPEN),
      a: spring(open ? 1 : 0, K_FADE),
    };

  const paint = () => {
    const { p, a } = sim.current;
    if (!wrap.current || !inner.current) return;
    const full = inner.current.offsetHeight;
    wrap.current.style.height = `${Math.max(0, p.x * full).toFixed(2)}px`;
    const fade = Math.min(1, Math.max(0, a.x));
    inner.current.style.opacity = fade.toFixed(3);
    inner.current.style.transform = `translateY(${((1 - a.x) * 10).toFixed(2)}px)`;
    if (icon.current)
      icon.current.style.transform = `rotate(${(Math.min(1.2, Math.max(0, p.x)) * 45).toFixed(2)}deg)`;
  };

  const run = () => {
    if (raf.current) return;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const { p, a } = sim.current;
      for (let i = 0; i < 4; i++) {
        step(p, dt / 4);
        step(a, dt / 4);
      }
      paint();
      if (settled(p) && settled(a)) {
        p.x = p.t;
        a.x = a.t;
        p.v = a.v = 0;
        paint();
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    const { p, a } = sim.current;
    clearTimeout(delay.current);
    p.t = open ? 1 : 0;
    if (open)
      delay.current = setTimeout(() => {
        a.t = 1;
        run();
      }, ANSWER_DELAY_MS); // answer appears just after the card starts opening
    else a.t = 0;
    run();
    return () => clearTimeout(delay.current);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    paint();
    const node = inner.current;
    const observer =
      typeof ResizeObserver !== "undefined" && node
        ? new ResizeObserver(() => {
            if (!raf.current) paint();
          })
        : null;
    observer?.observe(node);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const hiddenAtFirst = open ? undefined : { height: 0 };
  return (
    <article
      className={`overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow] duration-300 ${open ? "border-pg-secondary/60 bg-pg-bg-soft shadow-[0_12px_30px_rgba(11,61,145,.055)]" : "border-pg-primary/10 bg-white hover:border-pg-primary/25"}`}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-6"
        >
          <span className="flex items-start gap-3">
            <span
              className={`mt-0.5 text-[10px] font-black transition-colors duration-300 ${open ? "text-pg-secondary-ink" : "text-pg-muted"}`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-xs font-extrabold leading-6 text-pg-primary sm:text-sm">
              {question}
            </span>
          </span>
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors duration-300 ${open ? "bg-pg-primary text-white" : "bg-pg-bg text-pg-secondary-ink"}`}
          >
            <span
              ref={icon}
              className="grid place-items-center"
              style={{ willChange: "transform" }}
            >
              <Plus size={15} />
            </span>
          </span>
        </button>
      </h3>
      <div
        ref={wrap}
        id={panelId}
        role="region"
        aria-label={question}
        aria-hidden={!open}
        style={{ overflow: "hidden", ...hiddenAtFirst }}
      >
        <div
          ref={inner}
          style={{
            willChange: "transform,opacity",
            ...(open ? {} : { opacity: 0 }),
          }}
        >
          <p className="border-t border-pg-primary/[.07] px-5 pb-5 pt-4 pl-[3.45rem] text-[14px] leading-7 text-pg-muted sm:px-6 sm:pl-[3.7rem]">
            {answer}
          </p>
        </div>
      </div>
    </article>
  );
}

/** 10 questions: the first half in the left column, the second half in the right. Each column keeps one card open at a time. */
export default function ExpandFaq({ faqs }) {
  const half = Math.ceil(faqs.length / 2);
  const columns = [faqs.slice(0, half), faqs.slice(half)];
  const [openByColumn, setOpenByColumn] = useState([0, 0]);
  const toggle = (col, i) =>
    setOpenByColumn((old) =>
      old.map((v, c) => (c === col ? (v === i ? -1 : i) : v)),
    );
  return (
    <section
      id="digital-marketing-faq"
      aria-labelledby="dm-faq-title"
      className="bg-white py-20 sm:py-24 lg:py-28"
    >
      <h2 id="dm-faq-title" className="sr-only">
        Frequently asked questions
      </h2>
      <div className="mx-auto grid max-w-[1180px] items-start gap-3 px-5 sm:px-8 lg:grid-cols-2 lg:gap-x-6 lg:px-10">
        {columns.map((items, col) => (
          <div key={col} className="space-y-3">
            {items.map(([question, answer], i) => {
              const index = col * half + i;
              return (
                <Fx
                  key={question}
                  from={col === 0 ? "left" : "right"}
                  delay={i * 60}
                >
                  <FaqCard
                    index={index}
                    question={question}
                    answer={answer}
                    open={openByColumn[col] === i}
                    onToggle={() => toggle(col, i)}
                  />
                </Fx>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
