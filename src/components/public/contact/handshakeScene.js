import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* Contact hero scene (three.js, no model files).
   Two 3D hands (built from capsules + rounded boxes, with real finger joints) reach towards each other.
   The scene is rendered into a small offscreen target and a "glyph lens" shader turns every cell of it into a glowing
   letter: bright, lit parts of the hands become bright letters, shadows fade to dim ones, and the whole screen carries
   faint ambient letters that light up around the pointer. The lens is coarse at the start (sharpens as the hands arrive)
   and closes again while the hero scrolls away. */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- glyph atlas (36 letters/digits, 6 x 6) ---------- */
function buildAtlas() {
  const cw = 64, ch = 96, cols = 6, rows = 6;
  const c = document.createElement("canvas"); c.width = cw * cols; c.height = ch * rows;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `700 ${Math.round(ch * 0.74)}px "DM Mono", ui-monospace, Menlo, Consolas, monospace`;
  for (let i = 0; i < CHARS.length; i++) x.fillText(CHARS[i], (i % cols + 0.5) * cw, (Math.floor(i / cols) + 0.54) * ch);
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4; tex.needsUpdate = true;
  return tex;
}

/* ---------- hand material: unlit "luminance" shader (key + fill + fresnel rim). The red channel is read by the glyph lens ---------- */
const handVert = /* glsl */`
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const handFrag = /* glsl */`
  varying vec3 vN; varying vec3 vV;
  uniform float uTone; uniform float uGlow;
  void main() {
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    float key  = max(dot(n, normalize(vec3(-0.45, 0.85, 0.55))), 0.0);
    float fill = max(dot(n, normalize(vec3( 0.80,-0.25, 0.45))), 0.0) * 0.30;
    float fres = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 2.2);
    float l = 0.10 + key * 0.72 + fill + fres * (0.55 + uGlow * 0.9);
    l = clamp(l * uTone + uGlow * 0.12, 0.0, 1.0);
    gl_FragColor = vec4(vec3(l), 1.0);
  }`;
const handMat = (tone = 1) => new THREE.ShaderMaterial({ vertexShader: handVert, fragmentShader: handFrag, side: THREE.DoubleSide, uniforms: { uTone: { value: tone }, uGlow: { value: 0 } } });

/* ---------- hand + arm, built pointing along +X (wrist at the origin). Mirror it with scale.x = -1 for the other side ---------- */
const limb = (r, L, mat) => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, L - 2 * r), 6, 14), mat);
  m.rotation.z = -Math.PI / 2; m.position.x = L / 2; g.add(m);
  const knuckle = new THREE.Mesh(new THREE.SphereGeometry(r * 0.99, 14, 10), mat); g.add(knuckle); // fills the bend of the joint
  return g;
};
const ROLL = -1.12; // roll of the hand around its own axis: the back of the hand turns towards the camera
const FINGERS = [ // z = position across the palm (+ = index side), len = phalanges, curl = resting bend of each joint (radians)
  { name: "index",  z:  0.36, r: 0.088, len: [0.44, 0.27, 0.22], curl: [0.04, 0.10, 0.06], spread:  0.05 },
  { name: "middle", z:  0.12, r: 0.092, len: [0.48, 0.30, 0.23], curl: [0.34, 0.52, 0.30], spread:  0.01 },
  { name: "ring",   z: -0.12, r: 0.086, len: [0.44, 0.28, 0.22], curl: [0.52, 0.62, 0.36], spread: -0.03 },
  { name: "pinky",  z: -0.35, r: 0.075, len: [0.34, 0.21, 0.19], curl: [0.66, 0.66, 0.42], spread: -0.09 },
];

function buildHand(skin, sleeve, cuff) {
  const root = new THREE.Group();
  // forearm: sleeve, cuff, bare wrist
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.56, 9, 48, 1, true), sleeve); sl.rotation.z = Math.PI / 2; sl.position.x = -6.15; root.add(sl);
  const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.2, 48), cuff); cf.rotation.z = Math.PI / 2; cf.position.x = -1.6; root.add(cf);
  const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 1.7, 36), skin); fa.rotation.z = Math.PI / 2; fa.position.x = -0.8; root.add(fa);
  // palm
  const palm = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.30, 1.0, 5, 0.13), skin); palm.position.set(0.55, 0, 0.02); root.add(palm);
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), skin); heel.scale.set(0.9, 0.55, 1.05); heel.position.set(0.22, -0.02, 0.02); root.add(heel);
  // fingers
  const fingers = FINGERS.map(f => {
    const j0 = new THREE.Group(); j0.position.set(1.02, 0, f.z); j0.rotation.y = f.spread;
    const j1 = new THREE.Group(), j2 = new THREE.Group();
    j0.add(limb(f.r, f.len[0], skin)); j1.position.x = f.len[0]; j0.add(j1);
    j1.add(limb(f.r * 0.94, f.len[1], skin)); j2.position.x = f.len[1]; j1.add(j2);
    j2.add(limb(f.r * 0.86, f.len[2], skin));
    root.add(j0); return { ...f, joints: [j0, j1, j2] };
  });
  // thumb (metacarpal + 2 phalanges)
  const t0 = new THREE.Group(); t0.position.set(0.30, -0.02, 0.50); t0.rotation.y = -0.80; t0.rotation.x = 0.0;
  const t1 = new THREE.Group(), t2 = new THREE.Group();
  t0.add(limb(0.135, 0.46, skin)); t1.position.x = 0.46; t0.add(t1);
  t1.add(limb(0.105, 0.34, skin)); t2.position.x = 0.34; t1.add(t2);
  t2.add(limb(0.092, 0.28, skin));
  root.add(t0);
  return { root, fingers, thumb: [t0, t1, t2] };
}

/* ---------- glyph lens (full-screen pass) ---------- */
const lensVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const lensFrag = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tScene; uniform sampler2D tAtlas;
  uniform vec2 uGrid; uniform vec2 uPointer;
  uniform float uScale, uTime, uAspect, uFade, uCalm, uPulse, uRaw;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main() {
    if (uRaw > 0.5) { vec4 r = texture2D(tScene, vUv); gl_FragColor = vec4(vec3(r.r / max(r.a, 0.001)) * r.a, r.a); return; }
    vec2 grid = max(uGrid / uScale, vec2(3.0));
    vec2 g = vUv * grid; vec2 cell = floor(g); vec2 f = fract(g);
    vec2 suv = (cell + 0.5) / grid;
    vec4 s = texture2D(tScene, suv);
    float a = clamp(s.a, 0.0, 1.0);
    float lum = s.r / max(a, 0.001);
    float cover = smoothstep(0.22, 0.72, a);

    vec2 pd = (suv - uPointer) * vec2(uAspect, 1.0);
    float near = smoothstep(0.24, 0.0, length(pd)) * (1.0 - uCalm);

    float rnd = hash(cell);
    float rate = mix(0.45, 2.0, rnd) * (1.0 - uCalm * 0.95) + near * 14.0 + uPulse * 6.0 * step(0.6, rnd);
    float tick = floor(uTime * rate + rnd * 50.0);
    float gi = floor(hash(cell + tick * 0.137) * 36.0);
    vec2 gc = vec2(mod(gi, 6.0), floor(gi / 6.0));
    vec2 gp = (f - 0.08) / 0.84;
    float inside = step(0.0, gp.x) * step(gp.x, 1.0) * step(0.0, gp.y) * step(gp.y, 1.0);
    vec2 auv = (gc + vec2(clamp(gp.x, 0.0, 1.0), 1.0 - clamp(gp.y, 0.0, 1.0))) / 6.0;
    float mask = texture2D(tAtlas, auv).r * inside;

    // hands: lit areas = bright letters, shadow = dim letters
    float b = smoothstep(0.10, 0.72, lum + near * 0.25);
    float hand = clamp(mask * 1.35, 0.0, 1.0) * cover * (0.26 + 0.74 * b);
    vec3 lo = vec3(0.20, 0.22, 0.85), hi = vec3(0.64, 0.70, 1.0);
    vec3 col = mix(lo, hi, pow(b, 0.8));
    col = mix(col, vec3(1.0), smoothstep(0.78, 1.0, lum) * 0.5);

    // ambient letters over the whole screen, brighter near the pointer
    float amb = step(0.955, hash(cell * 1.71 + 9.3));
    float blink = 0.55 + 0.45 * sin(uTime * (0.5 + rnd * 2.5) + rnd * 40.0);
    float ambI = mask * amb * (0.15 + 0.5 * near) * blink * (1.0 - cover);
    float nearBg = mask * near * 0.30 * step(0.5, hash(cell + 7.7)) * (1.0 - cover);

    float I = clamp((hand + ambI + nearBg) * uFade, 0.0, 1.0);
    vec3 c = mix(lo * 1.4, col, cover);
    gl_FragColor = vec4(c * I, I);
  }`;

export function mountHandshake({ canvas, host, getProgress, getTheme, reduced = false, onReady }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" }); } catch { return null; }
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(0, 0, 11);

  // materials: skin = bright, sleeve = darker, cuff = bright ring
  const skinA = handMat(1.0), skinB = handMat(0.96), sleeveA = handMat(0.62), sleeveB = handMat(0.62), cuffA = handMat(1.05), cuffB = handMat(1.05);
  const mats = [skinA, skinB, sleeveA, sleeveB, cuffA, cuffB];

  const world = new THREE.Group(); scene.add(world);
  const A = buildHand(skinA, sleeveA, cuffA), B = buildHand(skinB, sleeveB, cuffB);
  const holderA = new THREE.Group(), holderB = new THREE.Group();
  holderA.add(A.root); holderB.add(B.root); holderB.scale.x = -1;
  world.add(holderA, holderB);

  // contact spark + expanding rings
  const sparkTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, depthTest: false })); world.add(spark);
  const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 72), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); world.add(m); return m; });

  // floating sparks (each one lights a single cell)
  const N = 110, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seeds = Array.from({ length: N }, (_, i) => ({ x: (Math.sin(i * 12.9898) * 43758.5453) % 1, y: (Math.sin(i * 78.233) * 12345.678) % 1, z: (Math.sin(i * 39.346) * 9876.54) % 1, sp: 0.15 + ((i * 37) % 10) / 40 }));
  seeds.forEach((s, i) => { const v = 0.35 + ((i * 53) % 10) / 15; col.set([v, v, v], i * 3); });
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.11, sizeAttenuation: true, vertexColors: true, depthWrite: false })); world.add(points);

  // lens pass
  const atlas = buildAtlas();
  const rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, samples: 4 });
  const lens = new THREE.ShaderMaterial({
    vertexShader: lensVert, fragmentShader: lensFrag, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { tScene: { value: rt.texture }, tAtlas: { value: atlas }, uGrid: { value: new THREE.Vector2(100, 60) }, uPointer: { value: new THREE.Vector2(-5, -5) }, uScale: { value: 6 }, uTime: { value: 0 }, uAspect: { value: 1.7 }, uFade: { value: 1 }, uCalm: { value: 0 }, uPulse: { value: 0 }, uRaw: { value: 0 } },
  });
  const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lens));

  let w = 1, h = 1, aspect = 1.7;
  const resize = () => {
    w = Math.max(1, host.clientWidth); h = Math.max(1, host.clientHeight); aspect = w / h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const cellW = clamp(w / 210, aspect < 1 ? 6.2 : 5.2, 10), cellH = cellW * 1.36;          // letter cell in CSS px
    const cols = Math.max(24, Math.round(w / cellW)), rows = Math.max(16, Math.round(h / cellH));
    lens.uniforms.uGrid.value.set(cols, rows); lens.uniforms.uAspect.value = aspect;
    rt.setSize(cols * 2, rows * 2);                                         // 2x supersampled source for the lens
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, ux: -5, uy: -5, tux: -5, tuy: -5 };
  const onMove = e => {
    const r = host.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    pointer.tux = (e.clientX - r.left) / r.width; pointer.tuy = 1 - (e.clientY - r.top) / r.height;
  };
  const onLeave = () => { pointer.tux = -5; pointer.tuy = -5; };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);

  let raf = 0, visible = true, last = performance.now(), t0 = last, sp = 0, readyFired = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }); io.observe(host);

  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = reduced ? 99 : (now - t0) / 1000;
    sp += (getProgress() - sp) * (1 - Math.exp(-dt * 7));
    const k = 1 - Math.exp(-dt * 4);
    pointer.x += (pointer.tx - pointer.x) * k; pointer.y += (pointer.ty - pointer.y) * k;
    pointer.ux += (pointer.tux - pointer.ux) * (1 - Math.exp(-dt * 12)); pointer.uy += (pointer.tuy - pointer.uy) * (1 - Math.exp(-dt * 12));

    // ----- hands: arrive from the sides, reach, then close the gap while scrolling -----
    const fit = clamp(aspect / 1.6, 0.46, 1);              // narrow screens: smaller hands
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * aspect; // half the visible width at the hands
    const S = Math.min(2.25, (halfW * 1.02) / (1.92 * Math.cos(0.4)));
    const arrive = easeOutCubic(clamp((t - 0.15) / 1.7));
    const approach = easeInOut(clamp(sp * 1.35));
    const gap = lerp(1.15, 0.05, approach) * S;            // distance between the two index tips
    const ang = 0.40;                                      // arms slope down towards the middle
    const L = 1.92 * S;                                    // wrist -> fingertip
    const outward = (1 - arrive) * 9 * S;
    const y0 = -1.25 * fit + (aspect < 0.9 ? -1.0 : 0) + Math.sin(now / 1000 * 1.1) * 0.05;
    const wx = gap / 2 + Math.cos(ang) * L + outward, wy = y0 + Math.sin(ang) * L + outward * 0.35;
    holderA.scale.setScalar(S); holderB.scale.set(-S, S, S);
    holderA.position.set(-wx, wy, 0); holderB.position.set(wx, wy, 0);
    holderA.rotation.z = -ang; holderB.rotation.z = ang;
    const roll = Math.sin(now / 1000 * 0.9) * 0.05;
    A.root.rotation.x = ROLL + roll; B.root.rotation.x = ROLL + roll;

    // fingers breathe; the index fingers stretch out when they are about to touch
    const breathe = reduced ? 0 : 1;
    const hands = [A, B];
    hands.forEach((H, hi) => {
      H.fingers.forEach((f, i) => {
        const wig = Math.sin(now / 1000 * 1.2 + i * 0.9 + hi * 1.7) * 0.07 * breathe;
        const ext = f.name === "index" ? approach * 0.8 : approach * 0.12;
        f.joints.forEach((j, n) => { j.rotation.z = -(f.curl[n] * (1 - ext) + wig * (n === 0 ? 0.6 : 1)); });
      });
      const tw = Math.sin(now / 1000 * 1.0 + hi) * 0.05 * breathe;
      H.thumb[0].rotation.y = -0.80 - tw; H.thumb[1].rotation.y = 0.30 + tw; H.thumb[2].rotation.y = 0.22;
    });

    // contact spark + rings (only while the hands almost touch)
    const touch = clamp((approach - 0.55) / 0.45);
    spark.position.set(0, y0 - 0.02, 0.2); spark.scale.setScalar((0.5 + touch * 1.9) * S * (1 + Math.sin(now / 1000 * 6) * 0.06)); spark.material.opacity = touch * 0.95;
    rings.forEach((m, i) => { const ph = ((now / 1000) * 0.55 + i * 0.5) % 1; m.position.set(0, y0 - 0.02, 0); m.scale.setScalar((0.15 + ph * 3.4) * S); m.material.opacity = touch * (1 - ph) * 0.9; m.lookAt(camera.position); });
    mats.forEach(m => { m.uniforms.uGlow.value = touch * 0.8; });

    // floating sparks drift upward around the hands
    for (let i = 0; i < N; i++) {
      const s = seeds[i], ph = ((now / 1000) * s.sp * 0.25 + Math.abs(s.y)) % 1;
      pos[i * 3] = s.x * halfW * 2.2 + Math.sin(now / 1000 * 0.4 + i) * 0.2;
      pos[i * 3 + 1] = -3.2 + ph * 6.4; pos[i * 3 + 2] = s.z * 3 - 1;
    }
    pGeo.attributes.position.needsUpdate = true; points.visible = arrive > 0.6;

    // world: parallax with the pointer + scroll orbit and push-in
    world.rotation.y = pointer.x * 0.22 - sp * 0.5; world.rotation.x = pointer.y * 0.08 + sp * 0.12;
    world.position.set(0, -sp * 0.5, sp * 2.6); world.position.z += Math.sin(now / 1000 * 0.7) * 0.05;

    // ----- lens: coarse at the start, sharp when the hands have arrived, coarse again while scrolling away -----
    const intro = reduced ? 0 : (1 - easeOutCubic(clamp(t / 2.3))) * 5.5;
    const out = sp > 0.45 ? Math.pow((sp - 0.45) / 0.55, 1.6) * 13 : 0;
    lens.uniforms.uScale.value = 1 + Math.max(intro, out);
    lens.uniforms.uTime.value = reduced ? 3 : t;
    lens.uniforms.uPointer.value.set(pointer.ux, pointer.uy);
    lens.uniforms.uCalm.value = reduced ? 1 : 0;
    lens.uniforms.uFade.value = clamp(t / 0.5) * (1 - clamp((sp - 0.9) / 0.1) * 0.6);
    lens.uniforms.uRaw.value = 0;
    lens.uniforms.uPulse.value = clamp(1 - Math.abs(t - 1.8) / 0.8) * (reduced ? 0 : 1);

    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(quadScene, quadCam);
    if (!readyFired) { readyFired = true; onReady?.(); }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave);
    scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { x.map?.dispose?.(); x.dispose(); }); });
    quadScene.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    atlas.dispose(); sparkTex.dispose(); rt.dispose(); renderer.dispose();
  };
}