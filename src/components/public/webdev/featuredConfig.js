/** Web Development page - "featured projects" scroll showcase: defaults, helpers and layout maths (no React here). */
export const DEFAULT_FEATURED = {
  enabled: true,
  line1: "We design",
  line2: "Really fast",
  intro: "Websites that load fast, look sharp and convert - delivered in as little as 24 hours.",
  gridLabel: "Featured projects",
  ctaText: "See all projects",
  ctaLink: "/web-projects/all",
  nightText: "Time is money. We build high-quality websites in just 24 hours - combining speed, reliability and modern design. Trusted by hundreds of satisfied clients.",
  nightNote: "Scroll down",
};
const TEXT_KEYS = ["line1", "line2", "intro", "gridLabel", "ctaText", "ctaLink", "nightText", "nightNote"];
export const featuredSettings = (saved = {}) => {
  const out = { ...DEFAULT_FEATURED, enabled: saved?.enabled !== false };
  TEXT_KEYS.forEach(key => { if (typeof saved?.[key] === "string" && saved[key].trim()) out[key] = saved[key].trim(); });
  // Older CMS records can still contain the original general portfolio URL.
  if (/^\/menu\/projects\/?([?#].*)?$/i.test(out.ctaLink)) out.ctaLink = DEFAULT_FEATURED.ctaLink;
  return out;
};
export const featuredItems = list => (Array.isArray(list) ? list : []).filter(item => item?.title && item?.image?.url);

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const lerp = (a, b, t) => a + (b - a) * t;

/** Scroll phases, as fractions (0..1) of the pinned section. */
export const PHASE = { ribbon: [0.02, 0.4], morph: 0.4, blinds: 0.76 };

/** The ribbon: a cubic bezier from below-left to above-right (stage fractions). u = 0..1 along it. */
const P = [[-0.12, 1.08], [0.28, 1.02], [0.5, 0.42], [1.12, -0.04]];
export function ribbonAt(u, vw, vh) {
  const m = 1 - u, b = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u];
  const d = [3 * m * m, 6 * m * u, 3 * u * u];
  const x = b.reduce((s, w, i) => s + w * P[i][0], 0), y = b.reduce((s, w, i) => s + w * P[i][1], 0);
  const dx = d[0] * (P[1][0] - P[0][0]) + d[1] * (P[2][0] - P[1][0]) + d[2] * (P[3][0] - P[2][0]);
  const dy = d[0] * (P[1][1] - P[0][1]) + d[1] * (P[2][1] - P[1][1]) + d[2] * (P[3][1] - P[2][1]);
  return { x: x * vw, y: y * vh, rot: Math.atan2(dy * vh, dx * vw) * (180 / Math.PI) * 0.3, scale: 0.36 + 1.05 * Math.pow(u, 1.8) };
}
/** Grid cells for n cards: 2 / 3 / 4 columns by width. Every card is cell-sized; the ribbon scales it. */
export function gridLayout(n, vw, vh) {
  const cols = vw < 640 ? 2 : vw < 1000 ? 3 : 4, rows = Math.max(1, Math.ceil(n / cols));
  const areaW = Math.min(vw * 0.94, 1240), gap = vw < 640 ? 8 : 14;
  let w = (areaW - gap * (cols - 1)) / cols, h = w * 0.62;
  const maxH = vh * 0.74;
  if (rows * h + (rows - 1) * gap > maxH) { h = (maxH - (rows - 1) * gap) / rows; w = h / 0.62; }
  const left = (vw - (cols * w + (cols - 1) * gap)) / 2, top = (vh - (rows * h + (rows - 1) * gap)) / 2 + 14;
  const cells = Array.from({ length: n }, (_, i) => ({ x: left + (i % cols) * (w + gap) + w / 2, y: top + Math.floor(i / cols) * (h + gap) + h / 2 }));
  return { cols, rows, w, h, cells };
}
/** Fibonacci sphere: rotation angles (deg) that put card i on a sphere. */
export const sphereAngles = n => Array.from({ length: n }, (_, i) => {
  const y = 1 - ((i + 0.5) / n) * 2;
  return { ry: ((i * 2.399963) % (Math.PI * 2)) * (180 / Math.PI), rx: -Math.asin(y) * (180 / Math.PI) };
});
