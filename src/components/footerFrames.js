// Loads + decodes the footer animation frames ONCE and keeps them in memory (ImageBitmap = already decoded pixels).
// Why: stacked <img> frames were fetched lazily and decoded the first time they were shown, so on a fresh page load the first hover
// stuttered, skipped frames or showed the character late. With decoded bitmaps drawn on a canvas, showing a frame is instant.
const sets = new Map(); // first frame url -> Promise<Array<ImageBitmap | HTMLImageElement | null>>

async function loadOne(src) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      if (typeof createImageBitmap === "function") return await createImageBitmap(blob);
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } catch { /* retry once, then give up on this frame */ }
  }
  return null;
}

/** Idempotent: the first call starts loading, later calls return the same promise. */
export function loadFrames(anim) {
  const key = anim.frames[0];
  if (!sets.has(key)) sets.set(key, Promise.all(anim.frames.map(loadOne)));
  return sets.get(key);
}

/** Run `fn` when the browser is idle (so the footer never competes with the first paint of the page). */
export function whenIdle(fn) {
  if (typeof window === "undefined") return () => {};
  const go = () => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 1500 }) : window.setTimeout(fn, 300));
  let id;
  const onLoad = () => { id = go(); };
  if (document.readyState === "complete") onLoad(); else window.addEventListener("load", onLoad, { once: true });
  return () => { window.removeEventListener("load", onLoad); if (id != null) (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id)); };
}
