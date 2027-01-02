import { frost } from "./frost";
// All positions use CSS pixels. Water is a damped, coupled spring chain.
const { sin, cos, min, max, abs, PI } = Math,
  tau = 2 * PI,
  clamp = (x, l, h) => min(h, max(l, x));
export function ocean(canvas, reduced, setIce) {
  const c = canvas.getContext("2d"),
    bed = document.createElement("canvas"),
    N = 120,
    heights = new Float32Array(N + 1),
    speed = new Float32Array(N + 1),
    line = new Float32Array(N + 1);
  let w,
    h,
    d,
    s,
    sea,
    floor,
    seed = 71,
    t = 0,
    last = 0,
    frame,
    drag,
    oldX,
    oldY,
    sheet,
    stillFrame,
    ice = false,
    freeze = 0,
    tilt = 0,
    ac,
    gain,
    muted = true,
    listening = false,
    lastShake = 0;
  const digits = [{ a: -0.23 }, { a: 0.22 }, { a: 0.13 }],
    drops = [],
    fish = [],
    bits = [],
    plants = [];
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function fade(ctx, x, y, r, inner, outer) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    return g;
  }
  function grad(ctx, y, end, ...colors) {
    let g = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  }
  function oval(ctx, x, y, rx, ry, col, rot = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, tau);
    ctx.fillStyle = col;
    ctx.fill();
  }
  function stroke(ctx, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function seabed() {
    const b = bed.getContext("2d");
    bed.width = w * d;
    bed.height = h * d;
    b.scale(d, d);
    for (let j = 0; j < 85; j++) {
      let x = rand() * w,
        y = floor + rand() * h * 0.04,
        r = (0.01 + rand() * 0.045) * h * (0.6 + abs(x / w - 0.5));
      oval(
        b,
        x,
        y,
        r * 1.5,
        r,
        fade(b, x - r * 0.5, y - r, r * 2, "#42706a", "#041719"),
        rand() - 0.5,
      );
    }
    b.beginPath();
    for (let x = 0; x < w + 6; x += 5)
      b.lineTo(
        x,
        floor + sin(x * 0.016) * 3 + sin(x * 0.06) * 1.5 + rand() * 2,
      );
    b.lineTo(w, h);
    b.lineTo(0, h);
    b.closePath();
    b.fillStyle = grad(
      b,
      floor - 6,
      h,
      "#a0b69c",
      "#3b6259",
      "#0b2c30",
      "#03161d",
    );
    b.fill();
    b.save();
    b.clip();
    for (let j = 0; j < w * 14; j++) {
      let x = rand() * w,
        y = floor - 6 + rand() * h * 0.11;
      b.fillStyle = rand() > 0.5 ? "#0004" : "#fff2";
      b.fillRect(x, y, rand() * 2.5, rand() * 1.5);
    }
    b.restore();
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    d = min(devicePixelRatio || 1, 1.65, Math.sqrt(3400000 / (w * h)));
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    sea = h * (w < 650 ? 0.485 : 0.535);
    floor = h * 0.906;
    s = min(w * 0.267, h * 0.345);
    seed = 71;
    bits.length = plants.length = fish.length = 0;
    for (let i = 0; i < 175; i++)
      bits.push([rand(), rand(), rand(), rand() * tau]);
    for (let i = 0; i < 64; i++)
      plants.push([
        (i % 2 ? w : 0) + (i % 2 ? -1 : 1) * rand() ** 1.3 * w * 0.18,
        (0.04 + rand() * 0.32) * h,
        rand() * tau,
        rand() * 9 + 3,
      ]);
    for (let i = 0; i < 11; i++)
      fish.push([
        rand(),
        0.55 + rand() * 0.3,
        rand() > 0.5 ? 1 : -1,
        rand() * 0.6 + 0.5,
        i % 3,
      ]);
    seabed();
    reset();
  }
  function reset() {
    ice = false;
    freeze = 0;
    setIce(false);
    drag = null;
    tilt = 0;
    speed.fill(0);
    heights.fill(0);
    drops.length = 0;
    sheet = null;
    stillFrame = null;
    digits.forEach((p, i) => {
      p.x = w / 2 + (i - 1) * s * 1.09;
      p.y = sea + s * (i === 1 ? 0.54 : 0.26);
      p.vx = p.vy = p.spin = 0;
      p.angle = p.a;
    });
    paint();
  }
  function yAt(x) {
    const u = clamp((x / w) * N, 0, N - 0.001),
      i = Math.floor(u);
    return line[i] + (line[i + 1] - line[i]) * (u - i);
  }
  function surface() {
    c.beginPath();
    c.moveTo(0, line[0]);
    for (let i = 1; i <= N; i++) c.lineTo((w * i) / N, line[i]);
  }
  function stir(x, power) {
    if (ice) return;
    const k = Math.round((x / w) * N);
    for (let j = -7; j <= 7; j++)
      if (k + j >= 0 && k + j <= N)
        speed[k + j] += power * Math.exp((-j * j) / 14);
    for (let j = 0; j < min(40, abs(power) * 3); j++)
      drops.push({
        x: x + rand() * 30 - 15,
        y: yAt(x),
        vx: (rand() - 0.5) * 6,
        vy: -rand() * min(15, abs(power) * 1.6),
        r: rand() * 2 + 0.5,
      });
    if (drops.length > 240) drops.splice(0, drops.length - 240);
  }
  function step(dt) {
    t += (dt / 60) * (1 - freeze);
    if (ice) tilt *= Math.pow(0.88, dt);
    let f = dt * (1 - freeze);
    for (let i = 0; i <= N; i++)
      speed[i] +=
        ((heights[max(0, i - 1)] + heights[min(N, i + 1)] - 2 * heights[i]) *
          0.27 -
          0.012 * heights[i] -
          0.045 * speed[i]) *
        f;
    for (let i = 0; i <= N; i++)
      heights[i] = clamp(heights[i] + speed[i] * f, -h * 0.24, h * 0.24);
    tilt *= Math.pow(0.962, dt);
    for (const [i, p] of digits.entries()) {
      if (p === drag) continue;
      const home =
        w / 2 + (i - 1) * s * 1.09 + sin(t * 0.72 + i * 3) * s * 0.06;
      const target =
        yAt(p.x) +
        s * (i === 1 ? 0.51 : 0.23) +
        s * 0.045 * sin(t * 1.7 + i * 2);
      p.vx += ((home - p.x) * 0.004 - p.vx * 0.08) * f;
      p.vy += ((target - p.y) * 0.017 - p.vy * 0.104) * f;
      p.x = clamp(p.x + p.vx * f, s * 0.38, w - s * 0.38);
      p.y = clamp(p.y + p.vy * f, h * 0.235, floor - s * 0.39);
      p.spin +=
        ((p.a + sin(t * 1.34 + i) * 0.105 - p.angle) * 0.009 - 0.08 * p.spin) *
        f;
      p.angle += p.spin * f;
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      let p = drops[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.37 * dt;
      if (p.y > yAt(p.x) + 6) drops.splice(i, 1);
    }
  }
  const four = new Path2D(
    "M9 -46 H30 V8 H41 V25 H30 V46 H10 V25 H-39 V8 Z M10 -18 L-12 8 H10 Z",
  );
  const zero = new Path2D();
  zero.ellipse(0, 0, 36, 47, 0, 0, tau);
  zero.moveTo(16, 0);
  zero.ellipse(0, 0, 16, 28, 0, 0, tau);
  function digit(p, i, wet) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle);
    c.scale(s / 100, s / 100);
    if (wet) {
      c.translate(2.5 * sin(t * 2 + i), 2);
      c.scale(1.035, 0.97);
    }
    let path = i === 1 ? zero : four;
    const side = grad(
      c,
      -46,
      48,
      "#e3ffff",
      wet ? "#3fbdbe" : "#77b8be",
      "#124e58",
    );
    c.fillStyle = side;
    for (let j = 10; j > 0; j--) {
      c.save();
      c.translate(0.85 * j, 0.55 * j);
      c.fill(path, "evenodd");
      c.restore();
    }
    c.fillStyle = grad(
      c,
      -48,
      52,
      ...(wet
        ? ["#eaffff", "#93e5e3", "#54acb6", "#307c89"]
        : ["#ffffff", "#d6e8e9", "#a3cbd1"]),
    );
    c.fill(path, "evenodd");
    strokePath();
    function strokePath() {
      c.strokeStyle = "#eaffffcc";
      c.lineWidth = 0.95;
      c.stroke(path);
    }
    c.clip(path, "evenodd");
    for (let j = 0; j < 8; j++) {
      c.beginPath();
      c.moveTo(-56, 20 * j - 80);
      for (let x = -56; x <= 56; x += 4)
        c.lineTo(x, 20 * j - 80 + sin(x * 0.09 + j + t * 1.7) * 6 + x * 0.39);
      stroke(c, "#f0ffff28", 2.4);
    }
    c.fillStyle = "#ffffff25";
    c.beginPath();
    c.moveTo(-45, -47);
    c.lineTo(42, -47);
    c.lineTo(-40, 30);
    c.fill();
    c.restore();
  }
  function swim([start, level, dir, k, color], i) {
    let x =
      ((((start * w + t * dir * k * 32) % (w + 140)) + w + 210) % (w + 140)) -
      70;
    c.save();
    c.translate(x, h * level + sin(t * 1.9 + i) * 7);
    let z = clamp(w / 1200, 0.62, 1.5) * k;
    c.scale(dir * z, z);
    let hue = ["#4eaeff", "#ffac57", "#91edee"][color];
    c.fillStyle = hue;
    c.beginPath();
    c.moveTo(-10, 0);
    c.lineTo(-24, -9 + sin(t * 10) * 3);
    c.lineTo(-21, 0);
    c.lineTo(-24, 9 + sin(t * 10) * 3);
    c.fill();
    oval(c, 0, 0, 16, 8, grad(c, -8, 8, "#193c59", hue, "#e7fff7"));
    oval(c, 9, -1, 2, 2, "white");
    oval(c, 10, -1, 1.45, 1.45, "#051c2b");
    oval(c, -3, 2, 6, 2, "#14344f99", -0.31);
    c.restore();
  }
  function paint() {
    if (stillFrame) {
      c.clearRect(0, 0, w, h);
      c.drawImage(stillFrame, 0, 0, w, h);
      sheet.debris(1);
      return;
    }
    for (let i = 0; i <= N; i++) {
      let x = i / N;
      line[i] =
        sea +
        heights[i] * (1 - freeze * 0.92) +
        freeze * (sin(x * 16) * 2 + cos(x * 37) * 1.3) +
        tilt * (x - 0.5) +
        (1 - freeze) *
          (sin(x * 10 + t * 1.7) * h * 0.009 +
            cos(x * 23 - t * 1.25) * 4 +
            sin(x * 75 + t * 2.2) * 1.6);
    }
    c.clearRect(0, 0, w, h);
    for (let [x, y, k, a] of bits)
      oval(
        c,
        x * w,
        (y * h + t * 2 * k) % h,
        0.4 + k,
        0.4 + k,
        `rgba(208,252,255,${0.34 + 0.24 * sin(t + a)})`,
      );
    digits.forEach((p, i) => digit(p, i, false));
    c.save();
    surface();
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.closePath();
    c.clip();
    c.fillStyle = grad(
      c,
      sea - 80,
      h,
      "#46aca9",
      "#13797e",
      "#073945",
      "#041920",
      "#021017",
    );
    c.fillRect(0, 0, w, h);
    c.fillStyle = fade(c, w * 0.56, sea, w * 0.53, "#6fffc93d", "#000c1944");
    c.fillRect(0, 0, w, h);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 23; i++) {
      let x = (i / 21) * w + sin(t * 0.67 + i) * 20,
        r = w * (0.007 + 0.06 * (0.5 + 0.5 * sin(i * 35.6)));
      c.fillStyle = grad(c, sea - 30, h, "#b0fff825", "#83e5da05", "#affffb00");
      c.beginPath();
      c.moveTo(x, yAt(x));
      c.lineTo(x + r, yAt(x + r));
      c.lineTo(x + r * 2 - h * 0.25, h);
      c.lineTo(x - h * 0.28, h);
      c.fill();
    }
    c.restore();
    c.drawImage(bed, 0, 0, w, h);
    for (let [x, len, a, b] of plants) {
      let end = x + sin(t * 0.85 + a) * len * 0.12;
      c.beginPath();
      c.moveTo(x - b, floor);
      c.bezierCurveTo(
        x - b * 2,
        floor - len * 0.45,
        end + b * 2,
        floor - len * 0.68,
        end,
        floor - len,
      );
      c.bezierCurveTo(
        end + b * 3,
        floor - len * 0.73,
        x + b,
        floor - len * 0.49,
        x + b,
        floor,
      );
      c.fillStyle = grad(
        c,
        floor - len,
        floor,
        a > 4 ? "#a9de88" : "#3d9870",
        "#136350",
        "#092a24",
      );
      c.fill();
    }
    for (let i = 0; i < 7; i++) swim(fish[i], i);
    digits.forEach((p, i) => {
      oval(c, p.x, floor, s * 0.44, s * 0.042, "#04181955");
      digit(p, i, true);
    });
    for (let i = 7; i < fish.length; i++) swim(fish[i], i);
    for (let [x, y, k, a] of bits) {
      const by = h - ((y * h + t * (10 + k * 28)) % (h * 0.69)),
        bx = x * w + sin(a + t * 2) * 7,
        r = 0.6 + 3 * k ** 3;
      if (by > floor) continue;
      oval(c, bx, by, r, r, "#c5ffff0b");
      stroke(c, "#bcfff968", 0.65);
      oval(c, bx - r * 0.3, by - r * 0.46, r * 0.32, r * 0.2, "#efffffbd");
    }
    if (freeze > 0) sheet.draw(freeze, yAt);
    c.restore();
    c.save();
    surface();
    c.shadowColor = "#89ffef";
    c.shadowBlur = 12;
    stroke(c, "#9fffee70", 7);
    stroke(c, "#ddffff", 1.65);
    c.restore();
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      for (let i = 0; i <= N; i++)
        c.lineTo(
          (i * w) / N,
          line[i] + 4 + sin(t * 2 + i * 0.54 + j) * 3 + j * 3,
        );
      stroke(c, "#c5fffb52", 1);
    }
    if (freeze === 1 && sheet.stable() && !reduced) {
      stillFrame = document.createElement("canvas");
      stillFrame.width = canvas.width;
      stillFrame.height = canvas.height;
      stillFrame.getContext("2d").drawImage(canvas, 0, 0);
    }
    sheet?.debris(freeze);
    for (let p of drops) oval(c, p.x, p.y, p.r, p.r * 1.3, "#cdfffaad");
  }
  function shake() {
    if (ice) {
      winter(false);
      return;
    }
    tilt = h * 0.36 * (rand() > 0.5 ? 1 : -1);
    digits.forEach((p, i) => {
      p.vy = -h * (0.009 + rand() * 0.018);
      p.spin = (rand() - 0.5) * 0.18;
      p.vx = (rand() - 0.5) * s * 0.08;
      stir(p.x, i === 1 ? 10 : -14);
    });
    if (reduced) {
      step(1);
      paint();
    }
  }

  function thaw() {
    sheet = null;
    stillFrame = null;
    ice = false;
    freeze = 0;
    setIce(false);
    if (!reduced) shake();
    else paint();
  }
  function winter(on) {
    if (on === ice) return;
    if (!on) {
      strike(w / 2, sea + 50, true);
      return;
    }
    drag = null;
    ice = true;
    setIce(true);
    sheet = frost(c, w, h, sea, rand, reduced);
    drops.length = 0;
    if (reduced) {
      freeze = 1;
      paint();
    }
  }
  function strike(x, y, all = false) {
    stillFrame = null;
    sheet.hit(x, y, all);
    if (reduced) {
      if (sheet.advance(0)) thaw();
      else paint();
    }
  }
  function point(e) {
    let rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }
  function down(e) {
    if (!e.isPrimary) return;
    if (ice) {
      const [x, y] = point(e);
      if (y >= yAt(x) - 16) strike(x, max(y, sea));
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    [oldX, oldY] = point(e);
    drag =
      digits.find((p) => Math.hypot(p.x - oldX, p.y - oldY) < s * 0.52) || true;
    stir(oldX, -8);
  }
  function move(e) {
    if (!e.isPrimary) return;
    let [x, y] = point(e);
    canvas.style.cursor = drag
      ? "grabbing"
      : ice || abs(y - yAt(x)) < 35
        ? "pointer"
        : digits.some((p) => Math.hypot(p.x - x, p.y - y) < s * 0.52)
          ? "grab"
          : "default";
    if (!drag) return;
    let dx = x - oldX,
      dy = y - oldY;
    oldX = x;
    oldY = y;
    if (drag !== true) {
      drag.x = clamp(drag.x + dx, s * 0.38, w - s * 0.38);
      drag.y = clamp(drag.y + dy, s * 0.42, floor - s * 0.42);
      drag.vx = clamp(dx, -9, 9);
      drag.vy = clamp(dy, -12, 12);
      drag.angle += dx * 0.004;
    }
    stir(x, clamp(dy * 0.5 - abs(dx) * 0.18, -8, 8));
    tilt = clamp(tilt + dx * 0.6, -h * 0.45, h * 0.45);
    if (reduced) paint();
  }
  function up() {
    drag = null;
  }
  function motion(e) {
    let v = e.acceleration || e.accelerationIncludingGravity;
    if (!v || reduced) return;
    if (Math.hypot(v.x, v.y, v.z) > 17 && Date.now() - lastShake > 1100) {
      lastShake = Date.now();
      shake();
    }
  }
  function listen() {
    if (!listening) window.addEventListener("devicemotion", motion);
    listening = true;
  }
  function sound(on) {
    if (!on) {
      muted = true;
      ac?.suspend();
      return false;
    }
    try {
      if (!ac) {
        ac = new AudioContext();
        let source = ac.createBufferSource(),
          b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate),
          a = b.getChannelData(0);
        for (let i = 1; i < a.length; i++)
          a[i] = 0.97 * a[i - 1] + (Math.random() - 0.5) * 0.07;
        source.buffer = b;
        source.loop = true;
        gain = ac.createGain();
        gain.gain.value = 0.16;
        source.connect(gain).connect(ac.destination);
        source.start();
        let lfo = ac.createOscillator(),
          depth = ac.createGain();
        lfo.frequency.value = 0.19;
        depth.gain.value = 0.09;
        lfo.connect(depth).connect(gain.gain);
        lfo.start();
      }
      ac.resume();
      muted = false;
      return true;
    } catch {
      return false;
    }
  }
  function loop(now) {
    const elapsed = max(0, min(150, now - last));
    if (sheet?.advance(elapsed / 1000)) thaw();
    if (ice) freeze = min(1, freeze + elapsed / 1000);
    const dt = min(2.4, elapsed * 0.06);
    last = now;
    const n = Math.ceil(dt);
    for (let i = 0; i < n; i++) step(dt / n);
    paint();
    frame = requestAnimationFrame(loop);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!reduced && !document.hidden) frame = requestAnimationFrame(loop);
    if (ac && !muted) {
      if (document.hidden) ac.suspend();
      else ac.resume();
    }
  }
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    lostpointercapture: up,
    pointercancel: up,
  };
  for (const [k, v] of Object.entries(events)) canvas.addEventListener(k, v);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", restart);
  resize();
  restart();
  return {
    shake,
    winter,
    reset,
    sound,
    listen,
    stop() {
      cancelAnimationFrame(frame);
      ac?.close();
      window.removeEventListener("resize", resize);
      window.removeEventListener("devicemotion", motion);
      document.removeEventListener("visibilitychange", restart);
      for (const [k, v] of Object.entries(events))
        canvas.removeEventListener(k, v);
    },
  };
}
