// Removes a plain background (white, or any single flat colour) from a founder picture, in the browser.
// Only background connected to the picture's edges is removed, never across a real edge and never through thin gaps,
// so white clothes inside the person stay. Resolves to a blob URL, to the original `src` when nothing needs removing
// (already transparent, or a real photo background), or to "" when it cannot be processed (e.g. blocked by CORS).
const MAX = 1400; // longest side after scaling down
const TOL = 22;   // how far a pixel may differ from the background colour and still count as background
const STEP = 8;   // largest colour jump between two neighbouring pixels the removal may cross (a real edge is bigger)
const GUARD = 2;  // background must be at least this many pixels thick to be crossed, so thin bridges into clothes are ignored

const gap = (d, i, c) => Math.max(Math.abs(d[i] - c[0]), Math.abs(d[i + 1] - c[1]), Math.abs(d[i + 2] - c[2]));
const median = list => list.sort((a, b) => a - b)[list.length >> 1];

/** Keeps a pixel only if every pixel within `r` left, right, up and down is also set. */
function erode(mask, w, h, r) {
  const pass = (src, horizontal) => {
    const out = new Uint8Array(w * h);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      let keep = 1;
      for (let k = -r; k <= r && keep; k += 1) {
        const xx = horizontal ? x + k : x, yy = horizontal ? y : y + k;
        if (xx >= 0 && xx < w && yy >= 0 && yy < h && !src[yy * w + xx]) keep = 0;
      }
      out[y * w + x] = keep;
    }
    return out;
  };
  return pass(pass(mask, true), false);
}

/** Works on RGBA pixel data in place. Returns false when the picture needs no background removal. */
export function clearBackground(d, w, h) {
  const edge = [];
  for (let x = 0; x < w; x += 1) edge.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y += 1) edge.push(y * w, y * w + w - 1);
  if (edge.some(p => d[p * 4 + 3] < 200)) return false; // already transparent
  const bgc = [0, 1, 2].map(c => median(edge.map(p => d[p * 4 + c])));
  if (edge.filter(p => gap(d, p * 4, bgc) <= TOL).length < edge.length * 0.8) return false; // a photo background, leave it

  const size = w * h, ok = new Uint8Array(size);
  for (let p = 0; p < size; p += 1) ok[p] = gap(d, p * 4, bgc) <= TOL ? 1 : 0;
  const safe = erode(ok, w, h, GUARD);
  const smooth = (p, q) => Math.max(Math.abs(d[p * 4] - d[q * 4]), Math.abs(d[p * 4 + 1] - d[q * 4 + 1]), Math.abs(d[p * 4 + 2] - d[q * 4 + 2])) <= STEP;
  const around = (p, fn) => { const x = p % w; if (x > 0) fn(p - 1); if (x < w - 1) fn(p + 1); if (p >= w) fn(p - w); if (p < size - w) fn(p + w); };

  // 1) flood the background in from the edges, only through thick, smooth background
  const bg = new Uint8Array(size), stack = [];
  edge.forEach(p => { if (safe[p] && !bg[p]) { bg[p] = 1; stack.push(p); } });
  while (stack.length) {
    const p = stack.pop();
    around(p, q => { if (!bg[q] && safe[q] && smooth(p, q)) { bg[q] = 1; stack.push(q); } });
  }
  // 2) give back the pixels the guard took off, so the edge of the person is clean
  for (let round = 0; round <= GUARD; round += 1) {
    const add = [];
    for (let p = 0; p < size; p += 1) {
      if (bg[p] || !ok[p]) continue;
      let touches = false; around(p, q => { if (bg[q]) touches = true; });
      if (touches) add.push(p);
    }
    add.forEach(p => { bg[p] = 1; });
  }
  // 3) drop small leftover specks, keep the person (the biggest piece)
  const label = new Int32Array(size), sizes = [];
  for (let s = 0; s < size; s += 1) {
    if (bg[s] || label[s]) continue;
    const id = sizes.length + 1; let count = 0; label[s] = id; stack.push(s);
    while (stack.length) {
      const p = stack.pop(); count += 1;
      around(p, q => { if (!bg[q] && !label[q]) { label[q] = id; stack.push(q); } });
    }
    sizes.push(count);
  }
  const minimum = sizes.reduce((a, b) => Math.max(a, b), 0) * 0.02;
  // 4) transparent background, soft edge where the person meets it
  for (let p = 0; p < size; p += 1) {
    if (bg[p] || sizes[label[p] - 1] < minimum) { d[p * 4 + 3] = 0; continue; }
    let touches = false; around(p, q => { if (bg[q]) touches = true; });
    if (touches) d[p * 4 + 3] = Math.min(255, 80 + gap(d, p * 4, bgc) * 8);
  }
  return true;
}

export default function cutOut(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => resolve("");
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const frame = ctx.getImageData(0, 0, w, h);
        if (!clearBackground(frame.data, w, h)) return resolve(src);
        ctx.putImageData(frame, 0, 0);
        canvas.toBlob(blob => resolve(blob ? URL.createObjectURL(blob) : ""), "image/png");
      } catch { resolve(""); }
    };
    img.src = src;
  });
}
