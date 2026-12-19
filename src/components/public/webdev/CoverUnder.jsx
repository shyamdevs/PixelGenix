"use client";
import { useEffect, useRef } from "react";

/** Wraps the hero of the Web Development page so it stays pinned while the next section (WebDevFeatured) slides UP OVER it -
 *  the "Residential -> Commercial" cover effect. A hero taller than the screen is pinned by its bottom edge so none of it is cut off. */
export default function CoverUnder({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => { el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`; };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el); window.addEventListener("resize", fit);
    return () => { watch.disconnect(); window.removeEventListener("resize", fit); };
  }, []);
  return <div ref={ref} className="wdf-under">{children}</div>;
}
