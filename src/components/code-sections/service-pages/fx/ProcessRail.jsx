"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

// Adapted from Annnimate "process-rail": a bead travels along a line as you scroll, draws it, and each step lights up
// when the bead reaches it (its number scrambles in). Scroll is read from any scroll container (capture), so it also
// works inside the Design Studio canvas. Desktop = horizontal rail, phones = vertical rail.
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const pad = n => String(n + 1).padStart(2, "0");

export default function ProcessRail({ steps }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current; const view = el?.ownerDocument?.defaultView;
    if (!el || !view) return undefined;
    gsap.registerPlugin(ScrambleTextPlugin);
    const reduced = view.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const q = sel => [...el.querySelectorAll(sel)];
    const [fill] = q("[data-fill]"); const [bead] = q("[data-bead]");
    const items = q("[data-step]"); const dots = q("[data-dot]"); const nums = q("[data-num]");
    const state = { p: 0 }; const lit = items.map(() => false);
    let horizontal = true; let anchors = [];

    const measure = () => {
      horizontal = view.matchMedia("(min-width: 1024px)").matches;
      const box = el.getBoundingClientRect();
      anchors = dots.map(dot => { const r = dot.getBoundingClientRect(); return horizontal ? r.left + r.width / 2 - box.left : r.top + r.height / 2 - box.top; });
    };
    const target = () => {
      const rect = el.getBoundingClientRect(); const vh = view.innerHeight;
      return horizontal ? clamp((vh * 0.85 - rect.top) / (vh * 0.5)) : clamp((vh * 0.65 - rect.top) / rect.height);
    };
    const render = () => {
      if (!anchors.length) return;
      const first = anchors[0]; const last = anchors[anchors.length - 1];
      const pos = first + (last - first) * state.p;
      gsap.set(bead, horizontal ? { x: pos, y: 0 } : { x: 0, y: pos });
      gsap.set(fill, horizontal ? { scaleX: (pos - first) / (last - first || 1), scaleY: 1 } : { scaleY: (pos - first) / (last - first || 1), scaleX: 1 });
      items.forEach((item, i) => {
        const on = pos >= anchors[i] - 1;
        if (on === lit[i]) return;
        lit[i] = on;
        gsap.to(item, { opacity: on ? 1 : 0.45, duration: 0.5, ease: "power2.out" });
        dots[i].dataset.on = on ? "1" : "0";
        if (on && !reduced) gsap.to(nums[i], { duration: 0.7, scrambleText: { text: pad(i), chars: "0123456789", speed: 0.7 } });
      });
    };
    const update = () => { measure(); if (reduced) { state.p = 1; render(); } else gsap.to(state, { p: target(), duration: 0.6, ease: "power3.out", overwrite: true, onUpdate: render }); };

    gsap.set(bead, { xPercent: -50, yPercent: -50 });
    gsap.set(fill, { transformOrigin: "0 0" });
    items.forEach(item => gsap.set(item, { opacity: reduced ? 1 : 0.45 }));
    update();
    view.addEventListener("scroll", update, { capture: true, passive: true });
    view.addEventListener("resize", update);
    return () => { view.removeEventListener("scroll", update, true); view.removeEventListener("resize", update); gsap.killTweensOf([state, ...items, ...nums, bead, fill]); };
  }, [steps]);

  return (
    <div ref={root} className="relative">
      <span aria-hidden="true" className="svc-rail absolute bottom-6 left-[11px] top-3 w-px lg:bottom-auto lg:left-3 lg:right-[calc(25%-36px)] lg:top-[11px] lg:h-px lg:w-auto" />
      <span data-fill aria-hidden="true" className="absolute bottom-6 left-[11px] top-3 w-px bg-gradient-to-b from-pg-secondary to-pg-sky lg:bottom-auto lg:left-3 lg:right-[calc(25%-36px)] lg:top-[11px] lg:h-px lg:w-auto lg:bg-gradient-to-r" />
      <span data-bead aria-hidden="true" className="absolute left-[11px] top-0 z-10 h-3.5 w-3.5 rounded-full bg-pg-accent shadow-[0_0_0_5px_rgba(255,105,42,.18)] lg:left-0 lg:top-[11px]" />
      <ol className="grid gap-9 lg:grid-cols-4 lg:gap-8">
        {steps.map(([heading, copy], i) => (
          <li key={heading} data-step className="relative pl-12 lg:pl-0 lg:pt-14">
            <span data-dot data-on="0" className="svc-dot absolute left-0 top-0 h-6 w-6 rounded-full shadow-sm" />
            <span data-num className="block font-display text-3xl font-extrabold text-pg-secondary-ink">{pad(i)}</span>
            <h3 className="mt-2 font-display text-lg font-extrabold text-pg-primary">{heading}</h3>
            <p className="mt-2 max-w-[16rem] text-sm leading-7 text-pg-muted">{copy}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
