"use client";
import { useEffect, useRef } from "react";
import "./editingProcess.css";

const clamp = (value) => Math.max(0, Math.min(1, value));

export default function EditingProcessDial({ preview, total }) {
  const ref = useRef(null);
  useEffect(() => {
    if (preview) return;
    const dial = ref.current;
    const section = dial.closest(".ve-process");
    const list = section?.querySelector(".ve-track");
    if (!list) return;
    const items = Array.from(list.children);
    const counter = dial.querySelector("strong");
    const view = dial.ownerDocument.defaultView;
    const reduce = view.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      const height = view.innerHeight;
      const rect = list.getBoundingClientRect();
      if (!rect.height) return;
      const p = clamp((height * 0.48 - rect.top) / rect.height);
      const current = Math.min(items.length - 1, Math.floor(p * items.length));
      const values = items.map((item) => {
        const r = item.getBoundingClientRect();
        return clamp(
          (height * 0.97 - r.top) /
            Math.min(height * 0.52, r.height * 0.68 + height * 0.17),
        );
      });
      dial.style.setProperty("--turn", p);
      const number = String(items.length - current);
      if (counter.textContent !== number) counter.textContent = number;
      items.forEach((item, i) => {
        item.toggleAttribute("data-now", i === current);
        item.style.setProperty("--enter", values[i].toFixed(3));
      });
    }
    function tick() {
      if (!frame) frame = view.requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(tick);
    observer.observe(section);
    observer.observe(section.closest(".ve"));
    view.addEventListener("scroll", tick, { passive: true });
    view.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    draw();
    return () => {
      observer.disconnect();
      view.cancelAnimationFrame(frame);
      view.removeEventListener("scroll", tick);
      view.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
      items.forEach((item) => {
        item.removeAttribute("data-now");
        item.style.removeProperty("--enter");
      });
    };
  }, [preview, total]);
  return (
    <div ref={ref} className="fx-dial" aria-hidden="true">
      <strong>{total}</strong>
    </div>
  );
}
