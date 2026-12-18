"use client";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { coverOf } from "../projectsConfig";
import "./projectFolder.css";

/* One folder = one menu (category) of the Projects page. Its projects sit inside like cards; on hover they fan out and the top card
   keeps changing. Click (or Enter) opens the menu: the page then lists all of its projects. `tone` (0..3) picks the folder colour. */
const SPREAD = [ // position of the card on top (0) ... at the back (4): x, y (% of the card), rotation
  { x: "6%", y: "-58%", r: "5deg" }, { x: "-9%", y: "-46%", r: "-8deg" }, { x: "17%", y: "-44%", r: "11deg" },
  { x: "-20%", y: "-34%", r: "-15deg" }, { x: "3%", y: "-36%", r: "2deg" },
];
const MAX_CARDS = 5;
const initialsOf = text => String(text || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "?";

export default function ProjectFolder({ menu, items = [], tone = 0, onOpen, nouns = ["project", "projects"] }) {
  const [hover, setHover] = useState(false);
  const [shift, setShift] = useState(0);
  const cards = items.slice(0, MAX_CARDS), n = cards.length;
  useEffect(() => {
    if (!hover || n < 2 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => setShift(value => value + 1), 1500);
    return () => clearInterval(id);
  }, [hover, n]);

  return <button type="button" className={`fd t${tone % 4}`} style={{ "--fd-i": tone }} onClick={() => onOpen?.(menu.id)} onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setShift(0); }}
    onFocus={() => setHover(true)} onBlur={() => setHover(false)} aria-label={`Open ${menu.label}, ${items.length} ${items.length === 1 ? nouns[0] : nouns[1]}`}>
    <span className="fd-back" aria-hidden="true" />
    {cards.map((item, index) => {
      const pos = ((index - shift) % n + n) % n, cover = coverOf(item), s = SPREAD[pos];
      return <span key={item.id} className="fd-card" aria-hidden="true" style={{ "--p": pos, "--z": n - pos, "--x": s.x, "--y": s.y, "--r": s.r }}>
        {/* a video cover is only loaded while the folder is open: six folders x five videos each decoded behind blurred glass is what made scrolling heavy */}
        {cover && (cover.kind !== "video" || hover) ? (cover.kind === "video" ? <video src={`${cover.url}#t=0.5`} muted playsInline preload="metadata" /> : <img src={cover.url} alt="" loading="lazy" decoding="async" />) : <i>{initialsOf(item.title)}</i>}
        <b>{item.title}{item.year ? ` · ${item.year}` : ""}</b>
      </span>;
    })}
    <span className="fd-front">
      <span className="fd-name">{menu.label}</span>
      <span className="fd-sub">{items.length} {items.length === 1 ? nouns[0] : nouns[1]}</span>
      <span className="fd-go" aria-hidden="true"><Plus size={18} /></span>
    </span>
  </button>;
}