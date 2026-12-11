/** Projects page: shared helpers for the public page and the admin form. */
export const PROJECT_PREVIEW_COUNT = 4; // two rows of 2 cards per category on the "All projects" view
export const projectsOf = (list = [], menuId) => list.filter(item => item.menuId === menuId);

export const DEFAULT_PROJECT_SETTINGS = {
  brandName: "PIXELGenix",
  brandTagline: "Project archive",
  searchPlaceholder: "Search projects…",
  groupTitle: "Browse",
  featuredTitle: "Featured",
  ctaTitle: "Start a project",
  ctaButton: "Talk",
  ctaLink: "/menu/contact-us",
};
export const projectSettings = (saved = {}) => {
  const merged = { ...DEFAULT_PROJECT_SETTINGS };
  Object.keys(DEFAULT_PROJECT_SETTINGS).forEach(key => { if (String(saved?.[key] || "").trim()) merged[key] = String(saved[key]).trim(); });
  merged.logoUrl = String(saved?.logo?.url || "").trim();
  merged.clickSoundUrl = String(saved?.clickSound?.url || "").trim();
  merged.clickSoundEnabled = saved?.clickSoundEnabled !== false;
  const volume = Number(saved?.clickSoundVolume);
  merged.clickSoundVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.6;
  return merged;
};

/** The picture a card shows: the first image of the project; otherwise the first video (shown muted). */
export const coverOf = item => {
  const media = item?.media || [];
  return media.find(entry => entry?.url && entry.kind !== "video") || media.find(entry => entry?.url) || null;
};

/* ---- Search: title, client, category, tags, summary and category (menu) name; every typed word must match somewhere. ---- */
export const norm = text => String(text || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
export function searchProjects(list = [], menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const phrase = norm(query);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "";
  return list
    .map(item => {
      const title = norm(item.title), client = norm(item.client), category = norm(item.category), tags = (item.tags || []).map(norm), menu = norm(labelOf(item.menuId)), summary = norm(item.summary);
      const hay = [title, client, category, menu, summary, ...tags].join(" ");
      if (!words.every(word => hay.includes(word))) return null;
      // best first: title > client > tag > category / menu > summary
      const score = (title.includes(phrase) ? 6 : 0) + (title.startsWith(phrase) ? 2 : 0) + (client.includes(phrase) ? 3 : 0) + (tags.some(tag => tag.includes(phrase)) ? 3 : 0) + (category.includes(phrase) || menu.includes(phrase) ? 2 : 0);
      return { item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map(entry => entry.item);
}
export function searchProjectMenus(menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  return words.length ? menus.filter(menu => words.every(word => norm(menu.label).includes(word))) : [];
}

/** Suggestions of the Ctrl K search box: matching categories, project titles, clients and tags. */
export function projectSuggestions(list = [], menus = [], query = "", limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const out = [], seen = new Set();
  const add = (type, text, extra = {}) => { const key = `${type}:${norm(text)}`; if (text && !seen.has(key)) { seen.add(key); out.push({ type, text, ...extra }); } };
  menus.forEach(menu => { if (norm(menu.label).includes(q)) add("menu", menu.label, { menuId: menu.id }); });
  list.forEach(item => { if (norm(item.title).includes(q)) add("title", item.title); });
  list.forEach(item => { if (norm(item.client).includes(q)) add("client", item.client); });
  list.forEach(item => (item.tags || []).forEach(tag => { if (norm(tag).includes(q)) add("tag", tag); }));
  return out.slice(0, limit);
}
