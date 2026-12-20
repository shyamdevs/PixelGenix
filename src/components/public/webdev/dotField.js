// Fixed time steps keep gravity and pointer impulses consistent across displays.
export default function workShapes(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const section = canvas.parentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const paths = [
    "M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0Z",
    "M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0ZM.48 0A.48 .48 0 1 1-.48 0A.48 .48 0 1 1 .48 0Z",
    "M-1-1H1L-1 1H1Z",
    "M0-1.12L1 .84H-1Z",
    "M0-1.08L1-.3 .64 .9H-.64L-1-.3Z",
    "M-1-.46H1V.46H-1Z",
    "M-1 1V0A1 1 0 0 1 1 0V1Z",
    "M1 0A1 .55 0 1 1-1 0A1 .55 0 1 1 1 0Z",
  ].map((d) => new Path2D(d));

  const styles = getComputedStyle(section);

  const palette = [1, 2, 3, 4, 5, 6].map((i) =>
    styles.getPropertyValue("--shape-" + i).trim(),
  );

  let width,
    height,
    radius,
    cols,
    grid,
    bodies = [];

  let visible = false,
    frame = 0,
    last = 0,
    remaining = 0,
    ticks = 0;

  let pointer;
  let mobile = false;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;

    if (!width || !height) return;

    const ratio = Math.min(devicePixelRatio, 2);

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    mobile = width <= 700 && height > width;

    radius = Math.max(
      8,
      width / 84,
      Math.sqrt((width * height) / 5600),
    );

    cols = Math.max(1, Math.floor(width / (radius * 2.1)));

    const rows = Math.ceil(height / (radius * 2.1));

    grid = new Int32Array((cols + 4) * (rows + 4));

    // Taller stacks compress more.
    // Aim for the bottom 39% after settling.
    const fill = mobile
      ? Math.min(0.54, 0.41 + rows * 0.0022)
      : 0.51;

    bodies = Array.from(
      { length: Math.round(cols * rows * fill) },
      (_, i) => {
        const shade = Math.random();
        const row = Math.floor(i / cols);

        return {
          x: (((i % cols) + 0.5) * width) / cols,

          y:
            height -
            radius * (1 + row * 2.06 + Math.random() * 0.3),

          vx:
            (Math.random() - 0.5) *
            radius *
            (mobile ? 0.13 : 0.6),

          vy: 0,

          angle: Math.random() * Math.PI * 2,

          path: paths[Math.floor(Math.random() * paths.length)],

          color:
            palette[
              shade < 0.84
                ? Math.floor(shade * 4.76)
                : shade < 0.94
                  ? 4
                  : 5
            ],
        };
      },
    );

    for (let i = 0; i < (mobile ? 170 : 32); i++) {
      step();
    }

    draw();
    wake();
  }

  function step() {
    const r = radius;
    const stride = cols + 4;

    for (const b of bodies) {
      b.vy = Math.min(
        r,
        b.vy + r * (mobile ? 0.0015 : 0.024),
      );

      b.vx *= 0.994;

      b.x += b.vx;
      b.y += b.vy;

      b.angle += (b.vx * 0.48) / r;
    }

    // Each particle checks only its neighbouring cells.
    for (let pass = 0; pass < 3; pass++) {
      grid.fill(-1);

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];

        const cell =
          (Math.floor(a.y / (2.1 * r)) + 2) * stride +
          Math.floor(a.x / (2.1 * r)) +
          2;

        for (
          let row = cell - stride;
          row <= cell + stride;
          row += stride
        ) {
          for (let k = row - 1; k <= row + 1; k++) {
            for (let j = grid[k]; j >= 0; j = bodies[j].next) {
              const b = bodies[j];

              const dx = a.x - b.x;
              const dy = a.y - b.y;

              const sq = dx * dx + dy * dy;

              if (sq >= 4 * r * r || !sq) continue;

              const dist = Math.sqrt(sq);

              const nx = dx / dist;
              const ny = dy / dist;

              const push = (2 * r - dist) * 0.5;

              a.x += nx * push;
              a.y += ny * push;

              b.x -= nx * push;
              b.y -= ny * push;

              const impulse =
                Math.min(
                  0,
                  (a.vx - b.vx) * nx +
                    (a.vy - b.vy) * ny,
                ) * 0.66;

              a.vx -= nx * impulse;
              a.vy -= ny * impulse;

              b.vx += nx * impulse;
              b.vy += ny * impulse;
            }
          }
        }

        a.next = grid[cell];
        grid[cell] = i;

        if (a.x < r || a.x > width - r) {
          a.vx *= -0.56;
        }

        if (a.y < r || a.y > height - r) {
          a.vy *= -0.44;
          a.vx *= 0.87;
        }

        a.x = Math.max(r, Math.min(width - r, a.x));
        a.y = Math.max(r, Math.min(height - r, a.y));
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const b of bodies) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      ctx.scale(radius * 0.94, radius * 0.94);

      ctx.fillStyle = b.color;
      ctx.fill(b.path, "evenodd");

      ctx.restore();
    }
  }

  function animate(now) {
    frame = 0;

    remaining += Math.min(50, now - last);
    last = now;

    while (remaining >= 1000 / 60) {
      // Smaller physics steps prevent mobile stack collapse.
      for (let i = 0; i < (mobile ? 3 : 1); i++) {
        step();
      }

      remaining -= 1000 / 60;
      ticks--;
    }

    draw();

    if (ticks > 0) {
      frame = requestAnimationFrame(animate);
    }
  }

  function wake() {
    ticks = 240;

    if (visible && !frame && !reduced.matches) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function stop() {
    cancelAnimationFrame(frame);

    frame = 0;
    pointer = null;
  }

  function move(e) {
    if (reduced.matches || !visible) return;

    const box = canvas.getBoundingClientRect();

    const x = e.clientX - box.left;
    const y = e.clientY - box.top;

    const dx = pointer ? x - pointer.x : 0;
    const dy = pointer ? y - pointer.y : 0;

    pointer = { x, y };

    const r = radius;

    const scale = mobile ? 0.27 : 1;

    const speed = Math.min(
      1,
      Math.hypot(dx, dy) / (r * 1.4),
    );

    for (const b of bodies) {
      const u = b.x - x;
      const v = b.y - y;

      const force = 1 - Math.hypot(u, v) / (r * 6);

      if (force <= 0) continue;

      b.vx = Math.max(
        -r * scale,
        Math.min(
          r * scale,
          b.vx + scale * force * (u * 0.24 + dx * 0.26),
        ),
      );

      b.vy = Math.max(
        -r * 1.65 * scale,
        b.vy - scale * force * r * (0.5 + 1.25 * speed),
      );
    }

    wake();
  }

  function leave() {
    pointer = null;
  }

  function motion() {
    stop();
    wake();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;

    if (visible) {
      size.observe(canvas);
    } else {
      size.disconnect();
      stop();
    }
  });

  const size = new ResizeObserver(resize);

  observer.observe(section);

  reduced.addEventListener("change", motion);

  section.addEventListener("pointermove", move);
  section.addEventListener("pointerdown", move);
  section.addEventListener("pointerleave", leave);

  return () => {
    stop();

    observer.disconnect();
    size.disconnect();

    reduced.removeEventListener("change", motion);

    section.removeEventListener("pointermove", move);
    section.removeEventListener("pointerdown", move);
    section.removeEventListener("pointerleave", leave);
  };
}