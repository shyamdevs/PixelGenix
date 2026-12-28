"use client";
import { useEffect, useRef } from "react";
const { cos, sin, PI } = Math;
const cream = ["#fffcdf", "#fff5c6", "#d7a971"],
  stone = ["#fff", "#e7efff", "#98b7df"],
  blue = ["#76dcff", "#237df0", "#123da0"],
  pink = ["#ffe0aa", "#fe976d", "#c64c37"],
  navy = ["#3d678f", "#193f78", "#082452"];
const stops = [
  [-3, -2.55, 2],
  [2.6, -2.8, 3.4],
  [2.5, 2.7, 2.7],
];
function city(c, w, h, time, p, id, pointer, bubble) {
  const angle = 0.42 + p * 0.39 + pointer * 0.15 + 0.039 * sin(time * 0.6),
    a = cos(angle),
    b = sin(angle),
    tilt = 0.54 + 0.072 * sin(p * PI);
  const scale = Math.min(w / 14.6, h / 11.9) * (1 + 0.055 * sin(p * PI) ** 2);
  const origin = h * 0.58 + scale * 0.08 * sin(time);
  function pt(x, y, z = 0) {
    return [w / 2 + (x * a - y * b) * scale, origin + ((x * b + y * a) * tilt - z * 0.85) * scale];
  }
  function poly(points, color) {
    c.fillStyle = color;
    c.beginPath();
    for (const v of points) c.lineTo(...v);
    c.closePath();
    c.fill();
  }
  function path(points, color, width, dash = []) {
    c.beginPath();
    for (const v of points) c.lineTo(...v);
    c.strokeStyle = color;
    c.lineWidth = width * scale;
    c.setLineDash(dash.map((d) => d * scale));
    c.stroke();
    c.setLineDash([]);
  }
  function ellipse(x, y, r, s, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, s, 0, 0, PI * 2);
    c.fill();
  }
  function block(x, y, z, l, d, height, palette) {
    const X = x + l,
      Y = y + d,
      H = z + height;
    if (height) {
      poly([pt(x, Y, z), pt(X, Y, z), pt(X, Y, H), pt(x, Y, H)], palette[1]);
      poly([pt(X, y, z), pt(X, Y, z), pt(X, Y, H), pt(X, y, H)], palette[2]);
    }
    poly([pt(x, y, H), pt(X, y, H), pt(X, Y, H), pt(x, Y, H)], palette[0]);
  }
  function ground(x, y, l, d, color) {
    block(x, y, 0, l, d, 0, [color]);
  }
  function tree(x, y, h) {
    const [X, Y] = pt(x, y, h);
    ellipse(...pt(x + 0.12, y + 0.08), scale * 0.29, scale * 0.12, "#14416636");
    path([pt(x, y), pt(x, y, h)], "#5f4938", 0.08);
    let g = c.createLinearGradient(X - 0.22 * scale, Y - 0.3 * scale, X + 0.2 * scale, Y + 0.22 * scale);
    g.addColorStop(0, "#cded68");
    g.addColorStop(0.5, "#5bcc72");
    g.addColorStop(1, "#008178");
    ellipse(X, Y, 0.22 * scale, h * 0.59 * scale, g);
  }
  function dome(x, y, z, r) {
    const [X, Y] = pt(x, y, z);
    const g = c.createLinearGradient(X - r * scale, Y, X + r * scale, Y);
    g.addColorStop(0, "#fff6c6");
    g.addColorStop(0.35, "#ffb035");
    g.addColorStop(1, "#dc4b25");
    ellipse(X, Y, r * scale, r * scale, g);
    path([pt(x, y, z + r), pt(x, y, z + 1.66 * r)], "#db6d20", 0.07);
  }
  function windows(x, y, z, l, d, floors, n, color) {
    for (let i = 0; i < floors; i++) {
      const Z = z + i * 0.38;
      for (let j = 0; j < n; j++) {
        const X = x + ((j + 0.24) * l) / n,
          Y = y + ((j + 0.24) * d) / n;
        poly(
          [
            pt(X, y + d, Z),
            pt(X + (l / n) * 0.5, y + d, Z),
            pt(X + (l / n) * 0.5, y + d, Z + 0.23),
            pt(X, y + d, Z + 0.23),
          ],
          color,
        );
        poly(
          [
            pt(x + l, Y, Z),
            pt(x + l, Y + (d / n) * 0.5, Z),
            pt(x + l, Y + (d / n) * 0.5, Z + 0.23),
            pt(x + l, Y, Z + 0.23),
          ],
          "#153e77",
        );
      }
    }
  }
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(0, origin + scale);
  c.scale(1, 0.57);
  c.translate(0, -origin - scale);
  const shade = c.createRadialGradient(w * 0.5, origin + scale, 0, w * 0.5, origin + scale, 6.5 * scale);
  shade.addColorStop(0, "#1753b999");
  shade.addColorStop(1, "#2355bf00");
  c.fillStyle = shade;
  c.fillRect(0, -h, w, h * 3);
  c.restore();
  block(-4.8, -4.8, -0.62, 9.6, 9.6, 0.53, blue);
  block(-4.8, -4.8, -0.11, 9.6, 9.6, 0.11, stone);
  ground(-4.74, -4.74, 9.48, 9.48, "#b7e4cb");
  ground(-4.65, -0.59, 9.3, 1.18, "#537094");
  ground(-0.59, -4.65, 1.18, 9.3, "#537094");
  for (let i = -4.45; i < 4.55; i += 0.55) {
    ground(i, -0.035, 0.29, 0.07, "#eefaff");
    ground(-0.035, i, 0.07, 0.29, "#eefaff");
  }
  for (let i = 0; i < 6; i++) {
    ground(-0.49 + i * 0.17, 0.81, 0.084, 0.36, "#fff");
    ground(0.9, -0.49 + i * 0.17, 0.29, 0.084, "#fff");
  }
  ground(-4.46, 0.8, 3.61, 3.65, "#75d9ff");
  for (let j = 0; j < 8; j++)
    ground(-4.25 + ((time * 0.18 + j * 0.943) % 2.4), 1.15 + j * 0.42, 0.54, 0.044, "white");
  ground(-4.52, -4.56, 3.7, 3.73, "#cbdaee");
  ground(-4.4, -4.42, 1.13, 3.4, "#637d9c");
  for (let j = 0; j < 6; j++) ground(-3.86, -4.19 + j * 0.53, 0.06, 0.27, "white");
  const shapes = [];
  function add(x, y, fn) {
    shapes.push([x * b + y * a, fn]);
  }
  for (const [x, y] of [
    [-4.5, 1],
    [-4.5, 1.65],
    [-4.5, 2.5],
    [-3.5, 4.5],
    [-3, 4.5],
    [-2.5, 4.5],
    [-1.1, 4.5],
    [1, 4.4],
    [1, 3.6],
    [1, 1.2],
    [4.4, 1.4],
    [4.4, 2.1],
    [4.4, 2.8],
    [1, -3.6],
    [1, -2.8],
    [1, -2.1],
    [4.4, -2.5],
    [4.4, -3.4],
    [4.4, -4.3],
    [-1.2, -1.2],
    [-2, -1.2],
  ])
    add(x, y, () => tree(x, y, 0.74 + 0.19 * cos(x * y)));
  add(-2, -3, () => {
    block(-2.96, -4.2, 0, 1.8, 2.45, 0.76, stone);
    windows(-2.96, -4.2, 0.17, 1.8, 2.45, 1, 6, "#1356a4");
    block(-3.08, -4.3, 0.74, 2.02, 2.65, 0.16, blue);
    block(-2.43, -3.5, 0.9, 0.51, 0.51, 1.17, cream);
    block(-2.64, -3.7, 2.07, 0.93, 0.93, 0.42, navy);
    block(-2.68, -3.74, 2.48, 1, 1, 0.13, stone);
    path([pt(-2.18, -3.23, 2.6), pt(-2.18, -3.23, 3.1)], "#ff742d", 0.05);
  });
  add(2.6, -3, () => {
    block(1.55, -4.19, 0, 2.38, 2.48, 2.82, stone);
    windows(1.55, -4.19, 0.19, 2.38, 2.48, 7, 5, "#2976bc");
    for (let j = 0; j < 4; j++) block(1.46, -4.28, 0.56 + 0.76 * j, 2.56, 2.66, 0.07, blue);
    block(1.8, -3.9, 2.93, 1.44, 1.7, 0.36, stone);
    block(1.98, -1.8, 0.58, 1.4, 0.72, 0.13, pink);
  });
  add(2.7, 2.6, () => {
    block(1.46, 1.65, 0, 2.6, 1.88, 1.4, pink);
    windows(1.46, 1.65, 0.15, 2.6, 1.88, 3, 7, "#973832");
    block(1.4, 1.6, 1.4, 2.72, 2, 0.14, cream);
    block(2.18, 2, 1.54, 1.12, 1.2, 0.48, pink);
    dome(2.74, 2.6, 2.02, 0.53);
    for (let j = 0; j < 2; j++) {
      const v = 1.4 + j * 2.12;
      block(v, 3.15, 0, 0.6, 0.65, 1.85, pink);
      block(v - 0.05, 3.1, 1.8, 0.7, 0.75, 0.12, cream);
      dome(v + 0.3, 3.45, 1.96, 0.29);
    }
    block(2.33, 3.45, 0, 0.82, 0.31, 1, cream);
    block(2.48, 3.7, 0, 0.5, 0.12, 0.75, navy);
  });
  for (let j = 0; j < 2; j++) {
    let x = ((time * 0.87 + 4 * j) % 8.6) - 4.3;
    add(x, 0.3, () => {
      block(x - 0.28, 0.12, 0, 0.57, 0.32, 0.18, j ? pink : cream);
      block(x - 0.15, 0.13, 0.18, 0.29, 0.3, 0.13, navy);
    });
  }

  block(-2.75, 2.88 + 0.57 * sin(time), 0.03, 0.82, 0.29, 0.14, stone);
  const [bx, by] = pt(-2.4, 3 + 0.57 * sin(time), 0.14);
  poly(
    [
      [bx, by],
      [bx, by - scale * 0.83],
      [bx + 0.42 * scale, by],
    ],
    "#ff6624",
  );
  for (const [, draw] of shapes.sort((a, b) => a[0] - b[0])) draw();
  // A folded paper plane flies the selected route. Its shadow stays on the ground.
  const [dx, dy, dz] = stops[id],
    k = p / 2;
  function fly(v) {
    const [tx, ty] = pt(dx, dy, dz + 0.6);
    const q = 1 - v;
    return [
      w * 0.107 * q * q * q + w * 0.68 * q * q * v + w * 2.72 * q * v * v + tx * v * v * v,
      h * 0.44 * q * q * q +
        h * 2.41 * q * q * v +
        h * 0.53 * q * v * v +
        ty * v * v * v +
        scale * 0.08 * sin(time * 2) * q,
    ];
  }
  const pts = Array.from({ length: 101 }, (_, i) => fly(i / 100));
  path(pts, "#1473d7", 0.048, [0.13, 0.14]);
  path([...pts.slice(0, Math.ceil(k * 100)), fly(k)], "#ff7123", 0.078);
  const [X, Y] = fly(k),
    [U, V] = fly(k + 0.01);
  const pos = pt(-5.3 + (dx + 5.3) * k, 3.7 + (dy - 3.7) * k + 1.5 * sin(k * PI * 2));
  ellipse(...pos, 0.49 * scale, 0.17 * scale, "#072b5644");
  c.save();
  c.translate(X, Y);
  c.rotate(Math.atan2(V - Y, U - X));
  c.scale(scale * 1.2, scale * 1.2);
  poly(
    [
      [0.86, 0],
      [-0.56, -0.56],
      [-0.26, 0],
      [-0.56, 0.57],
    ],
    "#ff6729",
  );
  poly(
    [
      [0.86, 0],
      [-0.56, -0.56],
      [-0.22, -0.065],
    ],
    "#ffbe54",
  );
  poly(
    [
      [0.86, 0],
      [-0.22, -0.065],
      [-0.26, 0.24],
    ],
    "#b73113",
  );
  poly(
    [
      [0.86, 0],
      [-0.26, 0.24],
      [-0.05, 0.12],
    ],
    "#fff",
  );
  c.restore();
  const [sx, sy] = fly(1);
  ellipse(sx, sy, 0.13 * scale, 0.13 * scale, "#ff7024");
  bubble.style.left = 100 * Math.max(0.29, Math.min(0.71, sx / w)) + "%";
  bubble.style.top = 100 * Math.max(0.22, (sy - 0.52 * scale) / h) + "%";
}
export default function City({ choice, n, editing, children }) {
  const ref = useRef(),
    label = useRef(),
    clock = useRef({ t: 0, x: 0 });
  useEffect(() => {
    const el = ref.current,
      host = el.closest(".rl-story"),
      c = el.getContext("2d"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      t = clock.current.t,
      last = 0,
      visible = false,
      x = clock.current.x,
      u = x;
    function request() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      if (!visible) return;
      const still = mq.matches || editing,
        w = el.clientWidth,
        h = el.clientHeight,
        d = Math.min(devicePixelRatio, 1.6);
      if (w * h === 0) return;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      if (!still) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      u += (x - u) * 0.07;
      clock.current.t = t;
      clock.current.x = u;
      city(
        c,
        w,
        h,
        t,
        host.classList.contains("rl-pinned") ? Number(host.style.getPropertyValue("--travel")) : n,
        choice,
        still ? 0 : u,
        label.current,
      );
      if (!still) request();
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      request();
    });
    io.observe(el);
    const ro = new ResizeObserver(request);
    ro.observe(el);
    function move(e) {
      const r = el.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
    }
    el.addEventListener("pointermove", move);
    mq.addEventListener("change", request);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      mq.removeEventListener("change", request);
    };
  }, [editing, n, choice]);
  return (
    <div className="ds-city">
      <canvas ref={ref} aria-hidden="true" />
      <div className="ds-pin" ref={label}>
        {children}
      </div>
    </div>
  );
}
