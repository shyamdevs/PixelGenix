/** Cuts a tall page screenshot into overlapping JPEG slices (data URLs) so the AI can read small text. */
export async function sliceImage(url, { maxWidth = 1400, sliceHeight = 1400, overlap = 60, maxSlices = 12, quality = 0.85 } = {}) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("The design image could not be loaded."));
    el.src = url;
  });
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);
  const slices = [];
  let top = 0;
  let truncated = false;
  while (top < height) {
    if (slices.length === maxSlices) { truncated = true; break; }
    const h = Math.min(sliceHeight, height - top);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, h);
    ctx.drawImage(img, 0, top / scale, img.naturalWidth, h / scale, 0, 0, width, h);
    try { slices.push(canvas.toDataURL("image/jpeg", quality)); }
    catch { throw new Error("The browser blocked reading this image. Use an image uploaded from this admin panel."); }
    if (top + h >= height) break;
    top += sliceHeight - overlap;
  }
  return { slices, truncated };
}
