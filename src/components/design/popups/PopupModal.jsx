"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import SectionView from "../SectionView";
import { keyframeFor } from "../animationPresets";
import { POPUP_WIDTHS } from "./popupModel";
import { modernColor } from "../legacyPalette";
import { FormSourceCtx } from "./formSource";

/** The visitor-facing popup: dim overlay + panel that shows the sections designed for it. */
export default function PopupModal({ popup, onClose }) {
  const panel = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const onKey = event => { if (event.key === "Escape") onClose(); };
    const overflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; previous?.focus?.(); };
  }, [onClose]);
  const full = popup.size === "full";
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const animation = popup.anim && popup.anim !== "none" && !reduce ? `${keyframeFor(popup.anim)} 500ms cubic-bezier(.22,1,.36,1) both` : undefined;
  return <div className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={popup.name}>
    <div className="absolute inset-0 backdrop-blur-[3px]" style={{ background: `rgba(10,23,64,${(popup.overlay ?? 55) / 100})` }} onClick={popup.closeOnOverlay !== false ? onClose : undefined} />
    <div ref={panel} tabIndex={-1} className="relative w-full overflow-hidden outline-none" style={{ maxWidth: full ? "100%" : POPUP_WIDTHS[popup.size] || 640, height: full ? "100%" : undefined, background: modernColor(popup.bg) || "#ffffff", borderRadius: full ? 0 : popup.radius ?? 24, boxShadow: "0 30px 90px rgba(11,61,145,.35)", animation }}>
      {popup.showClose !== false && <button type="button" onClick={onClose} aria-label="Close popup" className="absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full bg-pg-primary/85 text-white transition hover:bg-pg-primary-dark"><X size={16} /></button>}
      <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]" style={{ height: full ? "100%" : undefined }}>
        <FormSourceCtx.Provider value={popup.name || "Popup"}><div className="ds-root">{(popup.sections || []).filter(section => section.enabled !== false).map(section => <SectionView key={section.id} section={section} />)}</div></FormSourceCtx.Provider>
      </div>
    </div>
  </div>;
}
