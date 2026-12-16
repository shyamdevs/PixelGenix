/** Classes section of the Courses page: search helpers (same behaviour as the Projects page search). */
import { norm } from "../projectsConfig";
export { searchProjectMenus as searchClassMenus } from "../projectsConfig";

const menuLabelOf = (menus, id) => menus.find(menu => menu.id === id)?.label || "";

/** Every typed word must match the title, language, details, tags, menu name or "free" / "paid". Best matches first. */
export function searchClasses(list = [], menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const phrase = norm(query);
  return list.map(item => {
    const title = norm(item.title), language = norm(item.language), menu = norm(menuLabelOf(menus, item.menuId)), tags = (item.tags || []).map(norm), details = norm(item.description);
    const hay = [title, language, menu, details, item.access === "paid" ? "paid" : "free", ...tags].join(" ");
    if (!words.every(word => hay.includes(word))) return null;
    return { item, score: (title.includes(phrase) ? 6 : 0) + (title.startsWith(phrase) ? 2 : 0) + (tags.some(tag => tag.includes(phrase)) ? 3 : 0) + (language.includes(phrase) ? 2 : 0) + (menu.includes(phrase) ? 2 : 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(entry => entry.item);
}

/** Suggestions of the Ctrl K search box: matching menus, class titles, languages and tags. */
export function classSuggestions(list = [], menus = [], query = "", limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const out = [], seen = new Set();
  const add = (type, text, extra = {}) => { const key = `${type}:${norm(text)}`; if (text && !seen.has(key)) { seen.add(key); out.push({ type, text, ...extra }); } };
  menus.forEach(menu => { if (norm(menu.label).includes(q)) add("menu", menu.label, { menuId: menu.id }); });
  list.forEach(item => { if (norm(item.title).includes(q)) add("title", item.title); });
  list.forEach(item => { if (norm(item.language).includes(q)) add("language", item.language); });
  list.forEach(item => (item.tags || []).forEach(tag => { if (norm(tag).includes(q)) add("tag", tag); }));
  return out.slice(0, limit);
}
