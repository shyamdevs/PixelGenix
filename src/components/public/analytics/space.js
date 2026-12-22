const tau = Math.PI * 2,
  { sin, cos, sqrt, pow } = Math;
const noise = (i) => (((sin(i * 17.134 + 1) * 38943.1) % 1) + 1) % 1;
export const count = 2592;
// Seven equal-sized geometries keep each observation continuous between stages.
export function point(i, k) {
  const a = noise(i),
    b = noise(i + count),
    c = noise(i + count * 2),
    u = i / count,
    v = (i % 72) / 72,
    l = Math.floor(i / 72) / 36,
    A = tau * v,
    B = tau * l;
  switch (k) {
    case 0: {
      const z = u * 2 - 1,
        r = sqrt(1 - z * z),
        q = i * 2.399963;
      return [r * cos(q), z, r * sin(q)];
    }
    case 1:
      return [
        ((i % 18) - 8.5) * 0.087,
        ((Math.floor(i / 18) % 12) - 5.5) * 0.118,
        (Math.floor(i / 216) - 5.5) * 0.118,
      ];
    case 2: {
      const q = ((i % 3) * tau) / 3,
        r = 0.46 * pow(a, 0.333),
        z = 2 * b - 1;
      return [
        0.71 * cos(q) + r * cos(c * tau) * sqrt(1 - z * z),
        0.71 * sin(q) + r * z,
        r * sin(c * tau) * sqrt(1 - z * z),
      ];
    }
    case 3:
      return [(v - 0.5) * 2.45, 0.42 * sin(A * 1.2 + B * 0.5) + 0.16 * cos(B * 2), (l - 0.5) * 1.7];
    case 4: {
      const t = u * 5 * Math.PI + (i % 2) * Math.PI,
        r = i % 6 < 2 ? 0.54 * b : 0.54;
      return [r * cos(t) + a * 0.06, 2 * u - 1, r * sin(t) + c * 0.06];
    }
    case 5: {
      const j = i % 9;
      return [
        (j - 4) * 0.253 + (a - 0.5) * 0.19,
        0.79 - b * (0.2 + 0.16 * j + 0.31 * sin(j * 2)),
        (c - 0.5) * 0.52,
      ];
    }
    default: {
      const t = A * 2,
        r = 0.72 + 0.27 * cos(A * 3 + B * 0.13);
      return [r * cos(t), r * sin(t), 0.4 * sin(3 * A + B * 0.13) + 0.23 * cos(B)];
    }
  }
}
const colors = ["#69ceff", "#2988ff", "#a8f8ff", "#ff8746", "#ffe2a8"];
export function cloud(ctx, w, h, t, k, f, layouts, x, y) {
  const mix = f * f * (3 - 2 * f),
    swirl = sin(Math.PI * mix),
    size = Math.min(w, h) * 0.385;
  const yaw = 0.34 * sin(t * 0.77) + 0.55 * (k + mix) + swirl * 1.2 + (x - 0.5) * 1.3;
  const pitch = -0.29 + 0.16 * cos(t * 0.9) + (y - 0.5) * 0.82;
  const cy = cos(yaw),
    sy = sin(yaw),
    cp = cos(pitch),
    sp = sin(pitch);
  const buckets = Array.from({ length: 15 }, () => []);
  for (let i = 0; i < count; i++) {
    const a = layouts[k][i],
      b = layouts[Math.min(6, k + 1)][i],
      d = 1 + 0.25 * swirl * sin(i * 5.76 + t);
    const X = (a[0] + (b[0] - a[0]) * mix) * d,
      Y = (a[1] + (b[1] - a[1]) * mix) * d,
      Z = (a[2] + (b[2] - a[2]) * mix) * d;
    const ax = X * cy + Z * sy,
      az = Z * cy - X * sy,
      by = Y * cp - az * sp,
      bz = Y * sp + az * cp;
    const scale = 4 / (4 - bz),
      px = w / 2 + ax * scale * size,
      py = h / 2 + by * scale * size;
    const cat = bz < -0.35 ? 0 : bz < 0.25 ? 1 : 2;
    const color = i % 17 === 0 || i % 72 < 4 || (k === 2 && i % 3 === 0) ? 3 + (i % 5 === 0 ? 1 : 0) : i % 3;
    buckets[cat * 5 + color].push(px, py);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  buckets.forEach((list, j) => {
    ctx.globalAlpha = [0.32, 0.72, 0.98][Math.floor(j / 5)];
    ctx.fillStyle = colors[j % 5];
    ctx.beginPath();
    const r = Math.max(0.85, size / 100) * (0.72 + 0.25 * Math.floor(j / 5)) * (j % 5 > 2 ? 1.34 : 1);
    for (let i = 0; i < list.length; i += 2) {
      ctx.moveTo(list[i] + r, list[i + 1]);
      ctx.arc(list[i], list[i + 1], r, 0, tau);
    }
    ctx.fill();
  });
  ctx.restore();
}
export function tunnel(ctx, w, h, t, p, x, y, boost) {
  const radius = Math.hypot(w, h) * 0.56,
    step = 96,
    depth = 47,
    offset = t * 0.77 + p * 6 + boost;
  const cx = w * (0.5 + 0.26 * (x - 0.5)),
    cy = h * (0.5 + 0.28 * (y - 0.5));
  const prev = [];
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let j = 0; j < depth; j++) {
    const z = (j + (offset % 1)) / depth,
      r = radius * (0.22 + 0.98 * z * z);
    const ox = cx + (w * 0.5 - cx) * z + sin(t + z * 5) * w * 0.064 * (1 - z);
    const oy = cy + (h * 0.5 - cy) * z + cos(t * 0.7 + z * 6) * h * 0.084 * (1 - z);
    const points = [];
    ctx.beginPath();
    for (let n = 0; n < step; n++) {
      const a = (tau * n) / step + 0.46 * sin(z * 4 + t * 0.36) + 0.34 * z + t * 0.08;
      const d = r * (1 + 0.095 * sin(5 * a + z * 9 + t) + 0.057 * cos(3 * a - z * 12 - t));
      const X = ox + cos(a) * d,
        Y = oy + sin(a) * d * (0.74 + 0.17 * z);
      points.push([X, Y]);
      ctx.lineTo(X, Y);
    }
    const gold = (j + Math.floor(offset)) % 16 === 0;
    ctx.closePath();
    ctx.strokeStyle = gold ? "#ff813d" : "#2388fe";
    ctx.globalAlpha = (gold ? 0.86 : 0.2 + 0.3 * z) * Math.min(1, z * 6);
    ctx.lineWidth = gold ? 1.65 : 1;
    ctx.stroke();
    ctx.beginPath();
    for (let n = 0; n < step; n++) {
      const [X, Y] = points[n];
      if (prev[n] && n % 2 === 0) {
        ctx.moveTo(...prev[n]);
        ctx.lineTo(X, Y);
      }
      prev[n] = points[n];
    }
    ctx.strokeStyle = "#1785fe";
    ctx.globalAlpha = 0.21;
    ctx.stroke();
    for (let n = j % 4; n < step; n += 4) {
      const [X, Y] = points[n],
        b = 1.05 + 1.4 * z;
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = n % 7 === 0 ? "#ff8548" : "#6eeaff";
      ctx.fillRect(X, Y, b, b);
    }
  }
  ctx.restore();
}
