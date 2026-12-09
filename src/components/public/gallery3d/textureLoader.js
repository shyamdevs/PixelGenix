import * as THREE from "three";

/**
 * Streams gallery images into GPU textures without ever loading full-size originals:
 * every image is drawn onto a small canvas (max `dim` px on its long edge) first.
 * Runs `concurrency` downloads at a time, in the order they were requested.
 */
export function createTextureLoader({ renderer, concurrency = 3 }) {
  const queue = [];
  let running = 0;
  let dead = false;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);

  const decode = url => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // required for WebGL; Cloudinary and the Express API both send CORS headers
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });

  const pump = () => {
    while (!dead && running < concurrency && queue.length) {
      const job = queue.shift();
      running += 1;
      decode(job.url).then(img => {
        if (dead) return;
        const w0 = img.naturalWidth || 1, h0 = img.naturalHeight || 1;
        const scale = Math.min(1, job.dim / Math.max(w0, h0));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w0 * scale));
        canvas.height = Math.max(1, Math.round(h0 * scale));
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = aniso;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.generateMipmaps = true;
        // the canvas is only needed until the first GPU upload
        texture.onUpdate = () => { texture.onUpdate = null; canvas.width = canvas.height = 1; };
        job.resolve({ texture, aspect: w0 / h0, nativeMax: Math.max(w0, h0) });
      }).catch(error => job.reject(error)).finally(() => { running -= 1; pump(); });
    }
  };

  return {
    load(url, dim) { return new Promise((resolve, reject) => { queue.push({ url, dim, resolve, reject }); pump(); }); },
    dispose() { dead = true; queue.length = 0; },
  };
}
