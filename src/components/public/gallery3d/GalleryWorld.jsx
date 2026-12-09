"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PANEL_VERT, PANEL_FRAG, PLANE_VERT, SKY_VERT, SKY_FRAG, HALO_FRAG, WALL_VERT, WALL_FRAG, FLOOR_FRAG, MOUND_VERT, MOUND_FRAG } from "./shaders";
import { createTextureLoader } from "./textureLoader";
import { buildWall } from "./layouts";
import { T, clamp, sat, lerp, smooth, easeInOut, roomUnitsFor, MAX_ORBIT_RATE } from "./timeline";
import { useGalleryInput } from "./useGalleryInput";
import Character from "./Character";

const hash = i => { const x = Math.sin((i + 1) * 78.233) * 12543.5453; return x - Math.floor(x); };
const RAD = Math.PI / 180;

/**
 * The whole "All" gallery as one React Three Fiber scene: a tall cylinder of panels seen first from above (a ring), then from
 * inside (the room) with the PixelGenix character standing on a rock mound in the middle.
 * Everything is driven by `getUnits()` (scroll position of the pinned section, in screens - fed by Lenis' smooth scroll).
 */
export default function GalleryWorld({ items, quality, getUnits, dim, onFrame, onOpen, onProgress }) {
  const { gl, camera, size } = useThree();
  const n = items.length;
  const wall = useMemo(() => buildWall(n), [n]);
  const { R, tiers, h: panelH, w: panelW, wallTop, wallBottom, floorY, moundTop, eye, personH } = wall;
  const roomUnits = roomUnitsFor(n);

  // Materials are built explicitly (not via JSX props) so the uniform objects the frame loop mutates are exactly the ones the GPU reads.
  const U = useMemo(() => {
    const time = { value: 0 }, light = { value: 0 };
    const wallU = { uAmt: { value: 0 }, uBaseY: { value: wallBottom - 1.5 }, uTopY: { value: wallTop + 2 }, uLook: { value: new THREE.Vector2(0, -1) } };
    const haloU = { uAmt: { value: 0 }, uR: { value: R } };
    const mk = (vertexShader, fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...extra });
    return {
      time, light, K: { value: 1 / R }, W: { value: panelW }, wall: wallU, halo: haloU,
      mats: {
        sky: mk(SKY_VERT, SKY_FRAG, { uLight: light }, { side: THREE.BackSide, depthWrite: false, depthTest: false }),
        floor: mk(PLANE_VERT, FLOOR_FRAG, { uLight: light }),
        wall: mk(WALL_VERT, WALL_FRAG, wallU, { side: THREE.BackSide, transparent: true, depthWrite: false }),
        halo: mk(PLANE_VERT, HALO_FRAG, haloU, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
        mound: mk(MOUND_VERT, MOUND_FRAG, { uLight: light, uSeedM: { value: 3.7 } }),
      },
    };
  }, [R, panelW, wallBottom, wallTop]);
  useEffect(() => () => Object.values(U.mats).forEach(m => m.dispose()), [U]);

  /* ---------- panels ---------- */
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 24, 1), []);
  const blank = useMemo(() => { const t = new THREE.DataTexture(new Uint8Array([10, 12, 28, 255]), 1, 1); t.needsUpdate = true; return t; }, []);
  const cards = useMemo(() => wall.cards.map((s, k) => {
    const own = { uMap: { value: blank }, uLoaded: { value: 0 }, uImgAspect: { value: 1.6 }, uFrameAspect: { value: panelW / panelH }, uBright: { value: 1 }, uHover: { value: 0 }, uSeed: { value: k * 1.7 } };
    const mat = new THREE.ShaderMaterial({ vertexShader: PANEL_VERT, fragmentShader: PANEL_FRAG, uniforms: { ...own, uTime: U.time, uK: U.K, uW: U.W }, transparent: true, depthWrite: true });
    return { ...s, own, mat, hover: 0, loaded: 0, ready: false };
  }), [wall, U, blank, panelW, panelH]);
  const meshes = useRef([]);
  const groupRef = useRef(null), skyRef = useRef(null), haloRef = useRef(null), dustRef = useRef(null), figureRef = useRef(null);

  useEffect(() => () => { geo.dispose(); blank.dispose(); cards.forEach(c => c.mat.dispose()); }, [geo, blank, cards]);

  // stream the gallery images into textures (small canvases, a few at a time)
  useEffect(() => {
    const textures = createTextureLoader({ renderer: gl, concurrency: quality.concurrency });
    const itemTex = new Array(n).fill(null), slotsOf = items.map(() => []);
    cards.forEach(c => slotsOf[c.item].push(c));
    let loaded = 0, finished = 0, dead = false;
    items.forEach((item, i) => {
      const url = item.image?.url;
      if (!url) { finished += 1; return; }
      textures.load(url, quality.texDim).then(({ texture, aspect }) => {
        if (dead) { texture.dispose(); return; }
        itemTex[i] = texture; loaded += 1;
        slotsOf[i].forEach(c => { c.own.uMap.value = texture; c.own.uImgAspect.value = clamp(aspect, 0.3, 4); c.ready = true; });
      }).catch(() => {}).finally(() => { finished += 1; if (!dead) onProgress?.({ loaded, done: finished, total: n }); });
    });
    return () => { dead = true; textures.dispose(); itemTex.forEach(t => t?.dispose()); };
  }, [gl, items, cards, n, quality, onProgress]);

  /* ---------- dust ---------- */
  const dust = useMemo(() => {
    const pos = new Float32Array(quality.dust * 3);
    for (let i = 0; i < quality.dust; i += 1) {
      const r = Math.sqrt(hash(i)) * R * 0.92, th = hash(i + 7) * Math.PI * 2;
      pos.set([r * Math.cos(th), 0.5 + hash(i + 13) * (wallTop - 0.5), r * Math.sin(th)], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), grad = x.createRadialGradient(32, 32, 0, 32, 32, 32); grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = grad; x.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(c);
    const m = new THREE.PointsMaterial({ map, size: 0.16, color: 0x9db8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    return { g, m, map };
  }, [quality.dust, R, wallTop]);
  useEffect(() => () => { dust.g.dispose(); dust.m.dispose(); dust.map.dispose(); }, [dust]);

  /* ---------- camera + interaction ---------- */
  const camR = personH * 2.25;                          // how far in front of the character the camera stands
  const D = (tiers * wall.gapY) / 0.57;                 // camera height above the top of the wall at the start
  const yTop = wallTop + D;
  const aspect = size.width / Math.max(1, size.height);
  // ring fills ~90% of the stage (width-limited on portrait); in the room, portrait screens get a taller field of view so several panels stay visible
  const fovA = clamp((2 * Math.atan(R / (D * 0.9 * Math.min(1, aspect))) * 180) / Math.PI, 40, 112);
  const fovRoom = aspect < 1.16 ? clamp((2 * Math.atan(Math.tan(37.5 * RAD) / aspect)) / RAD, 66, 92) : 66;

  const input = useGalleryInput({ element: gl.domElement, camera, meshesRef: meshes, onOpen: slot => { const c = cards[slot]; if (c) onOpen?.(c.item); } });
  const S = useRef({ sp: null, az: null, time: 0, rot: 0, dim: 1, pmx: 0, pmy: 0, fov: -1, cursor: "", slow: 0, fast: 0, spin: 0, vel: 0 });
  const dimTarget = useRef(0); dimTarget.current = dim ? 1 : 0;
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  useEffect(() => { camera.rotation.order = "YXZ"; camera.near = 0.1; camera.far = 600; S.current.fov = -1; }, [camera, fovA, fovRoom]);

  useFrame((_, rawDt) => {
    const s = S.current, { pointer, drag } = input.current;
    const dt = Math.min(0.05, rawDt);
    const target = getUnits();
    if (s.sp === null) s.sp = target;
    // soft glide on top of Lenis: the dive / orbit never jumps, however hard the wheel or trackpad is flicked
    s.sp += (target - s.sp) * (1 - Math.exp(-dt * 4.5)); if (Math.abs(target - s.sp) < 1e-4) s.sp = target;
    const u = s.sp; s.time += dt; U.time.value = s.time;
    s.dim += (dimTarget.current - s.dim) * (1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 4);
    s.pmx += (pointer.x * (pointer.inside ? 1 : 0) - s.pmx) * k; s.pmy += (pointer.y * (pointer.inside ? 1 : 0) - s.pmy) * k;
    // pitch (look up / down) eases back, but the spin from dragging is permanent: it keeps turning with inertia and loops forever
    if (!drag.down) drag.pitch *= Math.exp(-dt * 0.9);
    {
      const pend = drag.pending; drag.pending = 0;
      if (drag.down) { s.spin += pend; s.vel += ((pend / Math.max(dt, 1e-3)) - s.vel) * 0.35; }
      else { s.spin += s.vel * dt; s.vel *= Math.exp(-dt * 2.0); if (Math.abs(s.vel) < 0.002) s.vel = 0; }
      s.vel = clamp(s.vel, -7, 7);
    }

    const d = easeInOut(sat((u - T.DIVE0) / (T.DIVE1 - T.DIVE0)));
    const roomS = sat((u - T.DIVE1) / roomUnits);
    s.rot += dt * 0.05 * (1 - smooth(d * 5));
    const wallRot = s.rot + 1.4 * d + s.spin;
    drag.ring = d < 0.5;

    // camera: straight down the axis -> sinks down the cylinder -> tilts up and orbits the character
    const fov = lerp(fovA, fovRoom, d);
    if (Math.abs(fov - s.fov) > 1e-3) { s.fov = fov; camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix(); }
    // the orbit follows the scroll with a speed limit, so a flick turns the camera at a calm, steady pace and then eases to a stop
    const azTarget = 0.15 + roomS * Math.PI * 2;
    if (s.az === null) s.az = azTarget;
    const maxStep = MAX_ORBIT_RATE * dt;
    s.az += clamp((azTarget - s.az) * (1 - Math.exp(-dt * 5)), -maxStep, maxStep);
    const az = s.az + s.pmx * 0.07 * d;
    const tilt = easeInOut(sat((d - 0.3) / 0.7)), orbit = easeInOut(sat((d - 0.45) / 0.55));
    const pitch = lerp(-Math.PI / 2, 0.11 + s.pmy * 0.06 + drag.pitch, tilt);
    camera.position.set(-Math.sin(az) * camR * orbit, lerp(yTop, eye, easeInOut(d)), Math.cos(az) * camR * orbit);
    camera.rotation.set(pitch, -az, 0);
    skyRef.current?.position.copy(camera.position);

    // environment light-up
    const light = smooth((d - 0.2) / 0.55);
    U.light.value = light;
    U.wall.uAmt.value = smooth((d - 0.25) / 0.6);
    U.wall.uLook.value.set(Math.sin(az), -Math.cos(az));
    U.halo.uAmt.value = smooth(s.time / 3.2) * (1 - smooth(d * 2.2));
    if (haloRef.current) haloRef.current.visible = U.halo.uAmt.value > 0.01;
    dust.m.opacity = 0.45 * smooth((d - 0.5) / 0.5);
    if (dustRef.current) dustRef.current.rotation.y = s.time * 0.01;

    // the character always turns to face the camera and breathes a little
    const fig = figureRef.current;
    if (fig) {
      fig.visible = light > 0.02;
      fig.rotation.y = Math.atan2(camera.position.x, camera.position.z);
      const b = Math.sin(s.time * 1.6);
      fig.scale.set(1 - b * 0.004, 1 + b * 0.007, 1 - b * 0.004);
      fig.rotation.z = Math.sin(s.time * 0.8) * 0.012;
    }

    // hover (ray cast)
    let hit = -1;
    if (pointer.inside && s.dim < 0.2 && !drag.down) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes.current.filter(Boolean), false);
      hit = hits.length ? hits[0].object.userData.slot : -1;
    }
    const cursor = drag.down ? "grabbing" : hit >= 0 ? "pointer" : "grab";
    if (cursor !== s.cursor) { s.cursor = cursor; gl.domElement.style.cursor = cursor; }
    // if the machine cannot keep up, quietly lower the render resolution (never below 1x) so scrolling stays smooth
    if (dt > 0.034) { s.slow += 1; s.fast = 0; } else { s.fast += 1; if (s.fast > 30) s.slow = 0; }
    if (s.slow > 24 && gl.getPixelRatio() > 1) { gl.setPixelRatio(Math.max(1, gl.getPixelRatio() - 0.25)); s.slow = 0; }

    // panels
    const introBright = lerp(0.96, 1, d);
    for (let i = 0; i < cards.length; i += 1) {
      const c = cards[i], mesh = meshes.current[i];
      if (!mesh) continue;
      c.hover += ((hit === i ? 1 : 0) - c.hover) * (1 - Math.exp(-dt * 9));
      const th = c.az + wallRot, r = R - c.hover * 0.9;
      mesh.position.set(r * Math.sin(th), c.y, -r * Math.cos(th));
      mesh.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, -th);
      const o = c.own;
      if (c.ready && c.loaded < 1) { c.loaded = Math.min(1, c.loaded + dt * 1.6); o.uLoaded.value = c.loaded; }
      o.uHover.value = c.hover;
      o.uBright.value = introBright * lerp(1, 0.16, s.dim * (1 - c.hover * 0.5));
    }

    const px = ((pointer.x + 1) / 2) * size.width, py = ((1 - pointer.y) / 2) * size.height;
    onFrame?.({ u, d, intro: 1 - smooth((u - 0.03) / (T.DIVE0 + 0.45)), room: smooth((d - 0.92) / 0.08), hoverItem: hit >= 0 ? cards[hit].item : -1, px, py, s: roomS });
  });

  const wallH = wallTop + 0.3 - floorY;
  return <>
    <color attach="background" args={["#15171e"]} />

    <mesh ref={skyRef} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[300, 32, 16]} />
      <primitive object={U.mats.sky} attach="material" dispose={null} />
    </mesh>

    <mesh rotation-x={-Math.PI / 2} position-y={floorY}>
      <circleGeometry args={[220, 64]} />
      <primitive object={U.mats.floor} attach="material" dispose={null} />
    </mesh>

    <mesh position-y={floorY + wallH / 2} renderOrder={-5}>
      <cylinderGeometry args={[R * 1.018, R * 1.018, wallH, 96, 1, true]} />
      <primitive object={U.mats.wall} attach="material" dispose={null} />
    </mesh>

    <mesh ref={haloRef} rotation-x={-Math.PI / 2} position-y={wallTop + 0.02} renderOrder={-8}>
      <planeGeometry args={[R * 7, R * 7]} />
      <primitive object={U.mats.halo} attach="material" dispose={null} />
    </mesh>

    <mesh scale={[2.9, 0.62, 2.9]} position={[0, moundTop - 0.62 - 0.12, 0]}>
      <icosahedronGeometry args={[1, 5]} />
      <primitive object={U.mats.mound} attach="material" dispose={null} />
    </mesh>

    <group position={[0, moundTop, 0]}>
      <Suspense fallback={null}><Character ref={figureRef} height={personH} /></Suspense>
    </group>

    <points ref={dustRef} geometry={dust.g} material={dust.m} renderOrder={2} frustumCulled={false} />

    <group ref={groupRef}>
      {cards.map((c, i) => <mesh key={c.slot} ref={el => { meshes.current[i] = el; }} geometry={geo} material={c.mat} scale={[panelW, panelH, 1]} frustumCulled={false} userData={{ slot: i }} />)}
    </group>
  </>;
}
