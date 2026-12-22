"use client";
import { useEffect, useRef } from "react";
const { sin, cos, PI } = Math;
const clamp = (x) => Math.max(0, Math.min(x, 1));
const mix = (a, b, t) => a + (b - a) * t;
const rand = (i) => {
  const n = sin(i * 12.9898 + 2) * 43758.5453;
  return n - Math.floor(n);
};
// Cross sections for the six extruded service symbols
function shape(n) {
  const points = [];
  for (let u = -10; u <= 10; u++)
    for (let v = -10; v <= 10; v++) {
      const x = Math.abs(u),
        y = Math.abs(v),
        screen = x <= 9 && y <= 7;
      let ink = false,
        hot = false;
      switch (n % 6) {
        case 0:
          hot = Math.abs(u + 0.31 * v) < 1.2 && y <= 8;
          ink = y <= 5 && Math.abs(x - (9 - y * 0.86)) <= 1.25;
          break;
        case 1:
          ink = screen && (x >= 8 || y >= 6 || v === -3);
          hot = (v === -5 && u < -3 && u % 2 === 0) || (v >= -1 && v <= 3 && Math.abs(u + (v - 1) * 0.4) < 1.6);
          break;
        case 2:
          ink =
            (screen && v <= 4 && (x >= 8 || v <= -6 || v >= 3)) ||
            (v >= 5 && v <= 7 && x <= 1) ||
            (v === 8 && x < 6);
          hot =
            (v >= -3 && v < 1 && u >= -5 && u < -2 && Math.abs(v + 1) === -3 - u) || (v === 0 && u <= 4 && u >= 0);
          break;
        case 3:
          ink = x <= 8 && y <= 8 && Math.abs(v - Math.round(v / 6) * 6) <= 2;
          hot = ink && u >= 4 && u <= 6 && v % 6 === 0;
          break;
        case 4:
          ink = x <= 7 && y <= 8 && !(y === 8 && x > 5) && !(y === 7 && x === 7);
          hot = ink && Math.abs(v + Math.round((x * x) / 19)) % 5 === 2 && v + Math.round((x * x) / 19) !== -2;
          break;
        default:
          ink = Math.hypot(u + 5, v + 4) <= 4 || Math.hypot(u - 5, v - 4) <= 4;
          hot = !ink && ((x <= 1 && y <= 4) || (Math.abs(v - 4 * Math.sign(u)) <= 1 && x <= 5));
      }
      if (ink || hot) for (let w = -1; w <= 1; w++) points.push([u, v, w, hot ? 1 : 0]);
    }
  return points.sort((a, b) => rand(a[0] + a[1] * 30 + a[2] * 900) - rand(b[0] + b[1] * 30 + b[2] * 900));
}
const shapes = Array.from({ length: 6 }, (_, i) => shape(i));
const palettes = [
  ["#5bcaff", "#064bbd", "#1593fb"],
  ["#ffbf62", "#e4430a", "#ff7823"],
  ["#bbecff", "#277ad9", "#70ceff"],
];
function face(c, o, a, b, color) {
  c.fillStyle = color;
  c.beginPath();
  for (const [s, t] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    c.lineTo(o[0] + s * a[0] + t * b[0], o[1] + s * a[1] + t * b[1]);
  c.closePath();
  c.fill();
}
function sculpture(c, t, phase, mx, my) {
  const base = Math.floor(phase),
    f = clamp((phase - base - 0.13) / 0.74),
    p = f * f * (3 - 2 * f),
    blast = sin(p * PI);
  const A = shapes[base % 6],
    B = shapes[(base + 1) % 6];
  const yaw = -0.36 + 0.17 * sin(t) + mx * 0.38 + PI * 2 * p,
    pitch = 0.27 + 0.08 * cos(t) + my * 0.28 + 0.55 * blast;
  const U = [cos(yaw), sin(yaw) * sin(pitch), -sin(yaw) * cos(pitch)],
    V = [0, cos(pitch), sin(pitch)],
    W = [sin(yaw), -cos(yaw) * sin(pitch), cos(yaw) * cos(pitch)];
  let list = [];
  for (let i = 0; i < Math.max(A.length, B.length); i++) {
    const a = A[i % A.length],
      b = B[i % B.length],
      size = i >= A.length ? p : i >= B.length ? 1 - p : 1;
    if (size < 0.03) continue;
    const xyz = [0, 1, 2].map((k) => mix(a[k], b[k], p) + (rand(i * 3 + k) - 0.5) * 14 * blast);
    const [x, y, z] = [0, 1, 2].map((k) => xyz[0] * U[k] + xyz[1] * V[k] + xyz[2] * W[k]);
    list.push({ x, y, z, size, color: (p < 0.5 ? a : b)[3] ? 1 : rand(i) > 0.91 ? 2 : 0 });
  }
  list.sort((a, b) => a.z - b.z);
  const scale = 19 - 4 * blast;
  for (const { x, y, z, size, color } of list) {
    const r = scale * 0.477 * size;
    const axes = [U, V, W].map((v) => v.map((a) => a * r));
    for (let k = 0; k < 3; k++) {
      const d = axes[k],
        s = Math.sign(d[2]);
      face(
        c,
        [x * scale + s * d[0], y * scale + s * d[1] + sin(t * 2) * 6],
        axes[(k + 1) % 3],
        axes[(k + 2) % 3],
        palettes[color][[1, 0, 2][k]],
      );
    }
  }
}
function city(c, t, p, mx, my) {
  const angle = 0.74 + 0.32 * mx + p * 0.48;
  const grid = (x, y, h) => [
    (x * cos(angle) - y * sin(angle)) * 31,
    (x * sin(angle) + y * cos(angle)) * 14 + 42 - h,
  ];
  const a = grid(0.43, 0, 42),
    b = grid(0, 0.43, 42);
  const blocks = [];
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      if (!i || !j || i * i + j * j > 32) continue;
      let [x, y] = grid(i, j, 0);
      const id = (i + 6) * 14 + j + 6,
        h =
          (14 + (0.5 + 0.46 * cos(id * 16 + p * 6 + mx * 3)) * 116) *
          (1.3 - Math.hypot(i, j) / 7) *
          clamp(p * 3 + rand(id) * 0.5);
      blocks.push({ x, y, h, id });
    }
  blocks.sort((a, b) => a.y - b.y);
  for (const { x, y, h, id } of blocks) {
    const colors = palettes[id % 11 === 0 ? 1 : id % 4 === 0 ? 2 : 0];
    face(c, [x + a[0], y + a[1] - h / 2], b, [0, h / 2], colors[1]);
    face(c, [x + b[0], y + b[1] - h / 2], a, [0, h / 2], colors[2]);
    for (let i = 6; i < h - 3; i += 7) {
      c.fillStyle = "#e9fcff";
      c.fillRect(x - 6, y - i + 6, 3, 2);
      c.fillRect(x + 6, y - i + 6, 3, 2);
    }
    face(c, [x, y - h], a, b, colors[0]);
  }
  for (let i = 0; i < 4; i++) {
    const start = blocks[(i * 17 + 4) % blocks.length],
      end = blocks[(i * 13 + 55) % blocks.length];
    const u = (t * 0.44 + i * 0.27) % 1;
    const point = (k) => [mix(start.x, end.x, k), mix(start.y - start.h, end.y - end.h, k) - sin(k * PI) * 126];
    c.beginPath();
    for (let k = 0; k <= 60; k++) c.lineTo(...point(k / 60));
    c.strokeStyle = "#ff9635";
    c.lineWidth = 1.8;
    c.stroke();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(...point(u), 5, 0, 2 * PI);
    c.fill();
  }
}
function tunnel(c, t, p, mx, my) {
  for (let i = 0; i < 37; i++) {
    const u = (i / 37 + t * 0.092 + p * 0.72) % 1,
      r = 38 + 390 * u * u;
    c.save();
    c.rotate(u * 2.6 + t * 0.25 + mx * 0.6);
    c.strokeStyle = i % 6 === 0 ? "#ff8835" : "#54caff";
    c.globalAlpha = sin(PI * u) * 0.85;
    c.lineWidth = 1 + u * 2;
    c.beginPath();
    for (let k = 0; k <= 6; k++) c.lineTo(cos((k * PI) / 3) * r, sin((k * PI) / 3) * r);
    c.stroke();
    c.fillStyle = "#fff";
    c.fillRect(r - 4, -4, 8, 8);
    c.restore();
  }
}
export function Scene({ kind, editing, index = 0 }) {
  const ref = useRef(),
    target = useRef(index);
  useEffect(() => {
    target.current = index;
  }, [index]);
  useEffect(() => {
    const el = ref.current,
      c = el.getContext("2d"),
      root = el.closest(".spg"),
      cards = [...root.querySelectorAll(".sm-card")];
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      shown = false,
      last = 0,
      x = 0,
      y = 0,
      mx = 0,
      my = 0,
      phase = 0,
      active = -1,
      kick = 0;
    function loop(ms) {
      frame = 0;
      if (!shown) return;
      const still = editing || mq.matches;
      if (!still) frame = requestAnimationFrame(loop);
      if (!still && ms - last < 26) return;
      last = ms;
      const r = el.getBoundingClientRect(),
        scale = Math.round(r.width * Math.min(devicePixelRatio, 1.6));
      if (!scale) return;
      if (el.width !== scale) el.width = el.height = scale;
      c.setTransform(scale / 520, 0, 0, scale / 520, scale / 2, scale / 2);
      c.clearRect(-260, -260, 520, 520);
      const t = still ? 0 : ms * 0.001;
      x += (mx - x) * 0.09;
      y += (my - y) * 0.09;
      kick *= 0.94;
      const p = still ? 0.55 : clamp((innerHeight - r.top) / (innerHeight + r.height));
      if (kind === "city") {
        phase += (target.current - phase) * (still ? 1 : 0.09);
        city(c, t, p, x + phase * 0.46, y);
      } else if (kind === "gate") tunnel(c, t + kick, p, x, y);
      else {
        const centers = cards.map((node) => {
          const b = node.getBoundingClientRect();
          return b.top + b.height / 2;
        });
        const eye =
          innerWidth < 761
            ? Math.min(r.bottom + (innerHeight - r.bottom) * 0.4, innerHeight * 0.7)
            : innerHeight * 0.53;
        let i = 0;
        while (i + 1 < centers.length && centers[i + 1] <= eye) i++;
        const next = i + (i + 1 < centers.length ? clamp((eye - centers[i]) / (centers[i + 1] - centers[i])) : 0);
        if (active !== Math.round(next)) {
          active = Math.round(next);
          cards.forEach((card, k) => card.classList.toggle("sm-current", k === active));
        }
        phase = still ? 0 : mix(phase, active, 0.104);
        sculpture(c, t, phase, x + kick, y);
      }
    }
    function start() {
      if (!frame && shown) frame = requestAnimationFrame(loop);
    }
    const io = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      start();
    });
    io.observe(el);
    const ro = new ResizeObserver(start);
    ro.observe(el);
    function move(e) {
      const b = el.getBoundingClientRect();
      mx = clamp((e.clientX - b.left) / b.width) * 2 - 1;
      my = clamp((e.clientY - b.top) / b.height) * 2 - 1;
    }
    function spin() {
      if (!mq.matches && !editing) kick = kind === "gate" ? 6 : 16;
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", spin);
    mq.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", spin);
    };
  }, [editing, kind]);
  return <canvas ref={ref} className={"sm-scene sm-" + kind} aria-hidden="true" />;
}
