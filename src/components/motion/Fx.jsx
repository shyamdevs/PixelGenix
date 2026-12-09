"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Scroll reveal. `from` = left | right | up | down | zoom | blur | pop.
 * The element starts hidden off to that side and glides in every time it enters the screen (scrolling down AND back up).
 */
export default function Fx({ from = "up", delay = 0, once = false, className = "", children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) { setShown(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); if (once) observer.disconnect(); }
      else if (!once) setShown(false);
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);
  return <div ref={ref} data-fx={from} data-in={shown ? "1" : "0"} style={{ "--fx-delay": `${delay}ms` }} className={`fx ${className}`}>{children}</div>;
}
