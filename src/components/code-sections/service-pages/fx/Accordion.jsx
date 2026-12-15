"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import gsap from "gsap";

// Adapted from Annnimate "accordion": the answer's height animates open, the plus flips to a cross,
// one item open at a time. Reduced motion jumps straight to the end state.
export default function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  const panels = useRef([]);

  const toggle = index => {
    const view = panels.current[index]?.ownerDocument?.defaultView;
    const reduced = view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const next = open === index ? -1 : index;
    panels.current.forEach((panel, i) => {
      if (!panel) return;
      const on = i === next;
      gsap.to(panel, { height: on ? panel.scrollHeight : 0, opacity: on ? 1 : 0, duration: reduced ? 0 : 0.55, ease: "expo.out", overwrite: true });
    });
    setOpen(next);
  };

  return (
    <div className="divide-y divide-[color:var(--svc-edge)] rounded-2xl border svc-card bg-white">
      {items.map(([question, answer], i) => (
        <div key={question}>
          <button type="button" aria-expanded={open === i} onClick={() => toggle(i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-pg-bg/60">
            <span className="font-display text-base font-extrabold text-pg-primary">{question}</span>
            <Plus size={20} className={`shrink-0 text-pg-secondary-ink transition-transform duration-500 ${open === i ? "rotate-[135deg]" : ""}`} aria-hidden="true" />
          </button>
          <div ref={el => { panels.current[i] = el; }} style={{ height: i === 0 ? "auto" : 0, opacity: i === 0 ? 1 : 0, overflow: "hidden" }}>
            <p className="px-6 pb-6 text-sm leading-7 text-pg-muted">{answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
