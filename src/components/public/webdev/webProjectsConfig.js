/** Web Development page - "Static / Dynamic / E-commerce" projects: categories, helpers and the search used on the "See all" pages. */
export const WEB_TYPES = [
  { id: "static", slug: "static", label: "Static", full: "Static websites", blurb: "Fast, clean, brand-first websites." },
  { id: "dynamic", slug: "dynamic", label: "Dynamic", full: "Dynamic websites", blurb: "Data-driven sites with admin panels and logins." },
  { id: "ecommerce", slug: "e-commerce", label: "E-commerce", full: "E-commerce websites", blurb: "Online stores that sell around the clock." },
];
export const typeOfSlug = slug => WEB_TYPES.find(t => t.slug === String(slug || "").toLowerCase() || t.id === String(slug || "").toLowerCase()) || null;
/** Featured projects (the scroll showcase) also belong to a website type. Older ones have no type saved, so it is worked out from their category text. */
const TYPE_IDS = WEB_TYPES.map(t => t.id);
export const featuredTypeOf = item => {
  if (TYPE_IDS.includes(item?.type)) return item.type;
  const text = String(item?.category || "").toLowerCase();
  if (/e-?\s?commerce|shop|store|cart|retail/.test(text)) return "ecommerce";
  if (/dynamic|portal|dashboard|admin|saas|booking|\bapp\b|web ?app|cms|erp|crm/.test(text)) return "dynamic";
  return "static";
};
/** The featured projects as normal website projects (marked `featured`), merged in front of the others - so every type shows its own featured ones first. */
export const withFeatured = (projects, featured) => {
  const normal = Array.isArray(projects) ? projects : [];
  const lifted = (Array.isArray(featured) ? featured : []).filter(f => f?.title && f?.image?.url).map(f => ({
    id: `featured-${f.id || f.title}`, featured: true, type: featuredTypeOf(f), title: f.title, summary: f.summary || "", liveUrl: f.liveUrl || "",
    tags: f.category ? [f.category] : [], image: f.image, video: f.video, gallery: f.gallery, longDescription: f.longDescription,
  }));
  const seen = new Set(lifted.map(p => `${p.type}|${p.title.trim().toLowerCase()}`));
  return [...lifted, ...normal.filter(p => !seen.has(`${p.type || "static"}|${String(p.title || "").trim().toLowerCase()}`))];
};
export const validProjects = list => (Array.isArray(list) ? list : []).filter(p => p?.title && p?.image?.url);
export const projectsOfType = (list, type) => validProjects(list).filter(p => (p.type || "static") === type);
export const seeAllHref = type => `/web-projects/${typeOfSlug(type)?.slug || type}`;

/** Repeats the list so a section always has enough tiles for its layout, without ever showing an empty slot. */
export const fill = (list, count) => (list.length ? Array.from({ length: count }, (_, i) => list[i % list.length]) : []);

/** Small deterministic random (so server / client and re-renders always agree). */
export const rand = (i, salt = 1) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

/* ---------- YouTube-style search ---------- */
const norm = text => String(text || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const haystack = p => norm([p.title, p.summary, ...(p.tags || [])].join(" "));
/** Every word typed must appear somewhere (title counts most). Results are ranked: title starts-with > title contains > tags/summary. */
export function searchProjects(list, query) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list
    .map(p => {
      const title = norm(p.title), all = haystack(p);
      if (!words.every(w => all.includes(w))) return null;
      const score = words.reduce((s, w) => s + (title.startsWith(w) ? 6 : title.includes(w) ? 4 : (p.tags || []).some(t => norm(t).includes(w)) ? 2 : 1), 0);
      return { p, score };
    })
    .filter(Boolean).sort((a, b) => b.score - a.score).map(x => x.p);
}
export const suggestions = (list, query, max = 6) => {
  const q = norm(query).trim();
  if (!q) return [];
  const seen = new Set();
  return searchProjects(list, q).map(p => p.title).filter(t => (seen.has(t) ? false : seen.add(t))).slice(0, max);
};
/** Splits text around the matches so they can be bold, like YouTube's suggestion list. */
export function highlight(text, query) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [{ t: text, hit: false }];
  const lower = norm(text), mark = new Array(text.length).fill(false);
  words.forEach(w => { let at = lower.indexOf(w); while (at !== -1) { for (let k = at; k < at + w.length && k < mark.length; k++) mark[k] = true; at = lower.indexOf(w, at + w.length); } });
  const out = [];
  for (let i = 0; i < text.length; i++) { const last = out[out.length - 1]; if (last && last.hit === mark[i]) last.t += text[i]; else out.push({ t: text[i], hit: mark[i] }); }
  return out;
}

