import * as T from "three";
const { sin, cos, PI } = Math;
const ease = (a, b, p) => {
  const u = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const rand = (n) => Math.abs(sin(n * 97.43) * 731.77) % 1;
function backdrop() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d"),
    sky = g.createLinearGradient(0, 0, 0, 1024);
  ["#100e48", "#442488", "#d35499", "#ff9978", "#341a67"].forEach((v, i) =>
    sky.addColorStop([0, 0.28, 0.47, 0.59, 1][i], v),
  );
  g.fillStyle = sky;
  g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = "#ffeffe99";
    g.fillRect(rand(i) * 2048, rand(i + 450) * 450, 2, 2);
  }
  g.translate(1024, 447);
  const glow = g.createRadialGradient(0, 0, 100, 0, 0, 370);
  glow.addColorStop(0, "#ff8044ad");
  glow.addColorStop(1, "#ff676700");
  g.fillStyle = glow;
  g.fillRect(-380, -380, 760, 760);
  g.save();
  g.beginPath();
  g.arc(0, 0, 151, 0, 2 * PI);
  g.clip();
  const sun = g.createLinearGradient(0, -151, 0, 151);
  sun.addColorStop(0, "#fffcc0");
  sun.addColorStop(0.48, "#ffc447");
  sun.addColorStop(1, "#ff425c");
  g.fillStyle = sun;
  g.fillRect(-160, -160, 320, 138);
  for (let i = 0; i < 10; i++) g.fillRect(-160, -20 + 19 * i, 320, 17 - i * 1.5);
  g.restore();
  for (let j = 0; j < 3; j++) {
    g.fillStyle = ["#a04d96", "#673983", "#38266b"][j];
    g.beginPath();
    g.moveTo(-1100, 700);
    for (let i = -24; i <= 24; i++)
      g.lineTo(
        i * 48,
        104 + j * 54 - rand(i + 100 * j) * Math.min(245, Math.abs(i) * 22) - 44 * Math.sin(i * 0.87 + j),
      );
    g.lineTo(1200, 700);
    g.fill();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(53, 1, 0.05, 170),
    sky = backdrop();
  scene.background = sky;
  scene.fog = new T.FogExp2(0xd26baf, 0.016);
  const group = (p) => {
    const g = new T.Group();
    (p || scene).add(g);
    return g;
  };
  const cube = new T.BoxGeometry(),
    mat = (color, lit = false) =>
      lit
        ? new T.MeshPhongMaterial({ color, flatShading: true, shininess: 44 })
        : new T.MeshBasicMaterial({ color });
  const mesh = (p, geo, m, x, y, z, w = 1, h = 1, d = 1) => {
    const o = new T.Mesh(geo, m);
    p.add(o);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    return o;
  };
  const box = (p, m, ...args) => mesh(p, cube, m, ...args);
  scene.add(new T.HemisphereLight(0xfff1ff, 0x9f72fa, 1.9));
  const light = new T.DirectionalLight(0xfff1cd, 2.15);
  light.position.set(6, 9, -4);
  scene.add(light);
  const car = group(),
    body = mat(0x16d9ff, true),
    glass = mat(0x151439, true),
    rubber = mat(0x0b0921),
    white = mat(0xfffbdb),
    hot = mat(0xff3e3b),
    orange = mat(0xff740e),
    cyan = mat(0x62ffff),
    metal = mat(0x5a5d93, true);
  box(car, rubber, 0, 0.35, 0, 2.25, 0.34, 4.35);
  box(car, body, 0, 0.65, 0, 2.34, 0.55, 4.2);
  box(car, glass, 0, 0.74, 2.11, 2.24, 0.31, 0.07);
  box(car, body, 0, 0.7, -2.12, 2.24, 0.35, 0.25);
  box(car, glass, 0, 1.09, 0.16, 1.96, 0.54, 1.46);
  box(car, body, 0, 1.38, 0.14, 2.02, 0.1, 1.44);
  box(car, glass, 0, 1.12, -0.94, 1.96, 0.13, 1.03).rotation.x = -0.52;
  box(car, glass, 0, 1.12, 1.22, 1.96, 0.14, 0.97).rotation.x = 0.52;
  for (let j = 0; j < 5; j++) box(car, rubber, 0, 1.39 - j * 0.087, 0.94 + j * 0.16, 2, 0.055, 0.08);
  box(car, rubber, 0, 1.26, 1.98, 2.53, 0.11, 0.42);
  box(car, hot, 0, 1.26, 2.2, 2.5, 0.05, 0.02);
  const wheels = [];
  for (const side of [-1, 1]) {
    box(car, body, side * 1.155, 0.47, 0, 0.15, 0.29, 4.04);
    box(car, orange, side * 1.236, 0.46, 0, 0.02, 0.12, 2.1);
    box(car, body, side * 0.96, 1.1, 1.97, 0.1, 0.32, 0.15);
    box(car, body, side * 1.03, 1.12, 1.2, 0.15, 0.18, 1.1).rotation.x = 0.52;
    box(car, body, side * 1.25, 1, -0.59, 0.26, 0.14, 0.29);
    box(car, white, side * 0.73, 0.71, -2.253, 0.71, 0.17, 0.04);
    box(car, orange, side * 0.2, 0.936, -1.77, 0.28, 0.026, 0.7);
    box(car, orange, side * 0.2, 1.438, 0.14, 0.28, 0.023, 1.44);
    box(car, hot, side * 0.74, 0.765, 2.16, 0.75, 0.18, 0.04);
    box(car, white, side * 0.74, 0.79, 2.19, 0.68, 0.038, 0.04);
    box(car, cyan, side * 0.65, 0.23, 2.18, 0.5, 0.085, 0.14);
    for (const z of [-1.38, 1.38]) {
      const rim = group(car);
      rim.position.set(side * 1.17, 0.43, z);
      wheels.push(rim);
      for (const [r, x, m] of [
        [0.44, 0, rubber],
        [0.3, 0.154, metal],
        [0.22, 0.16, glass],
        [0.09, 0.17, orange],
      ])
        mesh(rim, new T.CylinderGeometry(r, r, x ? 0.03 : 0.29, 16), m, x * side, 0, 0).rotation.z = PI / 2;
      for (let j = 0; j < 3; j++)
        box(rim, white, 0.178 * side, 0, 0, 0.02, 0.51, 0.042).rotation.x = (j * PI) / 3;
    }
  }
  box(car, white, 0, 0.72, 2.17, 0.41, 0.16, 0.02);
  box(car, glass, 0, 0.72, 2.19, 0.32, 0.05, 0.02);
  mesh(
    car,
    new T.CircleGeometry(1, 36),
    new T.MeshBasicMaterial({ color: 0x100829, transparent: true, opacity: 0.8 }),
    0,
    0.033,
    0,
    1.73,
    2.65,
    1,
  ).rotation.x = -PI / 2;
  const road = new T.InstancedMesh(cube, mat(0xffffff), 950),
    tmp = new T.Object3D(),
    col = new T.Color();
  road.frustumCulled = false;
  scene.add(road);
  let k = 0;
  function piece(x, y, z, w, h, d, c, ry = 0, rz = 0) {
    tmp.position.set(x, y, z);
    tmp.rotation.set(0, ry, rz, "YXZ");
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    road.setMatrixAt(k, tmp.matrix);
    road.setColorAt(k++, col.set(c));
  }
  const gemMat = mat(0xffda42, true),
    gems = Array.from({ length: 12 }, () => {
      const g = group();
      mesh(g, new T.OctahedronGeometry(0.63), gemMat, 0, 0, 0, 1, 1.42, 1);
      mesh(g, new T.TorusGeometry(0.88, 0.045, 5, 24), white, 0, 0, 0);
      return g;
    });
  const bits = Array.from({ length: 18 }, (_, i) =>
    box(scene, i % 2 ? white : orange, 0, 0, 0, 0.13, 0.13, 0.13),
  );
  const bend = (d) => 5.4 * sin(d * 0.043) + 2.1 * sin(d * 0.076);
  let width, height;
  return {
    paint(w, h, p, t, d, lane, steer, paint, burst, play) {
      if (width !== w || height !== h) {
        width = w;
        height = h;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55, Math.sqrt(1550000 / w / h)));
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        sky.repeat.set(Math.min(1, w / h / 2), Math.min(1, (2 * h) / w));
        sky.offset.set((1 - sky.repeat.x) / 2, (1 - sky.repeat.y) / 2);
      }
      const mobile = Math.max(0, 1.22 - w / h),
        turn = ease(0, 0.68, p),
        ride = ease(0.57, 0.97, p);
      const path = (z) => bend(d - z) - bend(d) + z * (bend(d + 0.5) - bend(d - 0.5));
      k = 0;
      const base = Math.floor(d / 3);
      for (let j = -9; j < 36; j++) {
        const n = base + j,
          z = d - n * 3,
          x = path(z),
          rot = Math.atan((path(z + 1.5) - path(z - 1.5)) / 3),
          len = 3.04 / cos(rot);
        const drop = 1 - ease(0.01, 0.22, p + 0.46 - Math.abs(j) * 0.034);
        const y = -drop * (6 + rand(n) * 14);
        piece(x, y - 0.28, z, 11, 0.56, len, n % 2 ? 0x231d46 : 0x28224c, rot);
        for (const s of [-1, 1]) {
          piece(x + s * 5.29, y + 0.04, z, 0.39, 0.15, len, n % 2 ? 0xff4f6e : 0xfff1bd, rot);
          piece(x + s * 5.6, y + 0.27, z, 0.1, 0.12, len, 0x44eeff, rot);
          if (n % 2 === 0) piece(x + s * 1.63, y + 0.02, z, 0.1, 0.025, 1.8, 0xa4ace9, rot);
          const city = y - 22 * (1 - ease(0.02, 0.42, p)),
            a = rand(n * 3 + s),
            b = rand(n + 47 * s),
            xx = x + s * (9 + a * 16),
            ht = 3 + b * 18;
          piece(xx, city + ht / 2 - 7, z, 4, ht + 7, 3.1, s === 1 ? 0x291957 : 0x331e64);
          for (let l = 0; l < 3; l++)
            piece(xx - s * 2.02, city + ht - 5 - l * 0.88, z, 0.06, 0.18, 2.4, b > 0.6 ? 0xff668c : 0x6e52e3);
          if (n % 4 === 0 && (n !== 0 || s !== 1)) {
            const px = x + s * 6.75;
            piece(px, y + 2.7, z, 0.22, 5.6, 0.22, 0x171344, 0, -s * 0.12);
            for (let l = -2; l <= 2; l++)
              piece(
                px + s * 0.32 + l * 0.62,
                y + 5.55 - Math.abs(l) * 0.14,
                z + l * 0.28,
                2.4,
                0.31,
                0.52,
                l % 2 ? 0x1a1551 : 0x51369e,
                l * 0.4,
                -l * 0.52,
              );
          }
          if (n % 10 === 4) {
            piece(x + s * 6, y + 3.8, z, 0.48, 8, 0.7, 0x150e33);
            piece(x + s * 5.75, y + 3.8, z, 0.08, 8, 0.78, 0x59ffff);
            piece(x + s * 3, y + 7.56, z, 6.3, 0.54, 0.63, 0x12143b);
            piece(x + s * 3, y + 7.27, z, 6.3, 0.09, 0.64, 0xff6285);
          }
        }
      }
      road.count = k;
      road.instanceMatrix.needsUpdate = true;
      road.instanceColor.needsUpdate = true;
      const cx = lane * 3.24;
      car.position.set(cx, 0.02 + sin(t * 4) * 0.017, 0);
      car.rotation.set(0, -steer * 0.13, -steer * 0.055);
      body.color.set(paint);
      wheels.forEach((r) => (r.rotation.x = -d / 0.44));
      gems.forEach((g, i) => {
        const z = d - (i * 24 + 24);
        g.visible = z < 0.2 && z > -96 && p > 0.37;
        g.position.set(
          path(z) + [0, -1, 1, 0, 1, 1, -1, 0, -1, 1, 0, 1][i] * 3.24,
          1.32 + 0.17 * sin(t * 4 + i),
          z,
        );
        g.rotation.y = t * 2 + i;
      });
      bits.forEach((m, i) => {
        m.visible = burst < 0.65;
        m.position.set(cx + sin(i * 12) * burst * 6, 1 + burst * (2 + rand(i) * 5), burst * 4 * cos(i));
        m.rotation.z = t * 7;
      });
      const angle = (2.32 + 0.12 * sin(t * 0.61)) * (1 - turn),
        r = 6.7 + mobile * 6.4 + sin(turn * PI) * 5.3 + ride * 1.9;
      cam.position.set(
        cx * 0.74 + sin(angle) * r,
        2.1 + sin(turn * PI) * 6.5 + ride * 1.75 + mobile * 0.8,
        cos(angle) * r,
      );
      cam.lookAt(cx * 0.82, 1.24 + mobile * 0.5, -ride * 5);
      cam.rotateZ(-sin(turn * PI * 2) * 0.09 - steer * 0.04);
      cam.fov = 51 + ride * 8 + mobile * 10;
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    },
    dispose() {
      const seen = new Set();
      scene.traverse((o) => {
        for (const v of [o.geometry, o.material])
          if (v && !seen.has(v)) {
            v.dispose();
            seen.add(v);
          }
      });
      sky.dispose();
      road.dispose();
      renderer.dispose();
    },
  };
}
