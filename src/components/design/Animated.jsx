"use client";
import { useEffect, useRef, useState } from "react";
import { keyframeFor } from "./animationPresets";
import { modernizeColors } from "./legacyPalette";

/** Plays an entrance animation on scroll (or on load) and applies a hover effect to an inner wrapper. */
export default function Animated({ anim: rawAnim = {}, instant = false, replayKey = 0, children }) {
  const anim = modernizeColors(rawAnim || {});
  const ref = useRef(null);
  const preset = anim.preset || "none";
  const [state, setState] = useState("idle");
  useEffect(() => {
    setState("idle");
    if (preset === "none") return undefined;
    const view = ref.current?.ownerDocument?.defaultView || window;
    if (!instant && view.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setState("static"); return undefined; }
    if (instant || anim.trigger === "load") {
      const frame = view.requestAnimationFrame(() => setState("play"));
      return () => view.cancelAnimationFrame(frame);
    }
    const Observer = view.IntersectionObserver;
    if (!Observer) { setState("play"); return undefined; }
    const observer = new Observer(([entry]) => {
      if (entry.isIntersecting) setState("play");
      else setState("idle"); // reset when out of view so the animation plays again when scrolling back (up or down)
    }, { threshold: 0.15 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [preset, anim.trigger, anim.duration, anim.delay, anim.easing, instant, replayKey]);
  let style;
  if (preset !== "none" && state === "idle") style = { opacity: 0 };
  else if (preset !== "none" && state === "play") style = { animation: `${keyframeFor(preset)} ${anim.duration || 700}ms ${anim.easing || "ease-out"} ${anim.delay || 0}ms both` };
  const effect = anim.hover && anim.hover !== "none" ? anim.hover : "";
  const colored = Boolean(anim.hoverBg || anim.hoverFg);
  const hover = effect || colored ? ["ds-hover", effect && `ds-hover-${effect}`, colored && "ds-hover-color"].filter(Boolean).join(" ") : "";
  const hoverProps = colored ? { "data-hbg": anim.hoverBg || undefined, "data-hfg": anim.hoverFg || undefined, style: { "--ds-hov-bg": anim.hoverBg || undefined, "--ds-hov-fg": anim.hoverFg || undefined } } : {};
  return <div ref={ref} style={style} data-anim={preset !== "none" ? "1" : undefined}>{hover ? <div className={hover} {...hoverProps}>{children}</div> : children}</div>;
}
