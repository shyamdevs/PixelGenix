// A clipped Voronoi sheet. Shared edges let individual floes detach without
// leaving gaps elsewhere in the ice.
const { min, max, sin, cos, hypot } = Math;
function cell(x, y, seeds, w, h) {
  let pts = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  for (const [u, v] of seeds) {
    const dx = u - x,
      dy = v - y;
    if (!dx && !dy) continue;
    const limit = (dx * (x + u) + dy * (y + v)) * 0.5;
    const next = [];
    let a = pts.at(-1),
      da = a[0] * dx + a[1] * dy - limit;
    for (const b of pts) {
      const db = b[0] * dx + b[1] * dy - limit;
      if (da > 0 !== db > 0) {
        const k = da / (da - db);
        next.push([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]);
      }
      if (db <= 0) next.push(b);
      a = b;
      da = db;
    }
    pts = next;
  }
  const path = new Path2D();
  pts.forEach(([a, b]) => path.lineTo(a, b));
  path.closePath();
  return path;
}
export function frost(c, w, h, sea, rand, still) {
  const depth = h - sea,
    size = Math.sqrt((w * depth) / (w < 650 ? 90 : 154)),
    cols = Math.ceil(w / size),
    rows = Math.ceil(depth / size);
  const seeds = [],
    mist = document.createElement("canvas");
  mist.width = Math.ceil(w);
  mist.height = Math.ceil(depth + 92);
  const g = mist.getContext("2d");
  const wash = g.createLinearGradient(0, 80, 0, depth + 80);
  ["#e4f6ff85", "#badbf042", "#b6dafa20", "#d4edff6b"].forEach((v, i) =>
    wash.addColorStop(i / 3, v),
  );
  g.fillStyle = wash;
  g.fillRect(0, 0, w, mist.height);
  for (let i = 0; i < w * 6; i++) {
    const x = rand() * w,
      y = rand() * mist.height;
    g.fillStyle = "rgba(242,253,255," + rand() * 0.57 + ")";
    g.fillRect(x, y, rand() * 1.8, rand() * 1.3);
  }
  for (let i = 0; i < w / 8; i++) {
    const x = rand() * w,
      y = rand() * mist.height;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + rand() * 80, y - 50);
    g.lineTo(x + 3, y + 6);
    g.fillStyle = "#efffff16";
    g.fill();
  }
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      seeds.push([
        ((i + 0.1 + rand() * 0.8) * w) / cols,
        sea + ((j + 0.05 + rand() * 0.9) * depth) / rows,
      ]);
  const pieces = seeds.map(([x, y]) => ({
    x,
    y,
    path: cell(x, y, seeds, w, h),
    start: Infinity,
    split: Infinity,
    v: rand() - 0.5,
    spin: rand() - 0.5,
  }));
  const flakes = Array.from({ length: min(1200, w) }, () => [
    rand() * w,
    rand(),
    rand(),
  ]);
  const rays = [];
  let redrawUntil = 0,
    clock = 0,
    finish = Infinity;
  function hit(x, y, all = false) {
    if (finish !== Infinity) return;
    redrawUntil = clock + 0.48;
    let nearest = Infinity;
    for (const p of pieces)
      if (p.start === Infinity) nearest = min(nearest, hypot(p.x - x, p.y - y));
    const radius = max(size * 1.52, nearest + size * 0.62);
    let remaining = 0;
    for (const p of pieces) {
      const distance = hypot(p.x - x, p.y - y);
      if (distance < radius * 2.1 || all)
        p.split = min(p.split, clock + (still ? 0 : distance / 1700));
      if (distance < radius || all) {
        if (p.start === Infinity) {
          p.start = still
            ? clock - 2
            : max(clock, p.split) + 0.12 + rand() * 0.07;
          p.dx = ((p.x - x) / max(1, distance)) * size * 0.85;
        }
      } else if (p.start === Infinity) remaining++;
    }
    for (let i = 0; i < 12; i++) {
      const a = ((i + rand() * 0.65) * Math.PI) / 6;
      let px = x,
        py = y;
      for (let j = 1; j <= 9; j++) {
        const r = (radius + size * 1.45) * j * (0.094 + rand() * 0.022),
          b = a + (rand() - 0.5) * 0.13;
        const nx = x + cos(b) * r,
          ny = y + sin(b) * r;
        rays.push([
          px,
          py,
          nx,
          ny,
          clock + (still ? 0 : j * 0.022),
          2 - j * 0.17,
        ]);
        if (j % 3 === 0)
          rays.push([
            nx,
            ny,
            nx + cos(b + 0.65) * size * 0.55,
            ny + sin(b + 0.65) * size * 0.55,
            clock + (still ? 0 : j * 0.025),
            0.7,
          ]);
        px = nx;
        py = ny;
      }
    }
    if (rays.length > 1800) rays.splice(0, 144);
    if (!all && remaining < pieces.length * 0.18) hit(x, y, true);
    if (all) finish = clock + (still ? 0 : 0.78 + hypot(w, depth) / 1700);
  }
  function draw(amount, yAt) {
    c.save();
    const intact = new Path2D();
    for (const p of pieces) if (clock < p.start) intact.addPath(p.path);
    c.clip(intact);
    // Frost travels in from both edges, meeting near the centre.
    const span = w * 0.55 * amount;
    c.beginPath();
    for (let i = 0; i <= 80; i++) {
      const y = (i * h) / 80,
        edge =
          span + sin(amount * Math.PI) * (sin(i * 0.36) * 12 + cos(i * 4) * 5);
      c.rect(0, y, max(0, edge), h / 80 + 1);
      c.rect(w - edge, y, max(0, edge), h / 80 + 1);
    }
    c.clip();
    c.globalAlpha = min(1, amount * 4);
    c.drawImage(mist, 0, sea - 80);
    for (const p of pieces)
      if (clock >= p.split && clock < p.start) {
        c.lineWidth = 1.2;
        c.strokeStyle = "#f1ffffbf";
        c.stroke(p.path);
      }
    for (const [x, y, u, v, time, width] of rays)
      if (clock >= time) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(u, v);
        c.lineWidth = width;
        c.strokeStyle = "#f4ffff";
        c.stroke();
      }
    c.restore();
    // Thick, scalloped edge and white crystalline lip at the waterline.
    c.save();
    c.clip(intact);
    for (const [offset, width, color] of [
      [6, 17, "#cbecff85"],
      [6, 9, "#ffffff91"],
      [0, 2, "white"],
      [13, 1, "#efffff"],
    ]) {
      c.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = (w * i) / 200;
        c.lineTo(x, yAt(x) + offset + sin(i * 0.78) * 1.1 + cos(i * 7) * 0.7);
      }
      c.globalAlpha = amount;
      c.lineWidth = width * amount;
      c.strokeStyle = color;
      c.stroke();
    }
    c.restore();
  }
  function debris(amount) {
    c.save();
    c.fillStyle = "white";
    for (const [x, y, k] of flakes) {
      const q = (y + clock * (0.06 + 0.15 * k)) % 1;
      c.globalAlpha = amount * (1 - q) * (0.35 + 0.65 * k);
      c.fillRect(
        x + sin(clock * 1.8 + 17 * y) * 13,
        q * sea,
        1 + k * 2,
        1 + k * 2,
      );
    }
    for (const p of pieces) {
      const t = clock - p.start;
      if (t < 0 || t >= 0.68) continue;
      c.save();
      c.globalAlpha = min(1, (0.68 - t) * 3);
      c.translate(p.x + p.dx * t, p.y + size * (5 * t * t - (2 + p.v) * t));
      c.rotate(p.spin * t * 6);
      const k = 0.96 - t * 0.84;
      c.scale(k, k);
      c.translate(-p.x, -p.y);
      c.clip(p.path);
      c.fillStyle = "#c1eafaac";
      c.fillRect(
        p.x - size * 2,
        max(sea - 3, p.y - size * 2),
        size * 4,
        size * 4,
      );
      c.beginPath();
      c.rect(0, sea - 3, w, h);
      c.clip();
      c.strokeStyle = "#f6ffff";
      c.lineWidth = 4;
      c.stroke(p.path);
      c.restore();
    }
    c.restore();
  }
  return {
    hit,
    draw,
    debris,
    stable() {
      return clock > redrawUntil && finish === Infinity;
    },
    advance(dt) {
      clock += dt;
      return clock >= finish;
    },
  };
}
