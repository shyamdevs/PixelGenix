import * as T from "three";
export function mount(el, reduce) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.1, 70),
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  camera.position.set(0, 0, 10);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  el.appendChild(renderer.domElement);
  const ship = new T.Group();
  scene.add(ship);
  const material = (color, metalness = 0.22, roughness = 0.29) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const white = material(0xf6fbff),
    blue = material(0x1364ea),
    orange = material(0xff5a12),
    steel = material(0x97bad7, 0.62),
    glass = material(0x061c55, 0.35, 0.12);
  function mesh(geo, mat, x = 0, y = 0, z = 0, group = ship) {
    const o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    group.add(o);
    return o;
  }
  function turn(profile, mat) {
    return mesh(
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        64,
      ),
      mat,
    );
  }
  turn(
    [
      [0, -1.21],
      [0.53, -1.21],
      [0.65, -0.81],
      [0.72, -0.35],
      [0.74, 0.18],
      [0.7, 0.59],
      [0.61, 0.99],
      [0.52, 1.24],
    ],
    white,
  );
  turn(
    [
      [0.52, 1.24],
      [0.42, 1.45],
      [0.29, 1.67],
      [0.13, 1.89],
      [0.04, 1.96],
      [0, 1.98],
    ],
    orange,
  );
  for (const [y, r, h, mat] of [
    [-1.16, 0.59, 0.15, blue],
    [-1.32, 0.4, 0.17, steel],
    [-1.43, 0.46, 0.09, blue],
    [1.23, 0.53, 0.03, steel],
  ])
    mesh(new T.CylinderGeometry(r, r, h, 64), mat, 0, y);
  const fin = new T.Shape();
  fin.moveTo(0.57, -0.2);
  fin.bezierCurveTo(1.16, -0.38, 1.33, -0.84, 1.25, -1.57);
  fin.lineTo(0.45, -1.02);
  fin.closePath();
  for (let i = 0; i < 3; i++) {
    const part = mesh(
      new T.ExtrudeGeometry(fin, { depth: 0.09, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4 }),
      blue,
      0,
      0,
      -0.045,
    );
    part.rotation.y = (i * 2 * Math.PI) / 3 - 0.46;
  }
  mesh(new T.TorusGeometry(0.38, 0.068, 16, 64), blue, 0, 0.36, 0.665);
  mesh(new T.SphereGeometry(0.34, 48, 24), glass, 0, 0.36, 0.67).scale.z = 0.44;
  mesh(
    new T.SphereGeometry(0.066, 12, 12),
    new T.MeshBasicMaterial({ color: 0x92ecff }),
    -0.1,
    0.47,
    0.81,
  ).scale.set(1.4, 0.65, 0.4);
  const flame = mesh(new T.ConeGeometry(0.29, 0.95, 32), new T.MeshBasicMaterial({ color: 0xff8739 }), 0, -1.94);
  flame.rotation.z = Math.PI;
  const glow = new T.PointLight(0xff6620, 3, 2);
  glow.position.y = -1.75;
  ship.add(glow);
  const sky = new T.HemisphereLight(0xeefaff, 0x90aaff, 1.75);
  scene.add(sky);
  for (const [color, x, y, z, p] of [
    [0xffffff, 3, 5, 6, 3.6],
    [0x7edfff, -4, 2, -3, 5],
    [0xff9a75, 4, -2, -1, 3],
  ]) {
    const light = new T.DirectionalLight(color, p);
    light.position.set(x, y, z);
    scene.add(light);
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4;
    mesh(
      new T.SphereGeometry(i % 4 ? 0.035 : 0.09, 12, 10),
      i % 2 ? orange : steel,
      Math.cos(a) * (2 + (i % 3) * 0.36),
      Math.sin(a) * (1.9 + (i % 4) * 0.26),
      -2 + (i % 3),
      scene,
    );
  }
  let x = 0,
    y = 0,
    raf = 0,
    active = false,
    dirty = true;
  let bank = 0;
  function draw(time) {
    raf = 0;
    if (!active) return;
    const t = reduce.matches ? 0 : time * 0.001;
    const p = reduce.matches
      ? 1
      : Math.max(0, Math.min(1, (innerHeight - el.getBoundingClientRect().top) / (el.clientHeight * 0.82)));
    const age =
      reduce.matches || !el.dataset.start ? 1 : Math.min(1, Math.max(0, (time - Number(el.dataset.start)) / 1650));
    bank += ((reduce.matches ? 0 : Number(el.dataset.bank || 0)) - bank) * 0.14;
    const flight =
      age < 0.2
        ? (-0.3 * age) / 0.2
        : age < 0.55
          ? -0.3 + 7 * Math.pow((age - 0.2) / 0.35, 2)
          : -7 * Math.pow((1 - age) / 0.45, 3);
    ship.rotation.set(
      0.17 + y * 0.46,
      -0.15 + x * 0.95 + bank * 2.8 + 0.22 * Math.sin(t) + 5.6 * (1 - p),
      -0.53 - bank * 0.42 + 0.09 * Math.sin(0.9 * t),
    );
    ship.position.set(-1.7 * (1 - p), 0.15 + 0.12 * Math.sin(t * 1.75) - 2 * (1 - p), 0);
    ship.position.x += bank * 0.64 + flight * 0.55;
    ship.position.y += flight;
    flame.scale.y = 1 + (age < 0.6 ? 1.2 * Math.sin((age / 0.6) * Math.PI) : 0) + 0.11 * Math.sin(t * 17);
    flame.position.y = -1.46 - 0.475 * flame.scale.y;
    renderer.render(scene, camera);
    if (dirty) {
      el.classList.add("ma-webgl");
      dirty = false;
    }
    if (!reduce.matches) raf = requestAnimationFrame(draw);
  }
  function start() {
    if (active && !raf) raf = requestAnimationFrame(draw);
  }
  function resize() {
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
    camera.updateProjectionMatrix();
    start();
  }
  function move(e) {
    if (reduce.matches) return;
    const r = el.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width - 0.5;
    y = (e.clientY - r.top) / r.height - 0.5;
  }
  function reset() {
    x = y = 0;
  }
  const io = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    start();
  });
  io.observe(el);
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", reset);
  reduce.addEventListener("change", start);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", reset);
    reduce.removeEventListener("change", start);
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
    el.classList.remove("ma-webgl");
  };
}
