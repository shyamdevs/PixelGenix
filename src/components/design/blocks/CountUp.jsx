"use client";
import { useEffect, useRef, useState } from "react";
import { formatStat, parseStat } from "./countFormat";

/** Counts a number up from 0 when it scrolls into view (immediately inside the admin editor). */
export default function CountUp({ value, duration = 2000, enabled = true, editing = false }) {
  const ref = useRef(null);
  const parsed = parseStat(value);
  const [shown, setShown] = useState(() => (enabled && parsed ? formatStat(parsed, 0) : null));
  useEffect(() => {
    const view = ref.current?.ownerDocument?.defaultView || window;
    const reduce = !editing && view.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!enabled || !parsed || reduce) { setShown(null); return undefined; }
    let frame = 0;
    let observer;
    const run = () => {
      const start = view.performance.now();
      const tick = now => {
        const k = Math.min(1, (now - start) / duration);
        setShown(k < 1 ? formatStat(parsed, parsed.num * (1 - (1 - k) ** 3)) : null);
        if (k < 1) frame = view.requestAnimationFrame(tick);
      };
      setShown(formatStat(parsed, 0));
      frame = view.requestAnimationFrame(tick);
    };
    if (editing) run();
    else if (view.IntersectionObserver) {
      observer = new view.IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); run(); } }, { threshold: 0.4 });
      if (ref.current) observer.observe(ref.current);
    } else run();
    return () => { view.cancelAnimationFrame(frame); observer?.disconnect(); };
  }, [value, duration, enabled, editing]);
  return <span ref={ref} className="tabular-nums">{shown ?? value}</span>;
}
