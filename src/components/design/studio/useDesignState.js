"use client";
import { useRef, useState } from "react";
import { makeBlock, makeSection } from "../designModel";
import * as ops from "./designOps";

/** Selection, undo/redo history and every edit action for the Design Studio. */
export default function useDesignState(design, onChange) {
  const [sel, setSel] = useState({ sid: "", bid: "" });
  const [replayKey, setReplayKey] = useState(0);
  const past = useRef([]);
  const future = useRef([]);
  const last = useRef({ key: "", t: 0 });
  const select = (sid, bid = "") => setSel({ sid, bid });
  function apply(next, key) {
    const now = Date.now();
    const typing = key && last.current.key === key && now - last.current.t < 900;
    if (!typing) past.current = [...past.current.slice(-39), design];
    future.current = [];
    last.current = { key: key || "", t: now };
    onChange(next);
  }
  const k = (prefix, id, key) => (key ? `${prefix}${id}${key}` : "");
  const addBlock = (type, target = {}) => {
    let base = design;
    let sid = target.sid || sel.sid || design.sections.at(-1)?.id;
    if (!sid) { const section = makeSection("Section"); base = ops.addSection(base, section); sid = section.id; }
    const block = makeBlock(type, target.col ?? 0);
    apply(ops.insertBlock(base, block, { ...target, sid }));
    select(sid, block.id);
  };
  return {
    design, sel, select, replayKey, replay: () => setReplayKey(n => n + 1), addBlock,
    canUndo: past.current.length > 0, canRedo: future.current.length > 0,
    undo() { if (!past.current.length) return; future.current.push(design); last.current = { key: "", t: 0 }; onChange(past.current.pop()); },
    redo() { if (!future.current.length) return; past.current.push(design); last.current = { key: "", t: 0 }; onChange(future.current.pop()); },
    updateSection: (sid, patch, key) => apply(ops.mapSection(design, sid, s => ({ ...s, ...patch })), k("s", sid, key)),
    updateBlock: (sid, bid, patch, key) => apply(ops.mapBlock(design, sid, bid, b => ({ ...b, ...patch })), k("b", bid, key)),
    updateProps: (sid, bid, patch, key) => apply(ops.mapBlock(design, sid, bid, b => ({ ...b, props: { ...b.props, ...patch } })), k("p", bid, key)),
    updateAnim: (sid, bid, patch, key) => bid
      ? apply(ops.mapBlock(design, sid, bid, b => ({ ...b, anim: { ...b.anim, ...patch } })), k("a", bid, key))
      : apply(ops.mapSection(design, sid, s => ({ ...s, anim: { ...s.anim, ...patch } })), k("a", sid, key)),
    addSection(section) { apply(ops.addSection(design, section, sel.sid)); select(section.id); },
    addSections(list) { apply({ ...design, sections: [...design.sections, ...list] }); if (list[0]) select(list[0].id); },
    removeSection(sid) { apply(ops.removeSection(design, sid)); select(""); },
    moveSection: (sid, dir) => apply(ops.moveSection(design, sid, dir)),
    reorderSection: (sid, beforeId) => apply(ops.reorderSection(design, sid, beforeId)),
    dupSection(sid) { const result = ops.dupSection(design, sid); apply(result.design); select(result.id); },
    removeBlock(sid, bid) { apply(ops.removeBlock(design, sid, bid)); select(sid); },
    dupBlock(sid, bid) { const result = ops.dupBlock(design, sid, bid); apply(result.design); select(sid, result.id); },
    moveBlock: (sid, bid, dir) => apply(ops.moveBlock(design, sid, bid, dir)),
    drop(data, target) {
      if (data.kind === "new") addBlock(data.type, target);
      else if (data.kind === "block") { apply(ops.relocateBlock(design, data.bid, target)); select(target.sid, data.bid); }
    },
  };
}
