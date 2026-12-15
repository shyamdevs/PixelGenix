// Pen and ink geometry for marker-text. Ported to plain JS from Kokonut UI "marker-text" (MIT, @dorianbaffier).

/** Deterministic noise, so a resize redraws the same wobble. */
export function random(seed) {
  let n = seed;
  return () => {
    n += 1;
    const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
}

export function hash(text) {
  let h = 7;
  for (const char of text) h = (h * 31 + (char.codePointAt(0) ?? 0)) % 1000003;
  return h;
}

export const r1 = n => Math.round(n * 10) / 10;

export const polyline = points => points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${r1(x)} ${r1(y)}`).join("");

export function lengthOf(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return total;
}

/** A pen stroke as a filled shape: the centre line offset by half the width at each point, with round ends. */
export function outline(points, widths) {
  const left = []; const right = []; const last = points.length - 1;
  for (let i = 0; i <= last; i++) {
    const prev = points[Math.max(0, i - 1)]; const next = points[Math.min(last, i + 1)];
    const dx = next[0] - prev[0]; const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1; const half = widths[i] / 2;
    const nx = (-dy / len) * half; const ny = (dx / len) * half;
    left.push([points[i][0] + nx, points[i][1] + ny]);
    right.push([points[i][0] - nx, points[i][1] - ny]);
  }
  const endCap = r1(widths[last] / 2); const startCap = r1(widths[0] / 2); const back = right.reverse();
  return `${polyline(left)}A${endCap} ${endCap} 0 0 0 ${r1(back[0][0])} ${r1(back[0][1])}${polyline(back).replace("M", "L")}A${startCap} ${startCap} 0 0 0 ${r1(left[0][0])} ${r1(left[0][1])}Z`;
}

/** Pressure along a stroke: the pen lands, presses, then lifts off. */
export function pressure(t, base) {
  const land = Math.min(1, t / 0.1); const lift = Math.min(1, (1 - t) / 0.18);
  return base * (0.45 + 0.55 * Math.sin((land * Math.PI) / 2)) * (0.55 + 0.45 * lift);
}

/** A slow, uneven wave for edges that should look hand drawn. */
export function wobble(rand, amp) {
  const p1 = rand() * Math.PI * 2; const p2 = rand() * Math.PI * 2;
  const f1 = 1 + rand() * 1.5; const f2 = 3 + rand() * 3;
  return t => amp * (0.7 * Math.sin(t * f1 * Math.PI + p1) + 0.3 * Math.sin(t * f2 * Math.PI + p2));
}

export function sample(count, at) {
  const points = [];
  for (let i = 0; i <= count; i++) points.push(at(i / count));
  return points;
}

export function penStroke(points, width, key, color) {
  const widths = points.map((_, i) => pressure(i / (points.length - 1), width));
  return { key, shape: outline(points, widths), pen: polyline(points), penWidth: width * 4, length: lengthOf(points), color, under: false, alpha: 1 };
}
