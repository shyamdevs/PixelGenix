"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categoryLabel } from "../galleryConfig";
import "./gallery3d.css";

/**
 * Lightweight version of the "All" gallery for phones, reduced-motion users and browsers without WebGL:
 * a touch-friendly snap rail whose cards tilt in 3D as they pass the centre (CSS only, updated while scrolling).
 * Tapping a card opens the same details pop-up as everywhere else.
 */
export default function MobileDeck({ items, onOpen, reduced = false }) {
  const rail = useRef(null);
  const [index, setIndex] = useState(0);
  const n = items.length;

  useEffect(() => {
    const el = rail.current;
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      [...el.children].forEach((card, i) => {
        const p = Math.max(-1.4, Math.min(1.4, (card.offsetLeft + card.offsetWidth / 2 - mid) / (card.offsetWidth * 0.9)));
        if (!reduced) { card.style.setProperty("--p", p.toFixed(3)); card.style.setProperty("--q", (p * p).toFixed(3)); }
        if (Math.abs(p) < bestD) { bestD = Math.abs(p); best = i; }
      });
      setIndex(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [n, reduced]);

  const go = delta => {
    const card = rail.current?.children[Math.max(0, Math.min(n - 1, index + delta))];
    card?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" });
  };

  return <div className="g3d-deck" data-reduced={reduced ? "" : undefined} data-no-motion>
    <div ref={rail} className="g3d-rail" role="list" aria-label="Gallery images">
      {items.map((item, i) => <button key={item.id} type="button" role="listitem" className="g3d-card" onClick={() => onOpen(i)} aria-label={`Open ${item.title}`}>
        <span className="g3d-card-img"><img src={item.image?.url} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" draggable={false} /></span>
        <span className="g3d-card-body">
          {categoryLabel(item.category) && <small>{categoryLabel(item.category)}</small>}
          <b>{item.title}</b>
          {item.description && <em>{item.description}</em>}
        </span>
      </button>)}
    </div>
    {n > 1 && <div className="g3d-deck-foot">
      <button type="button" className="g3d-arrow" onClick={() => go(-1)} disabled={index <= 0} aria-label="Previous image"><ChevronLeft size={18} /></button>
      <span>{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
      <button type="button" className="g3d-arrow" onClick={() => go(1)} disabled={index >= n - 1} aria-label="Next image"><ChevronRight size={18} /></button>
    </div>}
  </div>;
}
