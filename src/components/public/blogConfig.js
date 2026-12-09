/** Suggested blog categories (the admin can also type a new one). FAQ entries ignore categories. */
export const BLOG_CATEGORIES = ["Digital Marketing", "Web Development", "App Development", "Design", "Cybersecurity", "Company News", "Career & Courses"];
export const todayISO = () => new Date().toISOString().slice(0, 10);
export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
/** Splits the admin's text into blocks. "## Heading", "- bullet", blank line = new paragraph. */
export function parseBlocks(content = "") {
  const blocks = [];
  let para = [];
  const flush = () => { if (para.length) { blocks.push({ t: "p", text: para.join(" ") }); para = []; } };
  String(content).replace(/\r\n/g, "\n").split("\n").forEach(raw => {
    const line = raw.trim();
    if (!line) return flush();
    if (/^#{1,3}\s+/.test(line)) { flush(); blocks.push({ t: "h", text: line.replace(/^#{1,3}\s+/, "") }); }
    else if (/^[-*•]\s+/.test(line)) { flush(); blocks.push({ t: "li", text: line.replace(/^[-*•]\s+/, "") }); }
    else para.push(line);
  });
  flush();
  return blocks;
}
const COST = { h: 110, p: 50, li: 34 };
/** Fits blocks onto pages by a character budget; long paragraphs continue on the next page. */
export function paginate(blocks, budget = 560) {
  const pages = [];
  let page = [];
  let used = 0;
  const push = () => { if (page.length) pages.push(page); page = []; used = 0; };
  blocks.forEach(block => {
    let text = block.text;
    for (let guard = 0; guard < 400 && text; guard += 1) {
      const room = budget - used;
      const cost = text.length + COST[block.t];
      if (cost <= room) { page.push({ ...block, text }); used += cost; text = ""; break; }
      if (block.t === "h" || room < 150) {
        if (!page.length) { page.push({ ...block, text }); used = budget; text = ""; push(); break; }
        push(); continue;
      }
      const take = Math.max(60, room - COST[block.t]);
      let cut = text.lastIndexOf(" ", take);
      if (cut < take * 0.5) cut = take;
      page.push({ ...block, text: text.slice(0, cut).trim() });
      text = text.slice(cut).trim();
      push();
    }
  });
  push();
  return pages.length ? pages : [[]];
}

/* ---------- measured pagination ----------
 * The char-budget paginate() above is only a first guess (used on the server). In the browser BlogBook measures a hidden sample page
 * (same classes, same ratios) and then wraps the real text with canvas measureText, so each page is filled exactly and nothing is cut off. */
function wrapLines(ctx, text, font, maxWidth) {
  ctx.font = font;
  const limit = maxWidth * 0.965; // small safety margin
  const lines = [];
  let line = "";
  text.split(/\s+/).filter(Boolean).forEach(word => {
    const test = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(test).width <= limit) line = test;
    else { lines.push(line); line = word; }
  });
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}
/** layout = { height, gap, ctx, h:{font,width,lh,pad}, p:{...}, li:{...} } */
export function paginateMeasured(blocks, layout) {
  const { ctx, gap } = layout;
  const height = layout.height * 0.965;
  const pages = [];
  let page = [];
  let used = 0;
  const push = () => { if (page.length) pages.push(page); page = []; used = 0; };
  const cost = (kind, lines) => lines * layout[kind].lh + (layout[kind].pad || 0);
  blocks.forEach(block => {
    const spec = layout[block.t];
    let lines = wrapLines(ctx, block.text, spec.font, spec.width);
    for (let guard = 0; guard < 600 && lines.length; guard += 1) {
      const room = height - used - (page.length ? gap : 0);
      if (cost(block.t, lines.length) <= room) { page.push({ ...block, text: lines.join(" ") }); used += (page.length > 1 ? gap : 0) + cost(block.t, lines.length); lines = []; break; }
      if (block.t === "h") { if (!page.length) { page.push({ ...block, text: lines.join(" ") }); lines = []; push(); break; } push(); continue; }
      let fit = Math.floor(room / spec.lh);
      if (lines.length - fit < 2) fit = lines.length - 2;      // never leave a single orphan line on the next page
      if (fit < 2) { if (!page.length) fit = Math.max(1, Math.floor(room / spec.lh)); else { push(); continue; } }
      page.push({ ...block, text: lines.slice(0, fit).join(" ") });
      lines = lines.slice(fit);
      push();
    }
  });
  push();
  return pages.length ? pages : [[]];
}
