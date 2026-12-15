"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

// Adapted from Annnimate "text-reveal": words rise out of a line mask once, when the heading scrolls into view.
// Uses IntersectionObserver (not window ScrollTrigger) so it also works inside the Design Studio canvas.
const useIsoLayout = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function TextReveal({ as: Tag = "h2", className = "", children, duration = 0.85, stagger = 0.07 }) {
  const ref = useRef(null);

  useIsoLayout(() => {
    const node = ref.current;
    const view = node?.ownerDocument?.defaultView;
    if (!node || !view || !("IntersectionObserver" in view)) return undefined;
    if (view.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    gsap.registerPlugin(SplitText);
    node.style.visibility = "hidden";
    let split; let play; let observer; let shown = false; let dead = false;

    const build = () => {
      if (dead) return;
      split = SplitText.create(node, {
        type: "lines,words", mask: "lines", autoSplit: true,
        onSplit(self) {
          // room below each line so descenders (g, y, p) are not cut by the mask
          self.masks?.forEach(mask => { mask.style.paddingBottom = ".14em"; mask.style.marginBottom = "-.14em"; });
          if (shown) return undefined; // already revealed: a resize re-split just keeps the final text
          play = gsap.fromTo(self.words, { yPercent: 115 }, { yPercent: 0, duration, stagger, ease: "expo.out", paused: true });
          return play;
        },
      });
      node.style.visibility = "visible";
      observer = new view.IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        shown = true; play?.play(); observer.disconnect();
      }, { threshold: 0.25 });
      observer.observe(node);
    };

    const fonts = view.document.fonts?.ready;
    if (fonts) fonts.then(build); else build();
    return () => { dead = true; observer?.disconnect(); play?.kill(); split?.revert(); node.style.visibility = ""; };
  }, [children]);

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
