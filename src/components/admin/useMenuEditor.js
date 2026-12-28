"use client";

import { useEffect, useState } from "react";
import { prepareSoftwareStudio } from "./softwareLayers";
import { prepareCrmStudio } from "./crmLayers";
import { prepareShieldStudio } from "./shieldLayers";
import { prepareRelayStudio } from "./relayLayers";
import { prepareAltitudeStudio } from "./altitudeLayers";
import { prepareApexStudio } from "./apexLayers";
import { prepareForgeStudio } from "./forgeLayers";
import { prepareParadeStudio } from "./paradeLayers";
import { request } from "../../api";

import { uid, normalizeMenu, makeSection, missingRequired } from "./pageBuilder";
const emptyMedia = () => ({ kind: "image", source: "url", url: "" });

function popupRefsInSections(sections = []) {
  const refs = new Set();
  for (const section of sections) for (const block of section.blocks || []) {
    if (block.popupId && block.popupId !== "none") refs.add(block.popupId);
    for (const item of block.props?.items || []) if (item.popupId && item.popupId !== "none") refs.add(item.popupId);
  }
  return refs;
}

function requiredPopupIds(sections, popups = []) {
  const byId = new Map(popups.map(popup => [popup.id, popup]));
  const required = new Set();
  const queue = [...popupRefsInSections(sections)];
  while (queue.length) {
    const id = queue.shift();
    if (!id || required.has(id)) continue;
    required.add(id);
    const popup = byId.get(id);
    if (popup) for (const nested of popupRefsInSections(popup.sections || [])) if (!required.has(nested)) queue.push(nested);
  }
  return required;
}

function remapPopupRefs(sections, idMap) {
  return (sections || []).map(section => ({
    ...section,
    blocks: (section.blocks || []).map(block => ({
      ...block,
      ...(block.popupId ? { popupId: idMap.get(block.popupId) || block.popupId } : {}),
      ...(Array.isArray(block.props?.items) ? { props: {
        ...block.props,
        items: block.props.items.map(item => ({
          ...item,
          ...(item.popupId ? { popupId: idMap.get(item.popupId) || item.popupId } : {}),
        })),
      } } : {}),
    })),
  }));
}

export default function useMenuEditor(token) {
  const [menu, setMenu] = useState([]);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    request("/admin/menu", { token }).then(data => { if (active) setMenu(prepareSoftwareStudio(prepareCrmStudio(prepareShieldStudio(prepareRelayStudio(prepareAltitudeStudio(prepareApexStudio(prepareForgeStudio(prepareParadeStudio(normalizeMenu(data)))))))))); })
      .catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [token]);
  const updateMenu = (id, patch) => setMenu(old => old.map(item => item.id === id ? { ...item, ...patch } : item));
  const updateChild = (parentId, childId, patch) => updateMenu(parentId, { items: menu.find(item => item.id === parentId)?.items.map(child => child.id === childId ? { ...child, ...patch } : child) || [] });
  const addMenu = () => {
    const item = { id: uid(), label: "New menu", slug: `new-menu-${Date.now().toString().slice(-5)}`, type: "dropdown", enabled: true, items: [], pageContent: { sections: [makeSection("hero")] } };
    setMenu(old => [...old, item]);
    return item.id;
  };
  const addChild = parentId => {
    const child = { id: uid(), label: "New submenu", slug: `new-submenu-${Date.now().toString().slice(-5)}`, enabled: true, pageContent: { sections: [makeSection("hero")] } };
    updateMenu(parentId, { type: "dropdown", items: [...(menu.find(item => item.id === parentId)?.items || []), child] });
    return child.id;
  };
  const removeMenu = id => setMenu(old => old.filter(item => item.id !== id));
  const removeChild = (parentId, childId) => updateMenu(parentId, { items: menu.find(item => item.id === parentId)?.items.filter(child => child.id !== childId) || [] });
  function updateCard(parentId, childId, cardId, patch) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const cards = (page?.cards || []).map(card => card.id === cardId ? { ...card, ...patch } : card);
    const change = { pageContent: { ...page, cards } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  function addCard(parentId, childId) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const cards = [...(page?.cards || []), { id: uid(), title: "", shortInfo: "", description: "", liveUrl: "", media: emptyMedia() }];
    const change = { pageContent: { ...page, cards } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  function removeCard(parentId, childId, cardId) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const change = { pageContent: { ...page, cards: (page?.cards || []).filter(card => card.id !== cardId) } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  function updateSection(parentId, childId, sectionId, patch) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const sections = (page?.sections || []).map(section => section.id === sectionId ? { ...section, ...patch } : section);
    const change = { pageContent: { ...page, sections } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  function addSection(parentId, childId, type) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const section = makeSection(type);
    const change = { pageContent: { ...page, sections: [...(page?.sections || []), section] } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
    return section.id;
  }
  function removeSection(parentId, childId, sectionId) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const change = { pageContent: { ...page, sections: (page?.sections || []).filter(section => section.id !== sectionId) } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  function reorderSection(parentId, childId, sectionId, direction) {
    const target = menu.find(item => item.id === parentId);
    const page = childId ? target?.items?.find(child => child.id === childId)?.pageContent : target?.pageContent;
    const sections = [...(page?.sections || [])];
    const index = sections.findIndex(section => section.id === sectionId);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= sections.length) return;
    [sections[index], sections[next]] = [sections[next], sections[index]];
    const change = { pageContent: { ...page, sections } };
    if (childId) updateChild(parentId, childId, change); else updateMenu(parentId, change);
  }
  const orderNote = () => { setNotice("Order changed. Click Save to show it on the website."); setError(""); };
  const placeBefore = (list, moving, beforeId) => { const rest = list.filter(entry => entry.id !== moving.id); const at = rest.findIndex(entry => entry.id === beforeId); rest.splice(at < 0 ? rest.length : at, 0, moving); return rest; };
  const swap = (list, id, dir) => { const i = list.findIndex(entry => entry.id === id); const j = i + dir; if (i < 0 || j < 0 || j >= list.length) return list; const copy = [...list]; [copy[i], copy[j]] = [copy[j], copy[i]]; return copy; };
  /** Drop a menu before another menu (beforeId "" = move to the end). */
  const moveMenu = (id, beforeId) => { setMenu(old => { const moving = old.find(item => item.id === id); return moving && id !== beforeId ? placeBefore(old, moving, beforeId) : old; }); orderNote(); };
  const shiftMenu = (id, dir) => { setMenu(old => swap(old, id, dir)); orderNote(); };
  /** Move a submenu inside its menu or into another menu (beforeId "" = end of that menu). */
  const moveChild = (childId, toParentId, beforeId) => {
    setMenu(old => {
      const moving = old.flatMap(item => item.items || []).find(child => child.id === childId);
      if (!moving || childId === beforeId) return old;
      return old.map(item => {
        const items = (item.items || []).filter(child => child.id !== childId);
        return item.id === toParentId ? { ...item, type: "dropdown", items: placeBefore(items, moving, beforeId) } : { ...item, items };
      });
    });
    orderNote();
  };
  const shiftChild = (parentId, childId, dir) => { setMenu(old => old.map(item => item.id === parentId ? { ...item, items: swap(item.items || [], childId, dir) } : item)); orderNote(); };

  /** Moves a full Design Studio section between any two menu/submenu pages. */
  function moveSectionBetweenPages(sourceRef, targetRef, sectionId) {
    if (!sourceRef?.parentId || !targetRef?.parentId || !sectionId) return false;
    if (sourceRef.parentId === targetRef.parentId && (sourceRef.childId || "") === (targetRef.childId || "")) return false;
    const findPage = (list, ref) => {
      const parent = list.find(item => item.id === ref.parentId);
      return ref.childId ? parent?.items?.find(child => child.id === ref.childId)?.pageContent : parent?.pageContent;
    };
    const sourcePage = findPage(menu, sourceRef);
    const targetPage = findPage(menu, targetRef);
    const sourceDesign = sourcePage?.design || { version: 1, sections: [], popups: [] };
    const targetDesign = targetPage?.design || { version: 1, sections: [], popups: [] };
    const section = sourceDesign.sections?.find(entry => entry.id === sectionId);
    if (!section || !targetPage) return false;
    const sourceSectionsAfterMove = (sourceDesign.sections || []).filter(entry => entry.id !== sectionId);
    const requiredByMovedSection = requiredPopupIds([section], sourceDesign.popups || []);
    const requiredByRemainingSections = requiredPopupIds(sourceSectionsAfterMove, sourceDesign.popups || []);
    const referencedPopups = (sourceDesign.popups || []).filter(popup => requiredByMovedSection.has(popup.id));
    const idMap = new Map();
    const popupsToAdd = [];
    for (const popup of referencedPopups) {
      const existing = (targetDesign.popups || []).find(entry => entry.id === popup.id);
      if (existing && JSON.stringify(existing) !== JSON.stringify(popup)) {
        idMap.set(popup.id, uid());
        popupsToAdd.push(popup);
      } else {
        idMap.set(popup.id, popup.id);
        if (!existing) popupsToAdd.push(popup);
      }
    }
    const remappedPopups = popupsToAdd.map(popup => ({
      ...popup,
      id: idMap.get(popup.id) || popup.id,
      sections: remapPopupRefs(popup.sections || [], idMap),
    }));
    let movedSection = remapPopupRefs([JSON.parse(JSON.stringify(section))], idMap)[0];
    if (targetDesign.sections?.some(entry => entry.id === sectionId)) movedSection = { ...movedSection, id: uid() };
    const popupIdsToRemoveFromSource = [...requiredByMovedSection].filter(id => !requiredByRemainingSections.has(id));
    const sourcePopupsAfterMove = (sourceDesign.popups || []).filter(popup => !popupIdsToRemoveFromSource.includes(popup.id));
    const changePage = (list, ref, update) => list.map(parent => {
      if (parent.id !== ref.parentId) return parent;
      if (!ref.childId) return { ...parent, pageContent: update(parent.pageContent || {}) };
      return {
        ...parent,
        items: (parent.items || []).map(child => child.id === ref.childId
          ? { ...child, pageContent: update(child.pageContent || {}) }
          : child),
      };
    });

    setMenu(old => {
      let next = changePage(old, sourceRef, page => {
        const design = page.design || { version: 1, sections: [], popups: [] };
        return { ...page, builderVersion: true, design: {
          ...design,
          sections: sourceSectionsAfterMove,
          popups: sourcePopupsAfterMove,
        } };
      });
      next = changePage(next, targetRef, page => {
        const design = page.design || { version: 1, sections: [], popups: [] };
        return { ...page, builderVersion: true, design: {
          ...design,
          sections: [...(design.sections || []), movedSection],
          popups: [...(design.popups || []), ...remappedPopups],
        } };
      });
      return next;
    });
    const destinationName = targetRef.childId
      ? menu.find(item => item.id === targetRef.parentId)?.items?.find(child => child.id === targetRef.childId)?.label
      : menu.find(item => item.id === targetRef.parentId)?.label;
    setNotice(`Section moved to ${destinationName || "the selected page"}. Click Save to publish the change.`);
    setError("");
    return true;
  }

  async function save() {
    const missing = missingRequired(menu);
    if (missing) { setError(`Please complete required field: ${missing}`); return; }
    setSaving(true); setError(""); setNotice("");
    try { const result = await request("/admin/menu", { method: "PUT", token, body: JSON.stringify(menu) }); setMenu(prepareSoftwareStudio(prepareCrmStudio(prepareShieldStudio(prepareRelayStudio(prepareAltitudeStudio(prepareApexStudio(prepareForgeStudio(prepareParadeStudio(normalizeMenu(result.menu)))))))))); setNotice("Menu, section forms and page content saved to MongoDB."); }
    catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  return { menu, busy, saving, error, notice, addMenu, addChild, updateMenu, updateChild, removeMenu, removeChild, addCard, updateCard, removeCard, updateSection, addSection, removeSection, reorderSection, moveMenu, shiftMenu, moveChild, shiftChild, moveSectionBetweenPages, save };
}
