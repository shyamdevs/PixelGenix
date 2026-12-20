"use client";
import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import workShapes from "./dotField";
import SplitTitle from "./SplitTitle";
import "./letsWork.css";

export default function LetsWork({
  eyebrow = "Is your big idea ready to go wild?",
  lines = ["Let's work", "together!"],
  href = "/services/contact-us",
  cue = "Continue to scroll",
}) {
  const host = useRef(null),
    canvas = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !canvas.current) return undefined;
    const stop = workShapes(canvas.current);
    // replay the entrance every time the section comes back into view
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.intersectionRatio > 0.4) el.dataset.in = "true";
        else if (en.intersectionRatio < 0.05) el.dataset.in = "false";
      },
      { threshold: [0, 0.05, 0.4, 0.7] },
    );
    io.observe(el);
    return () => {
      stop();
      io.disconnect();
    };
  }, []);
  const next = () => {
    const footer = host.current.closest("main")?.nextElementSibling;
    const target = footer || window.scrollY + host.current.offsetHeight * 1.2;
    const instant = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (window.lenis?.scrollTo)
      window.lenis.scrollTo(target, { immediate: instant });
    else
      window.scrollTo({
        top: footer
          ? footer.getBoundingClientRect().top + window.scrollY
          : target,
        behavior: instant ? "instant" : "smooth",
      });
  };
  return (
    <div className="lw-run">
      <section
        className="lw"
        ref={host}
        data-in="false"
        aria-label={lines.join(" ")}
      >
        <canvas className="lw-shapes" ref={canvas} aria-hidden="true" />
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={`lw-cross x${i}`} aria-hidden="true" />
        ))}
        <div className="lw-copy">
          <p className="lw-eyebrow">
            <span>{eyebrow}</span>
          </p>
          <a className="lw-title" href={href} aria-label={lines.join(" ")}>
            <h2>
              <SplitTitle lines={lines} />
            </h2>
          </a>
        </div>
        <button type="button" className="lw-cue" onClick={next}>
          <ArrowDown size={13} aria-hidden="true" />
          <span>{cue}</span>
          <ArrowDown size={13} aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
