"use client";
import { useState } from "react";
import { normalizeDesign } from "./designModel";
import { makePopup } from "./popups/popupModel";
import StudioWorkspace from "./StudioWorkspace";

/** Owns which thing is being edited (the page or one popup) and the popup list. */
export default function DesignStudio({ pageKind = "", item, pageRef, token, saving, pageUrl, onContentChange, onSave }) {
  const design = normalizeDesign(item.pageContent?.design);
  const [scope, setScope] = useState("page");
  const [leftTab, setLeftTab] = useState("layers");
  const popup = design.popups.find(p => p.id === scope);
  const save = next => onContentChange({ design: next });
  const change = next => save(popup
    ? { ...design, popups: design.popups.map(p => (p.id === scope ? { ...p, sections: next.sections } : p)) }
    : { ...design, ...next });
  const popupApi = {
    popups: design.popups, scope: popup ? scope : "page",
    setScope: id => { setScope(id); if (id !== "page") setLeftTab("popups"); },
    add() { const created = makePopup(`Popup ${design.popups.length + 1}`); save({ ...design, popups: [...design.popups, created] }); return created.id; },
    update: (id, patch) => save({ ...design, popups: design.popups.map(p => (p.id === id ? { ...p, ...patch } : p)) }),
    remove(id) { save({ ...design, popups: design.popups.filter(p => p.id !== id) }); if (scope === id) setScope("page"); },
  };
  return <StudioWorkspace pageKind={popup ? "" : pageKind} key={popupApi.scope} design={popup ? { version: 1, sections: popup.sections } : design} pageContent={item.pageContent || {}} onChange={change} pageRef={pageRef} popupApi={popupApi}
    leftTab={leftTab} onLeftTab={setLeftTab} token={token} saving={saving} pageUrl={pageUrl} onSave={onSave} legacy={item.pageContent?.sections || []} />;
}
