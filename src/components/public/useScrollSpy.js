"use client";
import { useEffect, useState } from "react";

/** Id of the section that crosses the upper-middle band of the screen while scrolling. "" above the first section. */
export default function useScrollSpy(ids, enabled = true) {
  const [current, setCurrent] = useState("");
  const key = ids.join("|");
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") { setCurrent(""); return undefined; }
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => (entry.isIntersecting ? seen.add(entry.target.id) : seen.delete(entry.target.id)));
      const hit = ids.find(id => seen.has(id));
      if (hit) return setCurrent(hit);
      const first = document.getElementById(ids[0]);
      // Nothing in the band: back above the list -> reset, otherwise keep the last section.
      if (!first || first.getBoundingClientRect().top > window.innerHeight * 0.7) setCurrent("");
    }, { rootMargin: "-30% 0px -60% 0px" });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [key, enabled]);
  return current;
}
