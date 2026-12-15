"use client";

import { useEffect, useRef, useState } from "react";
import { IconTile } from "../ui";

// Otika admin template "statistic card" idea (icon + label + progress bar + sparkline), rebuilt in SVG/CSS.
// Values are an illustrative visual only, never client data - the footnote says so.
const SPARK = "M0,52 C20,48 30,40 52,42 S86,30 108,26 S150,22 172,12 S206,8 232,3";
const DEFAULT_FILL = [84, 66, 48];

export default function TrackingPanel({ title, points }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current; const view = el?.ownerDocument?.defaultView;
    if (!el || !view?.IntersectionObserver) { setShown(true); return undefined; }
    const io = new view.IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="rounded-3xl border border-pg-primary/[.07] bg-white p-7 shadow-[0_18px_50px_rgba(11,61,145,.09)]">
      <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-pg-secondary-ink">{title}</p>
      <ul className="mt-5 space-y-5">
        {points.map(([Icon, label, note], i) => (
          <li key={label} className="flex items-start gap-3">
            <IconTile icon={Icon} className="h-10 w-10 bg-pg-bg text-pg-secondary-ink" />
            <div className="min-w-0 flex-1">
              <strong className="block font-display text-sm font-extrabold text-pg-primary">{label}</strong>
              <span className="text-xs leading-6 text-pg-muted">{note}</span>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-pg-bg" role="presentation">
                <div className="h-full rounded-full bg-gradient-to-r from-pg-secondary to-pg-sky" style={{ width: shown ? `${DEFAULT_FILL[i % 3]}%` : "0%", transition: `width 1.2s cubic-bezier(.22,1,.36,1) ${i * 140}ms` }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 232 60" preserveAspectRatio="none" className="mt-6 h-14 w-full overflow-visible" aria-hidden="true">
        <defs><linearGradient id="svcSparkFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3ba7f2" stopOpacity=".28" /><stop offset="1" stopColor="#3ba7f2" stopOpacity="0" /></linearGradient></defs>
        <path d={`${SPARK} L232,60 L0,60 Z`} fill="url(#svcSparkFill)" style={{ opacity: shown ? 1 : 0, transition: "opacity 1.2s ease .9s" }} />
        <path d={SPARK} fill="none" stroke="#1a6fc4" strokeWidth="2.2" strokeLinecap="round" pathLength="1" vectorEffect="non-scaling-stroke" style={{ strokeDasharray: 1, strokeDashoffset: shown ? 0 : 1, transition: "stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1) .3s" }} />
      </svg>
      <p className="mt-3 text-[10px] leading-5 text-pg-muted">Illustrative visual, not client data.</p>
    </div>
  );
}
