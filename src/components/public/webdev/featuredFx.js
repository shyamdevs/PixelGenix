const clamp = (x) => Math.max(0, Math.min(x, 1));
const ease = (x, a, b) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
// The path is in recording coordinates. Each control point supplies
// x, y, apparent width and the yaw and roll of a panel on the ribbon.
const track = [
  [200, 1240, 165, 0, -76],
  [292, 900, 150, -10, -61],
  [465, 720, 150, -18, -30],
  [720, 625, 150, 0, -7],
  [1050, 598, 150, 0, -2],
  [1290, 575, 147, -36, -12],
  [1370, 505, 225, -85, 0],
  [1290, 492, 326, 61, 6],
  [1040, 478, 450, 26, 8],
  [550, 432, 576, 6, 6],
  [50, 392, 466, -38, 4],
  [-199, 345, 316, -86, 1],
  [-78, 314, 231, 46, -5],
  [171, 275, 190, 8, -11],
  [591, 180, 182, 2, -13],
  [1060, 68, 180, 0, -15],
  [1750, -158, 180, 0, -20],
];
function sample(t) {
  const i = Math.floor(t),
    f = t - i;
  const at = (k) => track[Math.min(track.length - 1, Math.max(0, i + k))];
  return at(0).map((b, j) => {
    const a = at(-1)[j],
      c = at(1)[j],
      d = at(2)[j];
    return (
      b +
      0.5 *
        f *
        (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    );
  });
}
// Parameterize by projected card widths so the cards stay together on bends.
const distance = [0];
for (let j = 1; j <= 1600; j++) {
  const [x, y, w, yaw] = sample(j / 100),
    [px, py] = sample((j - 1) / 100);
  distance.push(
    distance[j - 1] +
      Math.hypot(x - px, y - py) /
        (w * Math.max(0.3, Math.cos((yaw * Math.PI) / 180))),
  );
}
function point(d) {
  let a = 0,
    b = 1600;
  while (b - a > 1) {
    const mid = (a + b) >> 1;
    if (distance[mid] < d) a = mid;
    else b = mid;
  }
  return sample(
    (a + clamp((d - distance[a]) / (distance[b] - distance[a]))) / 100,
  );
}
const beats = [
  [2.6, 0],
  [3, 5],
  [3.6, 9.6],
  [4.1, 11],
  [4.4, 11.7],
  [4.64, 13.8],
  [5, 19.6],
  [5.65, 24.6],
  [6.1, 28],
  [7.35, 39.5],
];
function travel(t) {
  for (let i = 1; i < beats.length; i++) {
    const [end, y] = beats[i],
      [start, x] = beats[i - 1];
    if (t < end) return x + (y - x) * clamp((t - start) / (end - start));
  }
  return 40;
}

export function mountShowcase(root, clearPreview) {
  const stage = root.querySelector("[data-stage]");
  const panels = Array.from(root.querySelectorAll("[data-panel]"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let grid = false,
    night = false,
    drag = null,
    yaw = 0,
    pitch = 0;
  const steer = stage.querySelector(".wdf-steer");
  function rotate(x, y) {
    steer.style.transform = "rotateX(" + y + "deg) rotateY(" + x + "deg)";
  }
  function down(e) {
    if (!night || !e.isPrimary || e.button !== 0) return;
    const rect = stage.getBoundingClientRect();
    const dx =
      e.pointerType === "mouse"
        ? ((e.clientX - rect.left) / rect.width - 0.5) * 98
        : 0;
    const dy =
      e.pointerType === "mouse"
        ? -((e.clientY - rect.top) / rect.height - 0.5) * 62
        : 0;
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw: yaw + dx,
      pitch: pitch + dy,
      id: e.pointerId,
    };
    stage.setPointerCapture(e.pointerId);
    stage.dataset.drag = "true";
  }
  function move(e) {
    if (!night || !e.isPrimary) return;
    const rect = stage.getBoundingClientRect();
    if (drag) {
      yaw = drag.yaw + ((e.clientX - drag.x) * 220) / rect.width;
      pitch = Math.max(
        -75,
        Math.min(75, drag.pitch - ((e.clientY - drag.y) * 155) / rect.height),
      );
      rotate(yaw, pitch);
      if (e.pointerType === "mouse") {
        yaw -= ((e.clientX - rect.left) / rect.width - 0.5) * 98;
        pitch += ((e.clientY - rect.top) / rect.height - 0.5) * 62;
      }
    } else if (e.pointerType === "mouse") {
      rotate(
        yaw + ((e.clientX - rect.left) / rect.width - 0.5) * 98,
        pitch - ((e.clientY - rect.top) / rect.height - 0.5) * 62,
      );
    }
  }
  function release() {
    if (drag && stage.hasPointerCapture(drag.id))
      stage.releasePointerCapture(drag.id);
    drag = null;
    delete stage.dataset.drag;
  }
  function leave() {
    if (!drag) rotate(yaw, pitch);
  }
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    pointerleave: leave,
  };
  for (const [name, fn] of Object.entries(events))
    stage.addEventListener(name, fn);
  let frame = 0,
    last = performance.now(),
    current = 0,
    visible = false;
  function draw(now) {
    frame = 0;
    if (!visible) return;
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const mobile = width / height < 0.93;
    const scroll = clamp(
      -root.getBoundingClientRect().top /
        Math.max(1, root.offsetHeight - height),
    );
    const delta = Math.min(90, now - last);
    last = now;
    const target = scroll * 12.4;
    current += (target - current) * (1 - Math.exp(-delta / 90));
    if (Math.abs(target - current) < 0.002) current = target;
    const t = reduced.matches ? 10 : 2.65 + current;
    const nextGrid = t >= 8.6 && t <= 12.5;
    if (grid && !nextGrid) clearPreview();
    grid = nextGrid;
    night = t > 13.1;
    stage.dataset.night = String(night);
    if (!night && drag) release();
    const globe = ease(t, 12.45, 13.55);
    const set = (key, value) =>
      stage.style.setProperty("--wd-" + key, String(value));
    set("sky", 1 - ease(t, 7.1, 7.9));
    set("night", globe);
    set("title", 1 - ease(t, 6.3, 7));
    set("slide", ease(t, 6, 7.15));
    set("label", ease(t, 8, 8.65) * (1 - globe));
    // phones: the "interlude" fills the stretch where the ribbon has left and the grid has not arrived yet; the ambient glow sits behind everything until the globe
    set("inter", ease(t, 6.1, 6.8) * (1 - ease(t, 7.45, 8.1)));
    set("amb", 1 - globe);
    const lead = travel(t);
    const count = Number(root.dataset.count);
    const cols = Math.min(count, mobile ? (count <= 8 ? 2 : 3) : 4);
    const rows = Math.ceil(count / cols);
    const gap = width * 0.009;
    const card = Math.min(
      (width * (mobile ? 0.93 : 0.81)) / cols - gap,
      ((height * 0.6) / rows - gap) / 0.619,
    );
    panels.forEach((el, i) => {
      const style = el.style;
      let transform = "",
        alpha = 0,
        z = 1;
      if (t < 7.4 && i < 12) {
        const d = lead - i * 1.022;
        if (d > 0 && d < distance[1600]) {
          const [x, y, w, yaw, roll] = point(d);
          const pathWidth = mobile
            ? Math.min(width * 1.85, height * 1.15)
            : width;
          const scale = ((w / 278) * pathWidth) / 1440;
          const px = width / 2 + (x / 1440 - 0.5) * pathWidth;
          transform =
            "translate3d(" +
            px +
            "px," +
            (y * height) / 900 +
            "px,0) translate(-50%,-50%) perspective(1200px) rotate(" +
            roll +
            "deg) rotateY(" +
            yaw +
            "deg) scale(" +
            scale +
            ")";
          alpha = 1;
          z = d > 11 && d < 16.4 ? 4 : 1;
        }
      } else if (t >= 7.4) {
        if (i >= count) {
          style.opacity = "0";
          el.inert = true;
          return;
        }
        const delay = (0.6 * i) / count;
        const enter = ease(t, 7.4 + delay, 8.06 + delay);
        const rowCount = Math.min(cols, count - Math.floor(i / cols) * cols);
        const gx = ((i % cols) - (rowCount - 1) / 2) * (card + gap);
        const gy =
          (Math.floor(i / cols) - (rows - 1) / 2) * (card * 0.619 + gap) +
          height * 0.045;
        const x =
          gx * (3 - 2 * enter) + (gx < 0 ? -1 : 1) * width * 0.28 * (1 - enter);
        const y =
          gy * (4 - 3 * enter) + (i % 2 ? -1 : 1) * height * 0.25 * (1 - enter);
        transform =
          "translate3d(" +
          (width / 2 + x) +
          "px," +
          (height / 2 + y) +
          "px,0) translate(-50%,-50%) scale(" +
          card / 278 +
          ")";
        alpha = enter * (1 - globe);
      }
      el.inert = t < 8.6 || t > 12.5;
      style.opacity = String(alpha);
      style.zIndex = String(z);
      if (alpha) style.transform = transform;
    });
    stage.querySelector("[data-label]").inert = t < 8.6 || t > 12.5;
    if (!reduced.matches && current !== target) schedule();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(root);
  const resize = new ResizeObserver(schedule);
  resize.observe(stage);
  window.addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", schedule);
  return () => {
    release();
    for (const [name, fn] of Object.entries(events))
      stage.removeEventListener(name, fn);
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    reduced.removeEventListener("change", schedule);
  };
}
