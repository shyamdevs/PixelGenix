"use client";
import { useEffect, useRef } from "react";
// Lit, extruded angle brackets and slash. Rotate into alignment as the CTA enters.
export default function Ribbon({ editing }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current,
      ctx = el.getContext("2d"),
      section = el.closest(".sp-cta"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      active = false,
      x = 0,
      y = 0,
      u = 0,
      v = 0,
      kick = 0,
      w,
      h;
    const left = [
      [-0.12, -0.92],
      [-0.84, -0.19],
      [-0.84, 0.19],
      [-0.12, 0.92],
      [0.19, 0.61],
      [-0.42, 0],
      [0.19, -0.61],
    ];
    const shapes = [
      left,
      [
        [-0.57, 1],
        [0.16, -1],
        [0.57, -1],
        [-0.16, 1],
      ],
      left.map(([a, b]) => [-a, b]),
    ];
    function draw(ms) {
      raf = 0;
      if (!active) return;
      const fixed = editing || mq.matches,
        t = fixed ? 0 : ms / 1100,
        { sin, cos } = Math;
      const r = section.getBoundingClientRect(),
        p = fixed ? 1 : Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(innerHeight, r.height)));
      u += (x - u) * 0.075;
      v += (y - v) * 0.075;
      kick *= 0.952;
      ctx.clearRect(0, 0, w, h);
      const size = Math.min(w / 4.65, h / 2.85);
      shapes.forEach((points, i) => {
        const a = 0.32 * sin(t + i) + 0.54 * u + (1 - p) * 5 * (i === 1 ? -1 : 1) + kick,
          b = -0.28 + 0.21 * cos(t + i) + 0.33 * v;
        const project = ([X, Y], z) => {
          const A = X * cos(a) + z * sin(a),
            B = -X * sin(a) + z * cos(a),
            Z = B * cos(b) + Y * sin(b);
          const s = (size * 6) / (6 - Z);
          return [
            w / 2 + (i - 1) * (1.19 + 0.5 * (1 - p)) * size + s * A,
            h / 2 +
              size * (0.085 * sin(t * 1.6 + i) + (1 - p) * (i === 1 ? -1 : 1)) +
              s * (Y * cos(b) - B * sin(b)),
            Z,
          ];
        };
        const front = points.map((q) => project(q, 0.21)),
          back = points.map((q) => project(q, -0.21));
        const faces = [
          front,
          back,
          ...points.map((_, j) => [
            front[j],
            front[(j + 1) % points.length],
            back[(j + 1) % points.length],
            back[j],
          ]),
        ];
        faces
          .map((f, j) => ({ f, j, z: f.reduce((a, b) => a + b[2], 0) / f.length }))
          .sort((a, b) => a.z - b.z)
          .forEach(({ f, j }) => {
            const g = ctx.createLinearGradient(0, h * 0.08, w * 0.07, h * 0.93);
            const palette =
              i === 1
                ? j < 2
                  ? ["#fff3d1", "#ffaf57", "#ff5c1b", "#d43406", "#ffbc69"]
                  : ["#ed4e0c", "#872005", "#ff8738"]
                : j < 2
                  ? ["#fff", "#c1efff", "#44bbff", "#1161db", "#85deff"]
                  : ["#46adff", "#103582", "#2096ff"];
            palette.forEach((c, n) => g.addColorStop(n / (palette.length - 1), c));
            ctx.beginPath();
            for (const q of f) ctx.lineTo(q[0], q[1]);
            ctx.closePath();
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#ffffff66";
            ctx.lineWidth = 1.4;
            ctx.stroke();
          });
      });
      if (!fixed) start();
    }
    function start() {
      if (!raf && active) raf = requestAnimationFrame(draw);
    }
    function resize() {
      w = el.clientWidth;
      h = el.clientHeight;
      const d = Math.min(2, devicePixelRatio);
      el.width = w * d;
      el.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      start();
    }
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      start();
    });
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    function move(e) {
      const r = section.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width) * 2 - 1;
      y = ((e.clientY - r.top) / r.height) * 2 - 1;
    }
    function spin() {
      if (!mq.matches && !editing) kick = Math.PI * 2;
    }
    section.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", spin);
    mq.addEventListener("change", start);
    resize();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      section.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", spin);
      mq.removeEventListener("change", start);
    };
  }, [editing]);
  return <canvas ref={ref} aria-hidden="true" />;
}
