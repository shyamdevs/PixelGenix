import { makeBlock as B, makeSection as S } from "./designModel";
import { uid } from "../admin/pageBuilder";

const textOf = value => String(value ?? "").trim();
function fieldBlocks(fields, hero) {
  const out = [];
  fields.forEach(field => {
    const v = field.value;
    if (field.type === "media") { if (v?.url) out.push(B(v.kind === "video" ? "video" : "image", hero ? 1 : 0, { media: v, alt: field.label })); return; }
    if (!textOf(v) || field.type === "checkbox") return;
    if (field.type === "url") out.push(B("button", 0, { label: field.label || "Open link", href: textOf(v) }));
    else if (["heading", "title"].includes(field.key)) out.push(B("heading", 0, { text: textOf(v), level: hero ? "h1" : "h2", size: hero ? 56 : 42 }));
    else if (["subheading", "subtitle"].includes(field.key)) out.push(B("heading", 0, { text: textOf(v), level: "h3", size: 22 }));
    else out.push(B("text", 0, { text: textOf(v) }));
  });
  return out;
}
function cardsBlock(section) {
  const key = type => section.cardFields?.find(field => field.type === type)?.key;
  const titleKey = section.cardFields?.find(field => ["title", "heading"].includes(field.key))?.key || key("text");
  const descKey = section.cardFields?.find(field => ["description", "content"].includes(field.key))?.key || key("textarea");
  const items = (section.cards || []).map(card => ({ id: uid(), title: textOf(card.values?.[titleKey]), text: textOf(card.values?.[descKey]), href: textOf(card.values?.[key("url")]), media: card.values?.[key("media")] || { kind: "image", source: "url", url: "" } }));
  return items.length ? B("cards", 0, { cols: section.columnsDesktop || 3, items }) : null;
}

/** Copies the old form-builder sections into Design Studio sections so no existing content is lost. */
export function legacyToDesign(sections = []) {
  return sections.filter(section => section.enabled !== false).map(section => {
    const hero = section.type === "hero";
    const blocks = fieldBlocks(section.fields || [], hero);
    const cards = section.type === "cards" ? cardsBlock(section) : null;
    return S(section.name || "Section", { columns: hero && blocks.some(b => b.col === 1) ? 2 : 1, valign: "center", bg: hero ? "soft" : "white", stagger: 100, blocks: cards ? [...blocks, cards] : blocks });
  });
}
