import { ArrowUpRight } from "lucide-react";

// cqw units follow the preview frame / public page width, so type scales identically everywhere.
export const fluid = (size, min = 0.55) => `clamp(${Math.round(size * min)}px, ${(size / 12.8).toFixed(2)}cqw, ${size}px)`;
export const margin = align => ({ marginLeft: align === "left" ? 0 : "auto", marginRight: align === "right" ? 0 : "auto" });

export function HeadingBlock({ p }) {
  const Tag = ["h1", "h2", "h3", "h4"].includes(p.level) ? p.level : "h2";
  return <Tag className="font-display m-0 leading-[1.12] tracking-[-0.03em]" style={{ fontSize: fluid(p.size || 48), textAlign: p.align, fontWeight: p.weight || 800, color: p.color || "var(--ds-fg)" }}>{p.text}</Tag>;
}

export function TextBlock({ p }) {
  return <p className="m-0 whitespace-pre-wrap leading-[1.8]" style={{ fontSize: fluid(p.size || 17, 0.85), textAlign: p.align, color: p.color || "var(--ds-muted)", maxWidth: p.maxWidth || 720, ...margin(p.align) }}>{p.text}</p>;
}

export function ButtonBlock({ p }) {
  const justify = { left: "flex-start", center: "center", right: "flex-end" }[p.align] || "flex-start";
  const looks = {
    solid: { background: "var(--ds-btn-bg)", color: "var(--ds-btn-fg)", border: "2px solid transparent" },
    outline: { background: "transparent", color: "var(--ds-fg)", border: "2px solid var(--ds-fg)" },
    ghost: { background: "transparent", color: "var(--ds-accent)", border: "2px solid transparent", padding: "12px 4px" },
  }[p.variant] || {};
  const size = { fontSize: p.fontSize ?? 14, padding: `${p.padY ?? 12}px ${p.padX ?? (p.variant === "ghost" ? 4 : 24)}px`, borderRadius: p.radius ?? 12, minHeight: p.height || undefined, width: p.fullWidth ? "100%" : p.width || undefined, maxWidth: "100%", justifyContent: "center" };
  const colors = { ...(p.bg ? { background: p.bg } : {}), ...(p.fg ? { color: p.fg, ...(p.variant === "outline" ? { borderColor: p.fg } : {}) } : {}) };
  return <div style={{ display: "flex", justifyContent: justify }}>
    <a href={p.href || "#"} target={p.newTab ? "_blank" : undefined} rel="noreferrer" data-hbg={p.hoverBg || undefined} data-hfg={p.hoverFg || undefined}
      className="ds-btn inline-flex items-center gap-2 font-bold transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
      style={{ ...looks, ...size, ...colors, "--ds-hbg": p.hoverBg || undefined, "--ds-hfg": p.hoverFg || undefined }}>{p.label}{p.arrow !== false && <ArrowUpRight size={16} />}</a>
  </div>;
}

export function QuoteBlock({ p }) {
  return <figure className="m-0 rounded-2xl border-l-4 border-pg-secondary bg-white/60 p-6" style={{ background: "color-mix(in srgb, var(--ds-fg) 6%, transparent)" }}>
    <blockquote className="m-0 text-xl font-semibold leading-8" style={{ color: "var(--ds-fg)" }}>“{p.text}”</blockquote>
    {p.author && <figcaption className="mt-3 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ds-accent)" }}>{p.author}</figcaption>}
  </figure>;
}

export const SpacerBlock = ({ p, editing }) => <div style={{ height: p.height || 48 }} className={editing ? "rounded border border-dashed border-pg-secondary/40" : ""} />;
export const DividerBlock = () => <hr className="m-0 w-full border-0 border-t" style={{ borderColor: "color-mix(in srgb, var(--ds-fg) 18%, transparent)" }} />;
