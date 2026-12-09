export const uid = () => globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
export const slugify = value => String(value || "page").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90) || "page";
const media = () => ({ kind: "image", source: "url", url: "" });
export function makeField(label, key, type = "text", value = "") {
  return { id: uid(), key, label, type, value, placeholder: `Enter ${label.toLowerCase()}`, helpText: "", required: false, options: [] };
}
const heroFields = () => [
  makeField("Heading", "heading"), makeField("Subheading", "subheading"),
  makeField("Description", "description", "textarea"), makeField("Hero media", "media", "media", media()),
];
const cardFields = () => [
  makeField("Project title", "title"), makeField("Short description", "shortInfo"),
  makeField("Description", "description", "textarea"), makeField("Live website link", "liveUrl", "url"),
  makeField("Card image or video", "media", "media", media()),
];
export function makeSection(type) {
  const names = { hero: "Hero section", cards: "Card grid", content: "Content section", custom: "Custom section" };
  return {
    id: uid(), name: names[type] || names.custom, type, enabled: true,
    columnsDesktop: 3, columnsTablet: 2, columnsMobile: 1,
    mediaWidth: "100%", mediaHeight: type === "hero" ? "520px" : "auto", objectFit: "cover",
    fields: type === "hero" ? heroFields() : type === "cards" ? [makeField("Section heading", "heading"), makeField("Section introduction", "intro", "textarea")] : type === "content" ? [makeField("Heading", "heading"), makeField("Content", "content", "textarea")] : [],
    cardFields: type === "cards" ? cardFields() : [], cards: [],
  };
}
function normalizeField(field) {
  return { ...makeField(field.label || "Field", field.key || "field", field.type || "text"), ...field, id: field.id || uid(), options: field.options || [] };
}
export function normalizeSection(section) {
  return { ...makeSection(section.type || "custom"), ...section,
    fields: (section.fields || []).map(normalizeField), cardFields: (section.cardFields || []).map(normalizeField),
    cards: (section.cards || []).map(card => ({ ...card, id: card.id || uid(), values: card.values || {} })),
  };
}
function fromLegacy(page) {
  const sections = [];
  const hero = makeSection("hero");
  hero.fields.forEach(field => {
    if (field.key === "heading") field.value = page.title || "";
    if (field.key === "subheading") field.value = page.subtitle || "";
    if (field.key === "description") field.value = page.description || page.body || "";
    if (field.key === "media") field.value = page.heroMedia || media();
  });
  sections.push(hero);
  if (page.cards?.length) {
    const grid = makeSection("cards");
    grid.cards = page.cards.map(card => ({ id: card.id || uid(), values: {
      title: card.title || "", shortInfo: card.shortInfo || "", description: card.description || "",
      liveUrl: card.liveUrl || "", media: card.media || media(),
    } }));
    sections.push(grid);
  }
  return sections;
}
export function normalizePage(page, label) {
  const value = page || {};
  const sections = value.builderVersion ? (value.sections || []).map(normalizeSection) : value.sections?.length ? value.sections.map(normalizeSection) : fromLegacy(value);
  return { title: label || "", subtitle: "", description: "", body: "", heroMedia: media(), cards: [], ...value, builderVersion: true, sections };
}
export const normalizeMenu = data => data.map(item => ({ ...item, slug: item.slug || slugify(item.label), pageContent: normalizePage(item.pageContent, item.label), items: (item.items || []).map(child => ({ ...child, slug: child.slug || slugify(child.label), pageContent: normalizePage(child.pageContent, child.label) })) }));

export function missingRequired(menu) {
  for (const item of menu) {
    const pages = [{ label: item.label, page: item.pageContent }, ...(item.items || []).map(child => ({ label: `${item.label} → ${child.label}`, page: child.pageContent }))];
    for (const entry of pages) for (const section of entry.page?.sections || []) {
      for (const field of section.fields || []) {
        const value = field.value;
        if (field.required && (field.type === "media" ? !value?.url : field.type === "checkbox" ? !value : !String(value ?? "").trim())) return `${entry.label} / ${section.name}: ${field.label}`;
      }
      for (const card of section.cards || []) for (const field of section.cardFields || []) {
        const value = card.values?.[field.key];
        if (field.required && (field.type === "media" ? !value?.url : field.type === "checkbox" ? !value : !String(value ?? "").trim())) return `${entry.label} / ${section.name}: ${field.label} in a card`;
      }
    }
  }
  return "";
}
