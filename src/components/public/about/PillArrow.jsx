"use client";
import { ArrowRight } from "lucide-react";

/**
 * Outlined pill button with the hover from the reference video: the outline collapses from the whole pill into a
 * circle around the arrow, while the label stays put. `tone` = "dark" (dark text) or "light" (white text).
 * Renders an <a> when href is given, otherwise a <span> (so it can sit inside a link that is already clickable).
 */
export default function PillArrow({ children, href, tone = "dark", className = "", ...rest }) {
  const color = tone === "light" ? "text-white" : "text-pg-ink";
  const body = <>
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-full rounded-full border border-current transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/pill:w-11" />
    <span className="relative pl-5 pr-1 text-[15px] font-medium transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/pill:-translate-x-1.5">{children}</span>
    <span className="relative grid size-11 shrink-0 place-items-center"><ArrowRight size={18} strokeWidth={1.6} className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/pill:translate-x-0.5" /></span>
  </>;
  const cls = `group/pill relative inline-flex h-11 items-center ${color} ${className}`;
  return href ? <a href={href} className={cls} {...rest}>{body}</a> : <span className={cls} {...rest}>{body}</span>;
}
