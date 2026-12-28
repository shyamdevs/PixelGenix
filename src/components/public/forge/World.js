import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const { sin, cos, PI } = Math;
function fade(a, b, p) {
  let u = Math.max(0, Math.min(1, (p - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export function createWorld(canvas) {
  const render = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const gl = render.getContext(),
    dbg = gl.getExtension("WEBGL_debug_renderer_info");
  render.shadowMap.enabled = !(
    dbg && /swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  );
  render.shadowMap.type = T.PCFShadowMap;
  const root = new T.Scene(),
    cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
  function group(p = root, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  const mats = new Map(),
    geos = new Map();
  function put(p, g, c, x, y, z) {
    if (!mats.has(c)) mats.set(c, new T.MeshPhongMaterial({ color: c, shininess: 22, specular: 0x323344 }));
    const o = new T.Mesh(g, mats.get(c));
    p.add(o);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    const k = [w, h, d, r].join();
    if (!geos.has(k)) geos.set(k, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d));
    return put(p, geos.get(k), c, x, y, z);
  }
  function cyl(p, c, x, y, z, r, h, axis = "y") {
    const k = "r" + r + "/" + h;
    if (!geos.has(k)) geos.set(k, new T.CylinderGeometry(r, r, h, 24));
    const m = put(p, geos.get(k), c, x, y, z);
    if (axis === "z") m.rotation.x = PI / 2;
    if (axis === "x") m.rotation.z = PI / 2;
    return m;
  }
  const navy = 0x112348,
    blue = 0x144fe4,
    ice = 0xbddcff,
    metal = 0x6e91bb,
    white = 0xf9fbff,
    orange = 0xff6922,
    aqua = 0x32f6d3,
    black = 0x0b1530;
  const fixed = group();
  root.add(new T.HemisphereLight(0xfffaff, 0x8eafff, 1.68));
  const sun = new T.DirectionalLight(0xfff3da, 2.22);
  sun.position.set(-5, 13, 7);
  root.add(sun);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, bottom: -10, top: 10, near: 0.2, far: 38 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(768, 768);
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.00035;
  const edge = new T.DirectionalLight(0xb4deff, 1.35);
  edge.position.set(6, 4, -7);
  root.add(edge);
  box(fixed, blue, 0, -0.62, 0, 16, 0.73, 8.8, 0.34);
  box(fixed, white, 0, -0.19, 0, 16, 0.5, 8.8, 0.23);
  box(fixed, navy, 5, 0.06, 1, 5.8, 0.04, 4.7);
  for (let j = 0; j < 9; j++) box(fixed, white, 2.45 + j * 0.65, 0.088, 2.84, 0.4, 0.02, 0.065);
  for (let j = 0; j < 6; j++)
    box(fixed, orange, -6.8 + j * 0.54, 0.076, 3.36, 0.24, 0.025, 0.62).rotation.y = -0.42;
  for (let j = 0; j < 3; j++) box(fixed, blue, -3 + j * 0.24, 0.074, 3.36, 0.085, 0.018, 0.6);
  function parcel(p, x, y, z, c, s = 1) {
    const g = group(p, x, y, z);
    g.scale.setScalar(s);
    box(g, c, 0, 0, 0, 1.22, 1.08, 1.11, 0.06);
    box(g, white, 0, 0.545, 0, 0.22, 0.018, 1.08);
    box(g, white, 0, 0.34, 0.559, 0.22, 0.35, 0.018);
    box(g, white, -0.26, -0.18, 0.561, 0.46, 0.28, 0.022);
    for (let j = 0; j < 6; j++)
      box(g, navy, -0.425 + j * 0.065, -0.18, 0.578, j % 2 ? 0.025 : 0.048, 0.165, 0.014);
    return g;
  }
  for (let j = 0; j < 3; j++) {
    const x = -6.55 + j * 1.65;
    for (let l = 0; l < 3; l++) {
      const y = 0.27 + l * 1.36;
      box(fixed, blue, x, y, -2.83, 1.66, 0.17, 1.57);
      parcel(fixed, x, y + 0.59, -2.83, [ice, orange, white, blue][(j * 2 + l) % 4], 0.91);
    }
  }
  for (let j = 0; j < 4; j++)
    for (const z of [-3.59, -2.1]) box(fixed, navy, -7.38 + j * 1.65, 2.06, z, 0.12, 4.1, 0.12);
  box(fixed, navy, -5.62, 4.16, -2.82, 5.35, 0.18, 1.75, 0.06);
  box(fixed, blue, -5.45, 0.6, 1, 2.54, 1.13, 2.2, 0.14);
  box(fixed, white, -5.45, 1.18, 1, 2.64, 0.16, 2.27, 0.07);
  for (let i = 0; i < 4; i++) box(fixed, ice, -6.28 + i * 0.55, 0.72, 2.11, 0.32, 0.085, 0.032);
  box(fixed, navy, -0.53, 1.01, 1, 6.8, 0.38, 1.98, 0.06);
  for (let i = 0; i < 27; i++) cyl(fixed, i % 3 ? metal : ice, -3.76 + i * 0.25, 1.19, 1, 0.122, 1.88, "z");
  for (const z of [0.03, 1.97]) {
    box(fixed, blue, -0.53, 1.14, z, 6.8, 0.33, 0.1);
    for (let j = 0; j < 5; j++) box(fixed, navy, -3.55 + j * 1.5, 0.53, z, 0.16, 1, 0.13);
  }
  const runner = group();
  for (let i = 0; i < 5; i++) box(runner, aqua, i * 1.2, 1.14, 2.032, 0.48, 0.07, 0.02);
  for (const z of [-0.33, 2.33]) {
    box(fixed, white, 0.52, 1.98, z, 0.62, 3.81, 0.56, 0.09);
    box(fixed, blue, 0.52, 0.7, z, 0.69, 1.3, 0.63, 0.09);
    box(fixed, navy, 0.52, 2.8, z + 0.29, 0.37, 0.65, 0.035);
    for (let j = 0; j < 3; j++)
      box(fixed, j === 0 ? aqua : metal, 0.52, 3 - j * 0.2, z + 0.317, 0.2, 0.08, 0.025);
  }
  box(fixed, blue, 0.52, 3.87, 1, 0.95, 0.6, 3.56, 0.17);
  box(fixed, orange, 0.52, 4.25, 1, 0.49, 0.2, 1.2, 0.07);
  const stamp = group(root, 0.52, 3.34, 1);
  box(stamp, metal, 0, 0.44, 0, 0.4, 1.12, 0.44);
  box(stamp, navy, 0, -0.09, 0, 1.41, 0.25, 1.45, 0.07);
  box(stamp, aqua, 0, -0.22, 0, 1.37, 0.04, 1.42);
  for (let i = 0; i < 3; i++) {
    const x = -0.65 + 1.24 * i;
    box(fixed, i === 1 ? blue : ice, x, 1.25, -2.79, 1.17, 2.38, 1.7, 0.09);
    for (let j = 0; j < 6; j++) box(fixed, navy, x, 1.98 - j * 0.29, -1.92, 0.77, 0.095, 0.035);
    cyl(fixed, ice, x, 2.48, -2.8, 0.44, 0.12);
    cyl(fixed, navy, x, 2.56, -2.8, 0.33, 0.06);
  }
  for (let i = 0; i < 3; i++) {
    const x = 2.7 + i * 1.4;
    cyl(fixed, metal, x, 1.34, -2.8, 0.61, 2.4);
    for (let j = 0; j < 3; j++) cyl(fixed, white, x, 0.42 + j * 0.98, -2.8, 0.64, 0.15);
    cyl(fixed, blue, x, 2.58, -2.8, 0.6, 0.17);
    cyl(fixed, orange, x, 2.76, -2.8, 0.24, 0.26);
  }
  const roadExt = box(root, navy, 7.89, -0.03, 1, 1, 0.22, 4.7);
  const van = group(root, 0, 0, 1);
  box(van, metal, 4.98, 1.08, 0, 4.48, 0.45, 1.95, 0.07);
  box(van, blue, 6.37, 1.92, 0, 1.7, 1.88, 2.02, 0.24);
  box(van, navy, 6.46, 2.19, 0, 1.59, 0.84, 2.065, 0.15);
  box(van, white, 6.38, 2.72, 0, 1.76, 0.26, 2.15, 0.12);
  box(van, navy, 7.22, 1.26, 0, 0.17, 0.3, 2.03);
  box(van, orange, 6.33, 1.59, 0, 1.6, 0.17, 2.05);
  for (const s of [-1, 1]) {
    box(van, ice, 4.15, 1.37, s * 0.97, 2.72, 0.42, 0.1);
    box(van, white, 7.23, 1.53, s * 0.73, 0.08, 0.2, 0.43);
    for (const x of [3.6, 6.34]) {
      cyl(van, black, x, 0.63, s * 0.95, 0.55, 0.42, "z");
      cyl(van, ice, x, 0.63, s * 1.18, 0.305, 0.08, "z");
      cyl(van, blue, x, 0.63, s * 1.23, 0.15, 0.09, "z");
    }
  }
  const cargo = parcel(root, -5.45, 1.8, 1, orange),
    arm = group(root, -3.84, 0, -0.62);
  cyl(arm, navy, 0, 0.45, 0, 0.72, 0.8);
  cyl(arm, orange, 0, 0.98, 0, 0.55, 0.46);
  const base = group(arm, 0, 1.2, 0),
    elbow = group(base, 0, 2.38, 0),
    wrist = group(elbow, 0, 2.38, 0);
  for (const joint of [base, elbow]) {
    box(joint, orange, 0, 1.19, 0, 0.48, 2.4, 0.59, 0.15);
    box(joint, white, 0, 1.19, 0.3, 0.23, 1.48, 0.04);
    cyl(joint, navy, 0, 0, 0, 0.46, 0.78, "z");
    cyl(joint, ice, 0, 0, 0, 0.29, 0.82, "z");
    cyl(joint, blue, 0, 0, 0, 0.17, 0.86, "z");
  }
  cyl(wrist, navy, 0, 0, 0, 0.25, 0.6, "z");
  cyl(wrist, metal, 0, -0.24, 0, 0.14, 0.45);
  cyl(wrist, navy, 0, -0.48, 0, 0.42, 0.12);
  const label = box(cargo, navy, 0.38, 0.56, 0, 0.29, 0.02, 0.62);
  const batch = new Map();
  fixed.updateMatrixWorld(true);
  fixed.traverse((o) => {
    if (!o.isMesh) return;
    const k = o.geometry.uuid + o.material.uuid;
    if (!batch.has(k)) batch.set(k, []);
    batch.get(k).push(o);
  });
  for (const list of batch.values()) {
    const m = new T.InstancedMesh(list[0].geometry, list[0].material, list.length);
    list.forEach((o, i) => m.setMatrixAt(i, o.matrixWorld));
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }
  root.remove(fixed);
  let W, H;
  return {
    animateIdle: render.shadowMap.enabled,
    paint(w, h, p, t, u, v) {
      if (W !== w || H !== h) {
        render.setPixelRatio(Math.min(1.6, devicePixelRatio, Math.sqrt(1160000 / w / h)));
        render.setSize(w, h, false);
        W = w;
        H = h;
      }
      const pick = fade(0.15, 0.35, p),
        rise = fade(0.08, 0.16, p) - fade(0.35, 0.43, p),
        drive = fade(0.84, 1, p) * 4.5;
      const ax = -5.45 + 2.94 * pick,
        ay = 1.8 + 1.53 * rise + 0.06 * pick;
      const y = ay + 1.08 + 1.18 * (1 - fade(0.018, 0.08, p) + fade(0.43, 0.51, p)) - 1.2;
      const dx = ax + 3.84,
        dz = 1.62,
        r = Math.hypot(dx, dz);
      arm.rotation.y = -Math.atan2(dz, dx);
      const theta = Math.atan2(r, y),
        beta = Math.acos(Math.min(1, Math.hypot(y, r) / 4.76));
      base.rotation.z = -theta + beta;
      elbow.rotation.z = -2 * beta;
      wrist.rotation.z = theta + beta;
      const flow = 3.03 * fade(0.43, 0.57, p) + 3.64 * fade(0.67, 0.83, p);
      cargo.position.set(ax + flow + drive, ay, 1);
      label.visible = p > 0.62;
      runner.position.x = -3.51 + (flow % 1.2);
      stamp.position.y = 3.34 - 0.66 * (fade(0.57, 0.61, p) - fade(0.63, 0.67, p));
      van.position.x = drive;
      roadExt.scale.x = 0.001 + drive;
      roadExt.position.x = 7.89 + drive / 2;
      const a = fade(0, 0.22, p),
        b = fade(0.29, 0.58, p),
        c = fade(0.63, 0.85, p),
        end = fade(0.83, 1, p);
      const yaw = 0.62 - 0.11 * a - 0.03 * b - 0.94 * c + 0.13 * sin(t * 0.41) + u * 0.36;
      const pitch = 0.51 + 0.16 * a - 0.24 * b + 0.17 * c + v * 0.18;
      const tx = -3.91 * a + 4.26 * b + 4.32 * c + drive * 0.89,
        ty = 1.6 + 0.9 * a - 0.64 * b - 0.29 * c;
      const size = Math.max(
        ((19 - 10 * a + 0.6 * b + 1.4 * c + 4 * end) * h) / w,
        13 - 5.2 * a + 0.4 * b + 0.5 * c + 2 * end,
      );
      cam.left = (-size * w) / h / 2;
      cam.right = -cam.left;
      cam.top = size / 2;
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      cam.position.set(tx + 30 * sin(yaw) * cos(pitch), ty + 30 * sin(pitch), 30 * cos(yaw) * cos(pitch));
      cam.lookAt(tx, ty, 0);
      render.render(root, cam);
    },
    dispose() {
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      sun.shadow.dispose();
      render.dispose();
    },
  };
}
