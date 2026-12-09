"use client";
import { PencilRuler } from "lucide-react";
import { ENTRANCE } from "../animationPresets";
import { POPUP_SIZES } from "../popups/popupModel";
import { Check, ColorField, Range, Select, TextField } from "./controls";

/** Look and behaviour of one popup. `api` comes from the Design Studio. */
export default function PopupSettings({ popup, api }) {
  const set = (patch) => api.update(popup.id, patch);
  const editing = api.scope === popup.id;
  return <div className="space-y-4 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <button onClick={() => (editing ? api.setScope("page") : api.setScope(popup.id))} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-pg-primary px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-pg-primary-dark"><PencilRuler size={13} />{editing ? "Back to the page" : "Design this popup"}</button>
    <TextField label="Popup name" value={popup.name} onChange={name => set({ name })} />
    <Select label="Size" value={popup.size} onChange={size => set({ size })} options={POPUP_SIZES} />
    <ColorField label="Popup background" value={popup.bg === "#ffffff" ? "" : popup.bg} onChange={bg => set({ bg: bg || "#ffffff" })} empty="White" clear="Back to white" />
    <Range label="Corner radius" value={popup.radius ?? 24} min={0} max={48} unit="px" onChange={radius => set({ radius })} />
    <Range label="Background dimming" value={popup.overlay ?? 55} min={0} max={90} step={5} unit="%" onChange={overlay => set({ overlay })} />
    <Select label="Opening animation" value={popup.anim || "zoomIn"} onChange={anim => set({ anim })} options={ENTRANCE} />
    <Check label="Show close (X) button" value={popup.showClose !== false} onChange={showClose => set({ showClose })} />
    <Check label="Close when the dark area is clicked" value={popup.closeOnOverlay !== false} onChange={closeOnOverlay => set({ closeOnOverlay })} />
    <Range label="Open automatically after (0 = only on click)" value={popup.autoOpen || 0} min={0} max={60} unit="s" onChange={autoOpen => set({ autoOpen })} />
    {popup.autoOpen > 0 && <Check label="Show only once per visit" value={popup.oncePerSession !== false} onChange={oncePerSession => set({ oncePerSession })} />}
  </div>;
}
