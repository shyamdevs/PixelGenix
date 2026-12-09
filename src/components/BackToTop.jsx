"use client";
import { ArrowUp } from "lucide-react";

/** Scrolls back to the top (through Lenis when it is running, so it glides like the rest of the site). */
export default function BackToTop() {
  const goTop = () => {
    if (window.lenis) { window.lenis.scrollTo(0, { duration: 1.4 }); return; }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return <button type="button" onClick={goTop} aria-label="Back to top" className="pgf-back">Back to top<span><ArrowUp size={14} /></span></button>;
}
