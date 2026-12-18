"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** Lenis smooth scrolling for the public site. The admin keeps native scrolling (editors, canvases, panels). */
export default function SmoothScroll() {
  const pathname = usePathname();
  const off = Boolean(pathname?.startsWith("/admin"));
  useEffect(() => {
    if (off || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.095, // lower = floatier. 0.075 trailed so far behind the wheel that any dropped frame showed as a stutter
      wheelMultiplier: 1,
      smoothWheel: true,
      anchors: true, // #section links glide instead of jumping
      allowNestedScroll: true, // inner scroll areas keep their own scrolling
      stopInertiaOnNavigate: true,
      prevent: node => Boolean(node.closest?.('[role="dialog"]')), // popups scroll natively
    });
    window.lenis = lenis;
    // Popups lock the page with body{overflow:hidden}: pause Lenis while that is set so the page behind stays still.
    const sync = () => (document.body.style.overflow === "hidden" ? lenis.stop() : lenis.start());
    const watcher = new MutationObserver(sync);
    watcher.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    return () => {
      watcher.disconnect();
      lenis.destroy();
      if (window.lenis === lenis) delete window.lenis;
    };
  }, [off]);
  return null;
}