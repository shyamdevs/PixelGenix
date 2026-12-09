/** Videos page: how many videos each sidebar menu previews on the "All videos" view before "View all". */
export const VIDEO_PREVIEW_COUNT = 4;
export const videosOf = (videos = [], menuId) => videos.filter(item => item.menuId === menuId);

export const DEFAULT_VIDEO_SETTINGS = {
  heroTitle: "Videos",
  heroText: "Watch our latest work, tutorials and behind-the-scenes stories. Pick a topic from the sidebar.",
};
export const videoSettings = (saved = {}) => {
  const merged = { ...DEFAULT_VIDEO_SETTINGS };
  Object.keys(DEFAULT_VIDEO_SETTINGS).forEach(key => { if (String(saved?.[key] || "").trim()) merged[key] = saved[key]; });
  merged.logoUrl = String(saved?.logo?.url || "").trim();
  merged.clickSoundUrl = String(saved?.clickSound?.url || "").trim();
  merged.clickSoundEnabled = saved?.clickSoundEnabled !== false;
  const volume = Number(saved?.clickSoundVolume);
  merged.clickSoundVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.6;
  return merged;
};

/** A YouTube / Vimeo link is shown in an embedded player; anything else (an uploaded MP4 / WebM or a direct file URL) in a normal <video>. */
export function embedOf(url = "") {
  const text = String(url || "").trim();
  let match = text.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  if (match) return { kind: "iframe", src: `https://www.youtube.com/embed/${match[1]}?autoplay=1&loop=1&playlist=${match[1]}&rel=0&playsinline=1`, thumb: `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg`,
    // silent looping preview used on card hover
    preview: `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&loop=1&playlist=${match[1]}&controls=0&modestbranding=1&rel=0&playsinline=1&disablekb=1` };
  match = text.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (match) return { kind: "iframe", src: `https://player.vimeo.com/video/${match[1]}?autoplay=1&loop=1&dnt=1`, thumb: "",
    preview: `https://player.vimeo.com/video/${match[1]}?autoplay=1&muted=1&loop=1&background=1` };
  return { kind: "file", src: text, thumb: "" };
}


/* ---- Search (Videos page): matches the video title, its tags and its sidebar menu name; every typed word must match somewhere. ---- */
const norm = text => String(text || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
export const normSearch = norm;
export function searchVideos(videos = [], menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const labelOf = id => menus.find(menu => menu.id === id)?.label || "";
  const phrase = norm(query);
  return videos
    .map(item => {
      const title = norm(item.title), tags = (item.tags || []).map(norm), menu = norm(labelOf(item.menuId));
      const hay = [title, menu, ...tags].join(" ");
      if (!words.every(word => hay.includes(word))) return null;
      // best matches first: whole phrase in the title > title starts with it > tag / menu match > rest
      const score = (title.includes(phrase) ? 4 : 0) + (title.startsWith(phrase) ? 2 : 0) + (tags.some(tag => tag.includes(phrase)) ? 2 : 0) + (menu.includes(phrase) ? 1 : 0);
      return { item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map(entry => entry.item);
}
export function searchMenus(menus = [], query = "") {
  const words = norm(query).split(" ").filter(Boolean);
  return words.length ? menus.filter(menu => words.every(word => norm(menu.label).includes(word))) : [];
}
/** Live suggestions while typing: matching menus, video titles and tags (like the YouTube search box). */
export function searchSuggestions(videos = [], menus = [], query = "", limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const out = [], seen = new Set();
  const add = (type, text, extra = {}) => { const key = `${type}:${norm(text)}`; if (text && !seen.has(key)) { seen.add(key); out.push({ type, text, ...extra }); } };
  menus.forEach(menu => { if (norm(menu.label).includes(q)) add("menu", menu.label, { menuId: menu.id }); });
  videos.forEach(item => { if (norm(item.title).includes(q)) add("title", item.title); });
  videos.forEach(item => (item.tags || []).forEach(tag => { if (norm(tag).includes(q)) add("tag", tag); }));
  return out.slice(0, limit);
}
