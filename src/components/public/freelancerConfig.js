/** Freelancer page: shared helpers for the public page and the admin form. */
export const FREELANCER_PREVIEW_COUNT = 4; // two rows of 2 cards per section on the "All freelancers" view
export const freelancersOf = (list = [], menuId) => list.filter(item => item.menuId === menuId);

export const DEFAULT_FREELANCER_SETTINGS = {
  heroTitle: "Freelancers",
  heroText: "Meet the freelancers behind our work. Pick a section on the left, or search by name, role or tech skill, then open a profile to see the full portfolio.",
  connectTitle: "Let's build something amazing together.",
  connectText: "Tell us about your project. Your message goes to the Pixelgenix team and we will connect you with {name}.",
};
export const freelancerSettings = (saved = {}) => {
  const merged = { ...DEFAULT_FREELANCER_SETTINGS };
  Object.keys(DEFAULT_FREELANCER_SETTINGS).forEach(key => { if (String(saved?.[key] || "").trim()) merged[key] = saved[key]; });
  merged.logoUrl = String(saved?.logo?.url || "").trim();
  merged.clickSoundUrl = String(saved?.clickSound?.url || "").trim();
  merged.clickSoundEnabled = saved?.clickSoundEnabled !== false;
  const volume = Number(saved?.clickSoundVolume);
  merged.clickSoundVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.6;
  return merged;
};

export const firstName = name => String(name || "").trim().split(/\s+/)[0] || "";
export const initialsOf = name => String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "?";

/* ---- Search: matches the name, role, tech skills and section name; every typed word must match somewhere. ---- */
const norm = text => String(text || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
export function searchFreelancers(list = [], menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const phrase = norm(query);
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "";
  return list
    .map(item => {
      const name = norm(item.name), role = norm(item.role), skills = (item.skills || []).map(norm), menu = norm(labelOf(item.menuId));
      const hay = [name, role, menu, ...skills].join(" ");
      if (!words.every(word => hay.includes(word))) return null;
      // best first: name > role > skill > section
      const score = (name.includes(phrase) ? 6 : 0) + (name.startsWith(phrase) ? 2 : 0) + (role.includes(phrase) ? 4 : 0) + (skills.some(skill => skill.includes(phrase)) ? 3 : 0) + (menu.includes(phrase) ? 1 : 0);
      return { item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map(entry => entry.item);
}
export function searchFreelancerMenus(menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  return words.length ? menus.filter(menu => words.every(word => norm(menu.label).includes(word))) : [];
}
/** Live suggestions while typing: matching sections, names, roles and tech skills. */
export function freelancerSuggestions(list = [], menus = [], query = "", limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const out = [], seen = new Set();
  const add = (type, text, extra = {}) => { const key = `${type}:${norm(text)}`; if (text && !seen.has(key)) { seen.add(key); out.push({ type, text, ...extra }); } };
  menus.forEach(menu => { if (norm(menu.label).includes(q)) add("menu", menu.label, { menuId: menu.id }); });
  list.forEach(item => { if (norm(item.name).includes(q)) add("name", item.name); });
  list.forEach(item => { if (norm(item.role).includes(q)) add("role", item.role); });
  list.forEach(item => (item.skills || []).forEach(skill => { if (norm(skill).includes(q)) add("skill", skill); }));
  return out.slice(0, limit);
}