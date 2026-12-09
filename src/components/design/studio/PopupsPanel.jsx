"use client";
import { useContext, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { StudioCtx } from "./StudioContext";
import PopupSettings from "./PopupSettings";

export default function PopupsPanel() {
  const { popupApi } = useContext(StudioCtx);
  const { popups, scope, setScope, add, remove } = popupApi;
  const [picked, setPicked] = useState(scope !== "page" ? scope : "");
  const chosen = popups.find(popup => popup.id === picked);
  return <div className="space-y-3 p-3">
    <p className="text-[10px] leading-4 text-pg-muted">Design a popup once, then open it from any button, text, image or card using that block&apos;s <b>Click action</b>.</p>
    <button onClick={() => setPicked(add())} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2.5 text-[11px] font-bold text-pg-secondary-ink transition hover:bg-pg-bg"><Plus size={13} />New popup</button>
    {popups.map(popup => <div key={popup.id} className={`group flex items-center gap-1 rounded-lg px-2 ${picked === popup.id ? "bg-pg-bg" : "hover:bg-pg-bg-soft"}`}>
      <button onClick={() => setPicked(popup.id)} className={`min-w-0 flex-1 truncate py-2 text-left text-[11px] ${picked === popup.id ? "font-bold text-pg-secondary-ink" : "font-semibold text-pg-ink"}`}>{popup.name}{scope === popup.id ? " · editing" : ""}</button>
      <button title="Delete popup" onClick={() => window.confirm(`Delete popup "${popup.name}"?`) && (remove(popup.id), picked === popup.id && setPicked(""))} className="grid h-6 w-6 place-items-center rounded-md text-pg-muted opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"><Trash2 size={12} /></button>
    </div>)}
    {!popups.length && <p className="px-1 text-center text-[11px] text-pg-muted">No popups yet.</p>}
    {chosen && <PopupSettings key={chosen.id} popup={chosen} api={popupApi} />}
  </div>;
}
