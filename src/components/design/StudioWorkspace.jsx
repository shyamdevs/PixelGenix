"use client";
import { useEffect, useRef, useState } from "react";
import { legacyToDesign } from "./convertLegacy";
import { StudioCtx } from "./studio/StudioContext";
import useDesignState from "./studio/useDesignState";
import StudioToolbar from "./studio/StudioToolbar";
import InternPagePreview, {PageLinks,useInternPreview} from "./InternPagePreview";
import Canvas from "./studio/Canvas";
import AddPanel from "./studio/AddPanel";
import LayersPanel from "./studio/LayersPanel";
import PopupsPanel from "./studio/PopupsPanel";
import Inspector from "./studio/Inspector";

/** One editing session: the page itself, or one popup (remounted when the scope changes). */
export default function StudioWorkspace({ pageKind = "", design, pageContent = {}, onChange, pageRef, popupApi, leftTab, onLeftTab, token, saving, pageUrl, onSave, legacy }) {
  const previewFrame = useRef(null);
  const st = useDesignState(design, onChange);
  const [device, setDevice] = useState("desktop");
  const popup = popupApi.popups.find(p => p.id === popupApi.scope);
  const internship = !popup && pageUrl === "/services/internship";
  const control = useInternPreview(internship,st,leftTab);
  useEffect(() => {
    const onKey = event => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (mod && key === "z") { event.preventDefault(); event.shiftKey ? st.redo() : st.undo(); }
      else if (mod && key === "y") { event.preventDefault(); st.redo(); }
      else if ((key === "delete" || key === "backspace") && st.sel.bid) { event.preventDefault(); st.removeBlock(st.sel.sid, st.sel.bid); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const importLegacy = () => {
    const list = legacyToDesign(legacy);
    if (!list.length) return;
    if (!st.design.sections.length || window.confirm("Add your form-builder content as new design sections?")) st.addSections(list);
  };
  const tab = id => `flex-1 px-2 py-3 text-[10px] font-bold uppercase tracking-wider ${leftTab === id ? "border-b-2 border-pg-secondary text-pg-secondary-ink" : "text-pg-muted"}`;
  const panels = { layers: internship ? <><PageLinks control={control}/>{design.sections.length>0?<LayersPanel/>:<p className="p-4 text-xs text-pg-muted">Use Add to insert sections below the hero.</p>}</> : <LayersPanel/>, add: <AddPanel />, popups: <PopupsPanel /> };
  return <StudioCtx.Provider value={{ ...st, previewFrame, token, pageRef, pageContent, pageKind, popups: popupApi.popups, popupApi }}>
    <div className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-white shadow-[0_8px_30px_rgba(11,61,145,.05)]">
      <StudioToolbar device={device} onDevice={setDevice} st={st} saving={saving} onSave={onSave} onImport={importLegacy} canImport={!popup && legacy.length > 0} pageUrl={pageUrl} />
      <div className="grid xl:h-[78vh] xl:grid-cols-[260px_minmax(0,1fr)_310px]">
        <aside className="flex max-h-[420px] min-h-0 flex-col border-b border-pg-primary/10 xl:max-h-none xl:border-b-0 xl:border-r">
          <div className="flex border-b border-pg-primary/10">{["layers", "add", "popups"].map(id => <button key={id} onClick={() => onLeftTab(id)} className={tab(id)}>{id}</button>)}</div>
          <div className="min-h-0 flex-1 overflow-y-auto">{panels[leftTab]}</div>
        </aside>
        <div className="flex min-h-[460px] min-w-0 flex-col xl:min-h-0">
          {popup && <div className="flex items-center justify-between gap-3 bg-pg-primary px-4 py-2 text-xs text-white"><span>Editing popup: <b>{popup.name}</b></span><button onClick={() => popupApi.setScope("page")} className="rounded-md bg-white/15 px-3 py-1 font-bold transition hover:bg-white/25">← Back to page</button></div>}
          {internship ? <InternPagePreview control={control} device={device} st={st}><Canvas device={device} /></InternPagePreview> : <Canvas device={device} />}
        </div>
        <aside className="max-h-[560px] min-h-0 overflow-y-auto border-t border-pg-primary/10 xl:max-h-none xl:border-l xl:border-t-0"><Inspector token={token} /></aside>
      </div>
    </div>
  </StudioCtx.Provider>;
}
