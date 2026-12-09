import { clone } from "../designModel";
import { uid } from "../../admin/pageBuilder";

const fresh = block => ({ ...clone(block), id: uid(), props: block.props?.items ? { ...clone(block.props), items: block.props.items.map(item => ({ ...clone(item), id: uid() })) } : clone(block.props) });
const withSections = (design, sections) => ({ ...design, sections });
export const mapSection = (design, sid, fn) => withSections(design, design.sections.map(s => (s.id === sid ? fn(s) : s)));
export const mapBlock = (design, sid, bid, fn) => mapSection(design, sid, s => ({ ...s, blocks: s.blocks.map(b => (b.id === bid ? fn(b) : b)) }));

export function addSection(design, section, afterId) {
  const list = [...design.sections];
  const at = list.findIndex(s => s.id === afterId);
  list.splice(at < 0 ? list.length : at + 1, 0, section);
  return withSections(design, list);
}
export const removeSection = (design, sid) => withSections(design, design.sections.filter(s => s.id !== sid));
export function moveSection(design, sid, dir) {
  const list = [...design.sections];
  const i = list.findIndex(s => s.id === sid);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return design;
  [list[i], list[j]] = [list[j], list[i]];
  return withSections(design, list);
}
export function reorderSection(design, sid, beforeId) {
  const moving = design.sections.find(s => s.id === sid);
  if (!moving || sid === beforeId) return design;
  const rest = design.sections.filter(s => s.id !== sid);
  const at = rest.findIndex(s => s.id === beforeId);
  rest.splice(at < 0 ? rest.length : at, 0, moving);
  return withSections(design, rest);
}
export function dupSection(design, sid) {
  const source = design.sections.find(s => s.id === sid);
  if (!source) return { design, id: "" };
  const copy = { ...clone(source), id: uid(), name: `${source.name} copy`, blocks: source.blocks.map(fresh) };
  return { design: addSection(design, copy, sid), id: copy.id };
}

export function findBlock(design, bid) {
  for (const section of design.sections) {
    const block = section.blocks.find(b => b.id === bid);
    if (block) return { sid: section.id, block };
  }
  return null;
}
/** target = { sid, col, refId, side } — inserts next to refId, or at the end of the column. */
export function insertBlock(design, block, { sid, col = 0, refId, side = "before" }) {
  return mapSection(design, sid, s => {
    const list = [...s.blocks];
    const ref = list.findIndex(b => b.id === refId);
    list.splice(ref < 0 ? list.length : ref + (side === "after" ? 1 : 0), 0, { ...block, col: ref < 0 ? col : list[ref].col });
    return { ...s, blocks: list };
  });
}
export const removeBlock = (design, sid, bid) => mapSection(design, sid, s => ({ ...s, blocks: s.blocks.filter(b => b.id !== bid) }));
export function relocateBlock(design, bid, target) {
  const found = findBlock(design, bid);
  if (!found || target.refId === bid) return design;
  return insertBlock(removeBlock(design, found.sid, bid), found.block, target);
}
export function dupBlock(design, sid, bid) {
  const found = findBlock(design, bid);
  if (!found) return { design, id: "" };
  const copy = fresh(found.block);
  return { design: insertBlock(design, copy, { sid, refId: bid, side: "after" }), id: copy.id };
}
export function moveBlock(design, sid, bid, dir) {
  return mapSection(design, sid, s => {
    const list = [...s.blocks];
    const i = list.findIndex(b => b.id === bid);
    if (i < 0) return s;
    let j = i + dir;
    while (j >= 0 && j < list.length && list[j].col !== list[i].col) j += dir;
    if (j < 0 || j >= list.length) return s;
    [list[i], list[j]] = [list[j], list[i]];
    return { ...s, blocks: list };
  });
}
