"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// Adapted from Annnimate "elastic-divider": a thin line that springs away when the pointer sweeps across it
// and rings back to rest. Nothing moves on scroll or on its own.
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function ElasticDivider({ className = "", maxAmplitude = 34 }) {
  const box = useRef(null);
  const svg = useRef(null);
  const path = useRef(null);

  useEffect(() => {
    const el = box.current; const view = el?.ownerDocument?.defaultView;
    if (!el || !view) return undefined;
    const reduced = view.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const bend = { x: 0, y: 0 };
    let width = 0; let midY = 0; let tl = null; let prev = null;

    const draw = () => path.current?.setAttribute("d", `M0,${midY} Q${bend.x.toFixed(1)},${(midY + bend.y * 2).toFixed(1)} ${width},${midY}`);
    const measure = () => {
      width = el.clientWidth; const height = el.clientHeight;
      midY = Math.round(height / 2) + 0.5;
      svg.current?.setAttribute("viewBox", `0 0 ${width} ${height}`);
      bend.x = clamp(bend.x || width / 2, width * 0.12, width * 0.88);
      draw();
    };
    // away fast, then an elastic ease rings it back; starting from the current bend means a 2nd flick never snaps
    const flick = (x, amp) => {
      tl?.kill();
      tl = gsap.timeline({ onUpdate: draw });
      tl.to(bend, { x: clamp(x, width * 0.12, width * 0.88), y: reduced ? amp * 0.4 : amp, duration: 0.09, ease: "sine.out" })
        .to(bend, { y: 0, duration: reduced ? 0.6 : 3.2, ease: reduced ? "expo.out" : "elastic.out(1, 0.12)" });
    };
    const move = event => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left; const y = event.clientY - rect.top; const t = event.timeStamp / 1000;
      if (prev) {
        const speed = Math.hypot(x - prev.x, y - prev.y) / Math.max(t - prev.t, 0.004);
        const crossed = (prev.y - midY) * (y - midY) < 0;
        if (crossed) flick(x, clamp(speed * 0.014, 3, maxAmplitude) * (y > prev.y ? 1 : -1));
      }
      prev = { x, y, t };
    };
    const leave = () => { prev = null; };
    const resize = new view.ResizeObserver(() => { tl?.kill(); bend.y = 0; measure(); });
    resize.observe(el); measure();
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { tl?.kill(); resize.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [maxAmplitude]);

  return (
    <div ref={box} className={`relative h-14 w-full ${className}`} style={{ color: "var(--svc-line)" }} aria-hidden="true">
      <svg ref={svg} className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
        <path ref={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
