import { makeBlock, makeSection } from "../designModel";
import { ENTRANCE, HOVER } from "../animationPresets";
import { uid } from "../../admin/pageBuilder";

const S = v => String(v);
const N = v => (v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);
const B = v => !["false", "no", "0", "off"].includes(String(v).trim().toLowerCase());
const H = v => (String(v).trim().toLowerCase() === "auto" ? "auto" : N(v));
const C = v => {
  const s = String(v).trim();
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return undefined;
  return (s.length === 4 ? `#${[...s.slice(1)].map(ch => ch + ch).join("")}` : s).toLowerCase();
};

const BLOCK_OPTS = {
  heading: { level: S, size: N, align: S, weight: N, color: C },
  text: { size: N, align: S, color: C, maxWidth: N },
  button: { variant: S, align: S, arrow: B, newTab: B, bg: C, fg: C, hoverBg: C, hoverFg: C, width: N, height: N, padX: N, padY: N, radius: N, fontSize: N, fullWidth: B },
  image: { alt: S, width: N, height: H, fit: S, radius: N, align: S, shadow: B },
  video: { width: N, height: H, fit: S, radius: N, align: S },
  badge: { align: S, color: C, bg: C },
  quote: { author: S }, spacer: {}, divider: {},
  cards: { cols: N, cardBg: C, hoverFx: S, hoverBg: C, hoverFg: C, imgHeight: N, imgFit: S, imgPosition: S, imgBg: C, imgPad: N },
  steps: { cols: N, shape: S, showTag: B, cardBg: C, hoverFx: S, hoverBg: C, hoverFg: C, hoverBadge: C },
  stats: { countUp: B, countDuration: N },
};
const COMMON = { col: N, anim: S, duration: N, delay: N, trigger: S, once: B, hover: S, blockHoverBg: C, blockHoverFg: C, pad: S };
const SECTION_MAP = { columns: ["columns", N], padding: ["paddingY", N], paddingY: ["paddingY", N], paddingX: ["paddingX", N], width: ["maxWidth", N], gap: ["gap", N], minHeight: ["minHeight", N], stagger: ["stagger", N], overlay: ["overlay", N], tone: ["tone", S] };
const ITEM_OPTION = /^(color|hoverColor|numColor|tagColor|fit)=/;
const ITEMS = {
  cards: (p, k, id) => ({ id, title: p[0] || "", text: p[1] || "", media: { kind: "image", source: "url", url: p[2] || "" }, href: p[3] || "" }),
  steps: (p, k, id) => ({ id, number: p[0] || String(k + 1).padStart(2, "0"), tag: p[1] || "", title: p[2] || "", text: p[3] || "" }),
  stats: (p, k, id) => ({ id, value: p[0] || "", label: p[1] || "" }),
};

const split = text => text.replace(/\\\|/g, "\u0001").split("|").map(piece => piece.replace(/\u0001/g, "|").trim());
function options(parts, warn) {
  const out = {};
  parts.forEach(piece => {
    const eq = piece.indexOf("=");
    if (eq < 1) warn(`ignored "${piece}" (write options as key=value)`);
    else out[piece.slice(0, eq).trim()] = piece.slice(eq + 1).trim();
  });
  return out;
}

function applyCommon(block, key, value, warn) {
  if (value === undefined) return warn(`"${key}" has an invalid value`);
  if (key === "col") block.col = Math.max(0, value - 1);
  else if (key === "pad") {
    const n = String(value).split(",").map(Number);
    const [t, r = t, b = t, l = r] = n;
    block.space = { t: t || 0, r: r || 0, b: b || 0, l: l || 0 };
  } else if (key === "anim") {
    if (!ENTRANCE.some(([id]) => id === value)) return warn(`unknown animation "${value}"`);
    block.anim.preset = value;
  } else if (key === "hover") {
    if (!HOVER.some(([id]) => id === value)) return warn(`unknown hover effect "${value}"`);
    block.anim.hover = value;
  } else if (key === "blockHoverBg") block.anim.hoverBg = value;
  else if (key === "blockHoverFg") block.anim.hoverFg = value;
  else block.anim[key] = value;
}

function buildBlock(type, main, opts, warn) {
  const block = makeBlock(type, 0, {}, "fadeUp");
  const props = block.props;
  if (["heading", "text", "badge"].includes(type)) props.text = main;
  else if (type === "quote") { const [text, author] = main.split(/\s+[—–]\s+/); props.text = text; if (author) props.author = author; }
  else if (type === "button") { const [label, href] = main.split(/\s*->\s*/); props.label = label || props.label; if (href) props.href = href.trim(); }
  else if (type === "image" || type === "video") props.media = { kind: type, source: "url", url: main };
  else if (type === "spacer") props.height = N(main) ?? 48;
  if (ITEMS[type]) props.items = [];
  Object.entries(opts).forEach(([key, raw]) => {
    const own = BLOCK_OPTS[type][key];
    if (own) { const value = own(raw); if (value === undefined) warn(`"${key}" has an invalid value`); else props[key] = value; }
    else if (COMMON[key]) applyCommon(block, key, COMMON[key](raw), warn);
    else warn(`unknown option "${key}" for ${type}`);
  });
  return block;
}

function buildSection(name, opts, warn) {
  const section = makeSection(name || "Section");
  Object.entries(opts).forEach(([key, raw]) => {
    if (key === "bg") { const c = C(raw); if (c) { section.bg = "custom"; section.customBg = c; } else if (["white", "soft", "navy", "brand"].includes(raw)) section.bg = raw; else warn(`unknown bg "${raw}"`); }
    else if (key === "valign") section.valign = raw === "center" ? "center" : "start";
    else if (key === "anim") { if (ENTRANCE.some(([id]) => id === raw)) section.anim.preset = raw; else warn(`unknown animation "${raw}"`); }
    else if (key === "image") section.bgImage = { kind: "image", source: "url", url: raw };
    else if (SECTION_MAP[key]) { const [prop, fn] = SECTION_MAP[key]; const value = fn(raw); if (value === undefined) warn(`"${key}" has an invalid value`); else section[prop] = value; }
    else warn(`unknown section option "${key}"`);
  });
  section.columns = Math.min(4, Math.max(1, section.columns || 1));
  return section;
}

/** Turns a design.md file into Design Studio sections. `stable` gives repeatable ids (for live preview). */
export function parseDesignMd(md, { stable = false } = {}) {
  const sections = [];
  const warnings = [];
  let section = null;
  let block = null;
  const startSection = (name, opts, warn) => {
    section = buildSection(name, opts, warn);
    if (stable) section.id = `imp-s${sections.length}`;
    sections.push(section);
    block = null;
  };
  String(md || "").split(/\r?\n/).forEach((raw, index) => {
    const line = raw.replace(/\t/g, "  ");
    const trimmed = line.trim();
    const warn = message => warnings.push(`Line ${index + 1}: ${message}`);
    if (!trimmed || trimmed.startsWith(">") || trimmed.startsWith("<!--") || /^#(?!#)/.test(trimmed)) return;
    const heading = /^##(?!#)\s*(?:section\s*:\s*)?(.*)$/i.exec(trimmed);
    if (heading) { const parts = split(heading[1]); startSection(parts[0], options(parts.slice(1), warn), warn); return; }
    const bullet = /^(\s*)[-*]\s+(.*)$/.exec(line);
    if (!bullet) return;
    if (bullet[1].length >= 2 && block && ITEMS[block.type]) {
      const parts = split(bullet[2]);
      const extra = parts.filter(piece => ITEM_OPTION.test(piece));
      const k = block.props.items.length;
      const item = ITEMS[block.type](parts.filter(piece => !ITEM_OPTION.test(piece)), k, stable ? `${block.id}i${k}` : uid());
      extra.forEach(piece => { const eq = piece.indexOf("="); item[piece.slice(0, eq)] = piece.slice(eq + 1); });
      block.props.items.push(item);
      return;
    }
    if (!section) startSection("Section 1", {}, warn);
    const parts = split(bullet[2]);
    const head = /^([a-zA-Z]+)\s*(?::\s*([\s\S]*))?$/.exec(parts[0]);
    const type = head?.[1].toLowerCase();
    if (!type || !BLOCK_OPTS[type]) { warn(`unknown block "${parts[0]}"`); block = null; return; }
    block = buildBlock(type, (head[2] || "").trim(), options(parts.slice(1), warn), warn);
    if (stable) block.id = `imp-s${sections.length - 1}b${section.blocks.length}`;
    section.blocks.push(block);
  });
  const filled = sections.filter(entry => entry.blocks.length);
  sections.filter(entry => !entry.blocks.length).forEach(entry => warnings.push(`Section "${entry.name}" has no blocks, so it was skipped (is this design.md in the importer format?)`));
  return { sections: filled, warnings, blockCount: filled.reduce((n, entry) => n + entry.blocks.length, 0) };
}
