"use client";
import { Check, Range } from "./controls";

/** Size settings for the Button block: width, height, padding, font size and corner radius. */
export default function ButtonSizeControls({ p, set }) {
  const ghost = p.variant === "ghost";
  return <div className="space-y-4 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">BUTTON SIZE</p>
    <Check label="Full width button" value={p.fullWidth} onChange={fullWidth => set({ fullWidth })} />
    {!p.fullWidth && <Range label="Width (0 = automatic)" value={p.width || 0} min={0} max={600} step={10} unit="px" onChange={width => set({ width }, "bw")} />}
    <Range label="Height (0 = automatic)" value={p.height || 0} min={0} max={160} step={2} unit="px" onChange={height => set({ height }, "bh")} />
    <Range label="Left / right padding" value={p.padX ?? (ghost ? 4 : 24)} min={0} max={120} step={2} unit="px" onChange={padX => set({ padX }, "bpx")} />
    <Range label="Top / bottom padding" value={p.padY ?? 12} min={0} max={60} step={1} unit="px" onChange={padY => set({ padY }, "bpy")} />
    <Range label="Text size" value={p.fontSize ?? 14} min={10} max={32} unit="px" onChange={fontSize => set({ fontSize }, "bfs")} />
    <Range label="Corner radius" value={p.radius ?? 12} min={0} max={60} unit="px" onChange={radius => set({ radius }, "br")} />
  </div>;
}
