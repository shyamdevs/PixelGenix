"use client";
import { useState } from "react";
// import { margin } from "./TextBlocks";
import { cardHover } from "./cardHover";
import { effectivePopup, triggerProps, usePopup } from "../popups/PopupContext";

/** Small pill label, e.g. "HOW WE WORK". */

/** Small pill label, e.g. "HOW WE WORK". */
export function BadgeBlock({ p }) {
  const justify = {
    left: "flex-start",
    center: "center",
    right: "flex-end",
  }[p.align] || "center";

  const color = p.color || "var(--ds-accent)";

  return (
    <div
      className="flex w-full"
      style={{ justifyContent: justify }}
    >
      <span
        className="rounded-full px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[1.6px]"
        style={{
          color,
          background:
            p.bg ||
            "color-mix(in srgb, var(--ds-accent) 12%, transparent)",
          border:
            "1px solid color-mix(in srgb, var(--ds-accent) 35%, transparent)",
        }}
      >
        {p.text}
      </span>
    </div>
  );
}

/** Numbered process cards: number badge, small tag on the right, title and text. */
export function StepsBlock({ p, editing, popupId }) {
  const { open } = usePopup();
  const [hot, setHot] = useState(-1);
  const cols = Math.min(4, Math.max(1, p.cols || 3));
  const vars = { "--ds-cols": cols, "--ds-cols-tab": Math.min(cols, 2), "--ds-cols-mob": 1, "--ds-gap": "24px" };
  return <div className="ds-grid" style={vars}>
    {(p.items || []).map((item, index) => <article key={item.id} {...cardHover(p)} {...triggerProps(open, effectivePopup(item, popupId), editing)} onMouseEnter={() => setHot(index)} onMouseLeave={() => setHot(-1)} className={`ds-card ${effectivePopup(item, popupId) && !editing ? "cursor-pointer" : ""} rounded-[20px] border border-pg-primary/[0.07] bg-white p-7 shadow-[0_14px_40px_rgba(11,61,145,.07)]`}>
      <div className="flex items-center justify-between gap-3">
        <span data-own={item.numColor ? "" : undefined} className="ds-num grid h-10 w-10 place-items-center text-[13px] font-extrabold text-white" style={{ background: hot === index && (item.hoverColor || p.hoverBadge) ? item.hoverColor || p.hoverBadge : item.color || (index % 2 === 1 ? "#3ba7f2" : "#0b3d91"), color: item.numColor || undefined, transition: "background-color .3s ease", borderRadius: p.shape === "circle" ? "50%" : 10 }}>{item.number}</span>
        {p.showTag !== false && item.tag && <span data-own={item.tagColor ? "" : undefined} className="ds-tag text-[10px] font-extrabold uppercase tracking-[1.2px] text-pg-secondary-ink" style={item.tagColor ? { color: item.tagColor } : undefined}>{item.tag}</span>}
      </div>
      <h3 className="font-display mb-0 mt-6 text-lg font-extrabold text-pg-primary">{item.title}</h3>
      {item.text && <p className="mb-0 mt-2.5 text-[13px] leading-7 text-pg-ink">{item.text}</p>}
    </article>)}
  </div>;
}
