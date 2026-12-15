import { lengthOf, hash, penStroke, polyline, random, sample, wobble } from "./marker-draw";

// Brand defaults for this project (Kokonut's own defaults were yellow / orange / blue / green / red).
export const DEFAULT_COLOR = { highlight: "#4db3f5", underline: "#ff692a", circle: "#3ba7f2", box: "#1a6fc4", strike: "#dc2626" };

function circleStroke(box, rand, width, key, color) {
  const cx = (box.left + box.right) / 2; const cy = (box.top + box.bottom) / 2;
  const rx = (box.right - box.left) / 2 + 8; const ry = (box.bottom - box.top) / 2 + 4;
  const tilt = ((rand() - 0.5) * 6 * Math.PI) / 180;
  const start = -Math.PI * (0.62 + rand() * 0.12);
  // a hand never closes a loop exactly: it runs past the start and drifts outward
  const sweep = Math.PI * 2 + 0.45 + rand() * 0.2; const drift = 0.05 + rand() * 0.04; const wave = wobble(rand, 0.025);
  const steps = Math.max(48, Math.round((rx + ry) / 3));
  const points = sample(steps, t => {
    const a = start + sweep * t; const grow = 1 - drift / 2 + drift * t + wave(t);
    const x = Math.cos(a) * rx * grow; const y = Math.sin(a) * ry * grow;
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
  return penStroke(points, width, key, color);
}

function boxStroke(box, rand, width, key, color) {
  const padX = 5; const padY = 3;
  const corners = [
    [box.left - padX - rand() * 2, box.top - padY + (rand() - 0.5) * 2],
    [box.right + padX + rand() * 2, box.top - padY + (rand() - 0.5) * 2],
    [box.right + padX + (rand() - 0.5) * 2, box.bottom + padY + rand() * 2],
    [box.left - padX + (rand() - 0.5) * 2, box.bottom + padY + rand() * 2],
  ];
  const points = [];
  for (let side = 0; side < 4; side++) {
    const a = corners[side]; const b = corners[(side + 1) % 4]; const bow = (rand() - 0.5) * 3;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = -(b[1] - a[1]) / len; const ny = (b[0] - a[0]) / len;
    const steps = Math.max(6, Math.round(len / 8));
    for (let s = side === 0 ? 0 : 1; s <= steps; s++) {
      const t = s / steps; const lift = Math.sin(t * Math.PI) * bow;
      points.push([a[0] + (b[0] - a[0]) * t + nx * lift, a[1] + (b[1] - a[1]) * t + ny * lift]);
    }
  }
  const [first, second] = corners; const over = 14 / Math.hypot(second[0] - first[0], second[1] - first[1]);
  points.push([first[0] + (second[0] - first[0]) * over, first[1] + (second[1] - first[1]) * over + 1.5]);
  return penStroke(points, width, key, color);
}

function highlightStrokes(entry, lines, rand, index, color) {
  return lines.map((line, i) => {
    const h = line.bottom - line.top; const top = wobble(rand, 0.9); const bottom = wobble(rand, 0.9);
    const chisel = h * 0.2; const tilt = (rand() - 0.5) * Math.min(3, h * 0.08);
    const x0 = line.left - 3 - rand() * 2; const x1 = line.right + 3 + rand() * 3;
    const y0 = line.top + h * 0.08; const y1 = line.bottom - h * 0.02;
    const steps = Math.max(6, Math.round((x1 - x0) / 14));
    const edge = (y, wave, dx) => sample(steps, t => [x0 + dx + (x1 - x0) * t, y + wave(t) + tilt * (t - 0.5)]);
    const upper = edge(y0, top, chisel * 0.5); const lower = edge(y1, bottom, -chisel * 0.5).reverse();
    const mid = (y0 + y1) / 2; const pen = [[x0 - chisel, mid], [x1 + chisel, mid + tilt * 0.5]];
    return { key: `${index}-${i}`, shape: `${polyline(upper)}${polyline(lower).replace("M", "L")}Z`, pen: polyline(pen), penWidth: h * 1.8, length: lengthOf(pen), color, under: true, alpha: 0.42 };
  });
}

export function strokesFor(entry, lines, seed, index) {
  const rand = random(seed); const color = entry.color ?? DEFAULT_COLOR[entry.type];
  const lineHeight = lines[0].bottom - lines[0].top;
  const width = entry.strokeWidth ?? Math.min(4.5, Math.max(1.6, lineHeight * 0.085));
  if (entry.type === "highlight") return highlightStrokes(entry, lines, rand, index, color);
  if (entry.type === "underline" || entry.type === "strike") {
    return lines.map((line, i) => {
      const h = line.bottom - line.top; const bow = (rand() - 0.5) * 3;
      const slope = (rand() - 0.5) * (entry.type === "strike" ? 4 : 2.4); const wave = wobble(rand, 0.5);
      const x0 = line.left - 2 - rand() * 3; const x1 = line.right + 2 + rand() * 4;
      const y = entry.type === "strike" ? line.top + h * 0.56 : line.bottom + Math.max(1, h * 0.04);
      const steps = Math.max(8, Math.round((x1 - x0) / 6));
      const points = sample(steps, t => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * bow + slope * (t - 0.5) + wave(t)]);
      return penStroke(points, width, `${index}-${i}`, color);
    });
  }
  // circles and boxes: if the phrase wraps, each line gets its own
  return lines.map((line, i) => (entry.type === "circle" ? circleStroke(line, rand, width, `${index}-${i}`, color) : boxStroke(line, rand, width, `${index}-${i}`, color)));
}

export { hash };
