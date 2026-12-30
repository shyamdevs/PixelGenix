import * as T from "./three-core";
const { RoundedBoxGeometry } = T;
export function mount(canvas, screen) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 15;
  const white = 0xf5faff,
    blue = 0x075cf2,
    ink = 0x071330,
    orange = 0xff5807;
  function group(parent, x = 0, y = 0, z = 0) {
    const o = new T.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const body = group(scene);
  function mesh(parent, geo, paint, x, y, z) {
    const mat = paint.isMaterial
      ? paint
      : new T.MeshPhongMaterial({
          color: paint,
          shininess: 48,
          specular: 0x454964,
        });
    const m = new T.Mesh(geo, mat);
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function box(parent, w, h, d, r, c, x = 0, y = 0, z = 0) {
    return mesh(parent, new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z);
  }
  function disk(parent, r, d, c, x, y, z) {
    const m = mesh(
      parent,
      new T.CylinderGeometry(r, r * 1.04, d, 48),
      c,
      x,
      y,
      z,
    );
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function ring(parent, r, d, c, x, y, z) {
    return mesh(parent, new T.TorusGeometry(r, d, 12, 48), c, x, y, z);
  }
  function panel(parent, texture, w, h, x, y, z) {
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = T.NearestFilter;
    return mesh(
      parent,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: texture, transparent: true }),
      x,
      y,
      z,
    );
  }
  function text(parent, word, x, y, z, w) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.font = "bold 96px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(word, 256, 98, 492);
    panel(parent, new T.CanvasTexture(c), w, w / 4, x, y, z);
  }
  box(body, 6.52, 4.38, 0.76, 0.28, 0x1242a0);
  box(body, 6.46, 4.32, 0.61, 0.23, ink, 0, 0, 0.17);
  box(body, 6.12, 3.78, 0.1, 0.05, 0x01081c, 0, 0.09, 0.46);
  const display = new T.CanvasTexture(screen);
  display.generateMipmaps = false;
  display.minFilter = T.LinearFilter;
  panel(body, display, 5.92, 3.49, 0, 0.09, 0.52);
  text(body, "PIXELGENIX", 0, -1.9, 0.51, 1.1);
  for (let k = 0; k < 6; k++)
    box(body, 0.18, 0.04, 0.26, 0.018, ink, -1.8 + k * 0.26, 2.19, -0.02);
  const controls = [-1, 1].map((side) => {
    const p = group(body, side * 4.14);
    box(p, 1.85, 4.38, 1, 0.48, 0x0a3ebb);
    box(p, 1.84, 4.33, 0.91, 0.45, blue, 0, 0.02, 0.16);
    box(p, 0.97, 0.3, 0.49, 0.14, ink, side * 0.02, 2.12, -0.08);
    const y = -side * 0.94;
    disk(p, 0.626, 0.08, 0x003794, 0, y, 0.607);
    ring(p, 0.531, 0.056, 0x81c7ff, 0, y, 0.663);
    disk(p, 0.466, 0.22, ink, 0, y, 0.73);
    ring(p, 0.4, 0.075, 0x283756, 0, y, 0.88);
    disk(p, 0.36, 0.04, 0x162449, 0, y, 0.89);
    for (let i = 0; i < 5; i++)
      disk(p, 0.038, 0.02, ink, (i - 2) * 0.139, -1.68, 0.621);
    return p;
  });
  const [l, r] = controls;
  disk(l, 0.685, 0.03, 0x0847bc, 0, -0.71, 0.62);
  for (let j = 0; j < 2; j++)
    box(l, 1.15, 0.416, 0.24, 0.09, white, 0, -0.71, 0.74).rotation.z =
      (j * Math.PI) / 2;
  const buttons = ["A", "X", "Y", "B"].map((label, i) => {
    const x = Math.cos(i * 1.571) * 0.46,
      y = 0.82 + Math.sin(i * 1.571) * 0.47;
    const b = group(r, x, y, 0.62);
    disk(b, 0.321, 0.05, 0x073b98, 0, 0, 0);
    disk(b, 0.26, 0.17, i % 3 ? ink : orange, 0, 0, 0.105);
    ring(b, 0.229, 0.026, i % 3 ? 0x35486b : 0xff9635, 0, 0, 0.18);
    text(b, label, 0, 0, 0.2, 1.02);
    return b;
  });
  function pixel(rows, c) {
    const o = group(scene);
    rows.forEach((row, j) => {
      for (const hit of row.matchAll(/1+/g))
        box(
          o,
          hit[0].length * 0.203,
          0.209,
          0.31,
          0.019,
          c,
          (hit.index + hit[0].length / 2 - row.length / 2) * 0.2,
          (rows.length / 2 - j - 0.5) * 0.2,
        );
    });
    return o;
  }
  const heart = pixel(
    [
      "01100110",
      "11111111",
      "11111111",
      "11111111",
      "01111110",
      "00111100",
      "00011000",
    ],
    orange,
  );
  const star = pixel(
    ["0001000", "0011100", "1111111", "0111110", "0111110", "1100011"],
    0xffb200,
  );
  const plus = pixel(["00100", "00100", "11111", "00100", "00100"], blue);
  const sun = new T.DirectionalLight(0xfff8eb, 2.1);
  sun.position.set(-4, 7, 5);
  const rim = new T.DirectionalLight(0xb9dfff, 3);
  rim.position.set(5, 4, -3);
  scene.add(sun, rim, new T.HemisphereLight(0xffffff, 0x91b9ff, 1.55));
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(
      Math.min(w * 1.65, 1360),
      (Math.min(w * 1.65, 1360) * h) / w,
      false,
    );
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  return {
    resize,
    draw(t, x, y, scroll, intro, jump, refresh) {
      const float = Math.sin(t * 1.7);
      body.rotation.set(
        -0.24 + y * 0.26 + scroll * 0.62 + 0.045 * float,
        -0.27 + x * 0.34 + intro * 2.4 + scroll * 0.65,
        0.235 + float * 0.035 + intro * 0.42 - scroll * 0.44,
      );
      body.position.y = 0.125 * float + intro * 3 + scroll * 0.55;
      body.scale.setScalar(1 - intro * 0.64 - scroll * 0.23);
      controls.forEach((p, i) => {
        p.position.x = (i ? 1 : -1) * (4.14 + 1.9 * scroll + intro * 3);
        p.rotation.z = (i ? 1 : -1) * (scroll * 0.38 + intro);
      });
      buttons[0].position.z = 0.62 - 0.135 * jump;
      [heart, star, plus].forEach((m, i) => {
        const a = t * 1.8 + i * 2;
        m.position.set(
          [-3.1, 4.46, 2.32][i] + 0.19 * Math.cos(a) - x * 0.54,
          [2.69, -1.86, -3.12][i] +
            Math.sin(a) * 0.18 -
            y * 0.39 +
            scroll * (i % 2 ? 4 : -4),
          [1.1, 1.6, 0.7][i],
        );
        m.rotation.set(
          -0.24 + 0.3 * Math.cos(a),
          0.53 * Math.sin(a) + intro * 5 + scroll * 5,
          [-0.29, 0.24, -0.33][i] + 0.1 * Math.cos(a),
        );
        m.scale.setScalar(
          (1 - intro) * [0.83, 0.89, 0.77][i] * (1 + 0.12 * jump),
        );
      });
      if (refresh) display.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
