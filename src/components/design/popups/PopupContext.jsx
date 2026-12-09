"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import PopupModal from "./PopupModal";

const PopupCtx = createContext({ open: () => {} });
export const usePopup = () => useContext(PopupCtx);

/** Props that turn any element into a popup trigger (not applied inside the admin editor). */
export function triggerProps(open, popupId, editing) {
  if (!popupId || editing) return {};
  return {
    role: "button", tabIndex: 0,
    onClick: () => open(popupId),
    onKeyDown: event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(popupId); } },
  };
}

/** Popup for one card: its own choice, "none" to switch it off, otherwise the block default. */
export const effectivePopup = (item, fallback) => (item.popupId === "none" ? "" : item.popupId || fallback || "");

export function PopupProvider({ popups = [], children }) {
  const [openId, setOpenId] = useState("");
  const open = useCallback(id => { if (popups.some(popup => popup.id === id)) setOpenId(id); }, [popups]);
  const close = useCallback(() => setOpenId(""), []);
  useEffect(() => {
    const timers = popups.filter(popup => popup.autoOpen > 0).map(popup => {
      const key = `pg-popup-${popup.id}`;
      try { if (popup.oncePerSession !== false && sessionStorage.getItem(key)) return 0; } catch { /* storage unavailable */ }
      return setTimeout(() => { setOpenId(popup.id); try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ } }, popup.autoOpen * 1000);
    });
    return () => timers.forEach(timer => timer && clearTimeout(timer));
  }, [popups]);
  const value = useMemo(() => ({ open }), [open]);
  const current = popups.find(popup => popup.id === openId);
  return <PopupCtx.Provider value={value}>{children}{current && <PopupModal popup={current} onClose={close} />}</PopupCtx.Provider>;
}
