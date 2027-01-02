import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const pi = Math.PI,
  clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const offsets = [-2.48, 1.86, -1.05, 2.68, -1.78, 1.03];

// Studio light panels reflected by the steel, generated locally.
function studio() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d"),
    bg = g.createLinearGradient(0, 0, 0, 256);
  for (const [n, col] of [
    [0, "#ffffff"],
    [0.36, "#b7c5c5"],
    [0.53, "#233334"],
    [0.64, "#d3dedb"],
    [1, "#233137"],
  ])
    bg.addColorStop(n, col);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  for (const [x, y, w, h, color] of [
    [25, 45, 58, 128, "white"],
    [94, 28, 24, 162, "#192424"],
    [142, 80, 17, 101, "white"],
    [266, 51, 42, 92, "white"],
    [310, 33, 60, 135, "#101f25"],
    [373, 22, 38, 146, "white"],
    [433, 60, 18, 133, "white"],
    [471, 81, 28, 95, "#203038"],
  ]) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  const texture = new T.CanvasTexture(c);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function mountLock(canvas, initial) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(28, 320 / 454, 0.1, 40);
  camera.position.z = 9.95;
  scene.environment = studio();
  const light = new T.DirectionalLight(0xfff9ee, 1.65);
  light.position.set(-4, 6, 5);
  scene.add(light, new T.HemisphereLight(0xe8ffff, 0xa0aeb3, 0.42));
  const rim = new T.DirectionalLight(0xd9faff, 2);
  rim.position.set(4, 3, -3);
  scene.add(rim);
  const material = (color, metalness = 0.12, roughness = 0.39) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const chrome = material(0xe7efed, 1, 0.18),
    silver = material(0xc8d3d1, 0.77, 0.31),
    ceramic = material(0xd6e2df, 0.2, 0.3),
    dark = material(0x172629, 0.45, 0.4),
    edge = material(0x5c6c6c, 0.82, 0.32),
    ivory = material(0xffffff);
  const group = (parent, x = 0, y = 0, z = 0) => {
    const obj = new T.Group();
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  };
  function mesh(parent, geometry, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, mat);
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const root = group(scene, 0, -0.43),
    body = group(root),
    bar = group(root, -0.62, 0, 0);
  function disc(parent, r, h, mat, x, y, z) {
    const m = mesh(parent, new T.CylinderGeometry(r, r, h, 96), mat, x, y, z);
    m.rotation.x = pi / 2;
    return m;
  }
  function torus(parent, r, t, mat, z) {
    return mesh(parent, new T.TorusGeometry(r, t, 12, 128), mat, 0, 0, z);
  }
  mesh(body, new RoundedBoxGeometry(2.61, 2.6, 0.77, 9, 0.37), ceramic);
  mesh(
    body,
    new RoundedBoxGeometry(2.57, 2.56, 0.71, 8, 0.35),
    edge,
    0,
    0,
    -0.075,
  );
  // Recessed shackle seats and pivot. The right leg must clear its socket before swivelling.
  for (const x of [-0.62, 0.62]) {
    mesh(body, new T.CylinderGeometry(0.235, 0.25, 0.058, 56), edge, x, 1.294);
    mesh(body, new T.CylinderGeometry(0.203, 0.203, 0.06, 56), dark, x, 1.3);
    const lip = torus(body, 0.22, 0.017, chrome, 0);
    lip.position.set(x, 1.323, 0);
    lip.rotation.x = pi / 2;
  }
  mesh(bar, new T.TorusGeometry(0.62, 0.18, 36, 80, pi), chrome, 0.62, 1.54);
  for (const x of [0, 1.24]) {
    const bottom = x ? 1.2 : 0.48;
    mesh(
      bar,
      new T.CylinderGeometry(0.18, 0.18, 1.54 - bottom, 64),
      chrome,
      x,
      (1.54 + bottom) / 2,
    );
    if (x)
      mesh(bar, new T.SphereGeometry(0.18, 48, 24), chrome, x, bottom).scale.y =
        0.4;
  }
  disc(body, 1.038, 0.08, dark, 0, 0, 0.391);
  torus(body, 1.043, 0.028, chrome, 0.417);
  torus(body, 1.079, 0.012, silver, 0.396);
  const rings = offsets.map((angle, i) => {
    const hub = group(body, 0, 0, 0.436 + i * 0.005);
    const r = 0.393 + i * 0.114;
    // Lathed chamfers catch the light on the edges of each drum.
    const profile = [
      [-0.052, -0.028],
      [-0.052, 0.003],
      [-0.043, 0.016],
      [-0.035, 0.019],
      [0.035, 0.019],
      [0.044, 0.015],
      [0.052, 0.002],
      [0.052, -0.028],
    ];
    const geo = new T.LatheGeometry(
      profile.reverse().map(([x, y]) => new T.Vector2(r + x, y)),
      128,
    );
    mesh(
      hub,
      geo,
      i % 2 ? ceramic : material(0xdde6e4, 0.35, 0.34),
    ).rotation.x = pi / 2;
    const tint = material(0xe94f2f, 0.23, 0.24);
    mesh(
      hub,
      new RoundedBoxGeometry(0.114, 0.103, 0.029, 3, 0.009),
      tint,
      0,
      r,
      0.022,
    );
    const marks = new T.InstancedMesh(
      new T.BoxGeometry(0.009, 0.025, 0.004),
      edge,
      i === 5 ? 47 : 3,
    );
    const dummy = new T.Object3D();
    let index = 0;
    for (let n = 1; n < 48; n++) {
      if (i !== 5 && n % 12 !== 0) continue;
      const a = (n * pi) / 24;
      dummy.position.set(-Math.sin(a) * r, Math.cos(a) * r, 0.02);
      dummy.scale.y = n % 4 ? 1 : 2;
      dummy.rotation.z = a;
      dummy.updateMatrix();
      marks.setMatrixAt(index++, dummy.matrix);
    }
    hub.add(marks);
    return { hub, tint, angle, velocity: 0, rest: angle };
  });
  const centre = group(body, 0, 0, 0.47);
  torus(centre, 0.316, 0.018, chrome, 0);
  const cap = material(0xd8e5e2, 0.18, 0.28);
  disc(centre, 0.3, 0.044, cap, 0, 0, 0);
  const key = group(centre, 0, 0, 0.025),
    check = group(centre, 0, 0, 0.027);
  disc(key, 0.082, 0.006, dark, 0, 0.055, 0);
  const slot = new T.Shape();
  slot.moveTo(-0.039, 0.04);
  slot.lineTo(-0.078, -0.15);
  slot.lineTo(0.078, -0.15);
  slot.lineTo(0.039, 0.04);
  slot.closePath();
  mesh(key, new T.ShapeGeometry(slot), dark, 0, 0, 0.004);
  for (const [x, y, l, a] of [
    [-0.093, -0.045, 0.155, -0.77],
    [0.056, 0.003, 0.3, 0.83],
  ])
    mesh(
      check,
      new RoundedBoxGeometry(l, 0.052, 0.026, 3, 0.012),
      ivory,
      x,
      y,
      0,
    ).rotation.z = a;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let state = initial,
    start = performance.now(),
    last = start,
    frame = 0,
    tx = 0,
    ty = 0,
    rx = 0,
    ry = 0,
    disposed = false;
  const green = new T.Color(0x008856),
    red = new T.Color(0xe94726),
    pale = new T.Color(0xd8e5e2);
  function render(now) {
    frame = 0;
    const dt = Math.min(0.06, Math.max(0.001, (now - last) / 1000));
    last = now;
    const still = reduce.matches,
      t = still ? 5 : (now - start) / 1000;
    const success = state.phase === "success",
      wrong = state.phase === "wrong";
    const open = success ? ease((t - 0.18) / 0.34) : 0;
    const swing = success ? ease((t - 0.52) / 0.54) : 0;
    const bounce = success ? Math.max(0, t - 0.52) : 0;
    const shake = wrong && !still ? Math.sin(t * 52) * Math.exp(-6 * t) : 0;
    bar.position.y =
      0.54 * open + 0.045 * Math.sin(bounce * 23) * Math.exp(-10 * bounce);
    bar.rotation.y = -1.14 * swing;
    body.position.y = -0.048 * open;
    const flip = success ? ease((t - 0.03) / 0.36) : 0;
    centre.rotation.y = pi * flip;
    check.visible = flip > 0.5;
    key.visible = !check.visible;
    // Keep faces front-facing when the rotating centre changes sides.
    if (check.visible) centre.rotation.y -= pi;
    cap.color.copy(pale).lerp(green, ease((flip - 0.3) / 0.35));
    let moving = false;
    rings.forEach((ring, i) => {
      const aligned = i < state.count;
      const goal = wrong ? ring.rest : aligned ? 0 : ring.rest;
      if (still) {
        ring.angle = goal;
        ring.velocity = 0;
      } else if (!aligned || t > i * 0.022 || success || wrong) {
        const steps = Math.ceil(dt * 120),
          step = dt / steps;
        for (let j = 0; j < steps; j++) {
          ring.velocity +=
            ((goal - ring.angle) * 236 - ring.velocity * 24) * step;
          ring.angle += ring.velocity * step;
        }
      }
      if (Math.abs(goal - ring.angle) + Math.abs(ring.velocity) > 0.001)
        moving = true;
      ring.hub.rotation.z = ring.angle;
      ring.tint.color
        .copy(red)
        .lerp(green, success ? ease((t - 0.15 - i * 0.035) / 0.14) : 0);
      ring.tint.emissive
        .copy(ring.tint.color)
        .multiplyScalar(0.18 + (aligned ? 0.25 : 0));
      ring.hub.position.z =
        0.436 + i * 0.005 + Math.min(0.035, Math.abs(ring.velocity) * 0.002);
    });
    const k = still ? 1 : 1 - Math.exp(-dt * 8);
    rx += (tx - rx) * k;
    ry += (ty - ry) * k;
    root.rotation.set(
      0.095 + ry * 0.2,
      -0.13 + rx * 0.32 + 0.17 * swing + shake * 0.16,
      -0.028 + 0.04 * rx + shake * 0.06,
    );
    root.position.x = 0.09 * shake;
    root.position.y =
      -0.51 + (still ? 0 : 0.02 * Math.sin(now * 0.002)) - 0.065 * open;
    renderer.render(scene, camera);
    if (
      !still &&
      (moving || t < 1.4 || Math.abs(rx - tx) + Math.abs(ry - ty) > 0.001)
    )
      wake();
  }
  function wake() {
    if (!frame && !disposed && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function pointer(e) {
    if (reduce.matches) return;
    const r = canvas.getBoundingClientRect();
    tx = clamp((e.clientX - r.left) / r.width) * 2 - 1;
    ty = clamp((e.clientY - r.top) / r.height) * 2 - 1;
    wake();
  }
  function rest() {
    tx = ty = 0;
    wake();
  }
  function size() {
    const width = Math.max(
      1,
      Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)),
    );
    renderer.setSize(width, Math.round((width * 454) / 320), false);
    wake();
  }
  const observer = new ResizeObserver(size);
  observer.observe(canvas);
  size();
  window.addEventListener("pointermove", pointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", rest);
  document.addEventListener("visibilitychange", wake);
  return {
    update(next) {
      state = next;
      start = performance.now();
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", pointer);
      document.documentElement.removeEventListener("pointerleave", rest);
      document.removeEventListener("visibilitychange", wake);
      const materials = new Set();
      scene.traverse((m) => {
        if (m.isMesh) {
          if (m.isInstancedMesh) m.dispose();
          m.geometry.dispose();
          materials.add(m.material);
        }
      });
      materials.forEach((m) => m.dispose());
      scene.environment.dispose();
      renderer.dispose();
    },
  };
}
