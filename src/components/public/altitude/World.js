import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const ramp = (a, b, x) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
function texture(w, h, paint) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  paint(el.getContext("2d"), w, h);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function badge(t, i) {
  return texture(384, 168, (c, w, h) => {
    c.beginPath();
    c.roundRect(4, 4, w - 8, h - 8, 36);
    c.fillStyle = ["#fcfdff", "#163670", "#ff692e", "#1359e9"][i % 4];
    c.fill();
    c.strokeStyle = "#ffffff88";
    c.lineWidth = 4;
    c.stroke();
    c.font = "bold 89px Arial";
    c.textAlign = "center";
    c.fillStyle = i % 4 ? "#fff" : "#123da5";
    c.fillText(t, w / 2, 115);
  });
}
// Miniature web pages are illustrations, with artwork drawn once per texture.
function browser(i) {
  return texture(640, 412, (c, w, h) => {
    const bg = ["#f7eadc", "#1637cf", "#dfecfc", "#191338", "#f64d16", "#bdff83"][i % 6],
      ink = (i % 2 === 0 && i % 6 !== 4) || i % 6 === 5 ? "#111a40" : "#fff";
    c.fillStyle = bg;
    c.beginPath();
    c.roundRect(0, 0, w, h, 18);
    c.fill();
    c.fillStyle = ink;
    c.fillRect(0, 43, w, 1);
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.arc(22 + j * 16, 23, 4, 0, tau);
      c.fill();
    }
    c.font = "bold 15px monospace";
    c.fillText("STUDIO   /   0" + ((i % 6) + 1), 34, 94);
    c.font = "bold 68px Arial";
    c.fillText(["Forma", "Oceanic", "NORTH", "Shift", "Studio", "Flora"][i % 6], 30, 193);
    c.font = "23px Arial";
    c.fillText(
      ["Furniture", "Travel journal", "Architecture", "Software", "Design shop", "Home & garden"][i % 6],
      34,
      238,
    );
    c.fillRect(34, 306, 128, 38);
    c.fillStyle = bg;
    c.font = "bold 17px Arial";
    c.fillText("Explore  →", 46, 331);
    c.translate(471, 225);
    for (let j = 0; j < 22; j++) {
      c.rotate(0.22 + i * 0.04);
      const grad = c.createLinearGradient(-120, -40, 80, 70);
      grad.addColorStop(0, ink);
      grad.addColorStop(1, bg);
      c.fillStyle = grad;
      c.beginPath();
      if (i % 2) c.ellipse(53, 0, 91, 35 + i * 2, 0, 0, tau);
      else c.roundRect(-10, -66, 134, 112, 8);
      c.fill();
    }
  });
}
function mist() {
  return texture(512, 256, (c) => {
    let seed = 37;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 320; k++) {
      const x = 67 + random() * 378,
        a = 1 - Math.abs(x - 256) / 210,
        y = 176 - a * random() * 100,
        r = 15 + random() * 46;
      const g = c.createRadialGradient(x, y, 0, x, y, r),
        tint = y < 136 ? "255,255,255" : "182,214,255";
      g.addColorStop(0, "rgba(" + tint + ",.65)");
      g.addColorStop(0.65, "rgba(" + tint + ",.26)");
      g.addColorStop(1, "rgba(" + tint + ",0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}
export function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.05, 110);
  const group = (parent = scene) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  const put = (parent, geom, mat, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const basic = (color, rest = {}) => new T.MeshBasicMaterial({ color, ...rest });
  const steel = new T.MeshStandardMaterial({ color: 0xdeedff, metalness: 0.32, roughness: 0.3 });
  const dark = new T.MeshStandardMaterial({ color: 0x102144, metalness: 0.48, roughness: 0.25 });
  const face = basic("white", {
    map: texture(1024, 128, (c, w, h) => {
      c.fillStyle = "#0c1932";
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 49; j++)
        for (let k = 0; k < 5; k++) {
          c.fillStyle = "#263d59";
          c.fillRect(22 + j * 12, 17 + k * 20, 8, 14);
        }
      c.fillStyle = "#1e3c63";
      c.fillRect(645, 16, 274, 96);
      c.fillStyle = "#a7faff";
      c.font = "bold 37px monospace";
      c.fillText("PIXELGENIX", 672, 77);
      c.fillStyle = "#ff793c";
      c.fillRect(954, 21, 40, 86);
    }),
  });
  const lamp = basic(0x62f6ff),
    amber = basic(0xff692c);
  scene.add(new T.HemisphereLight(0xffffff, 0x8db7ff, 2.2));
  const key = new T.DirectionalLight(0xfff5dc, 3.6);
  key.position.set(5, 9, 6);
  scene.add(key);
  const rack = group(),
    shelves = [],
    rings = [],
    boards = [],
    clouds = [],
    skyTex = mist();
  rack.position.y = 7;
  const body = new RoundedBoxGeometry(4.35, 0.68, 3.65, 3, 0.13),
    bar = new RoundedBoxGeometry(4.06, 0.41, 0.1, 2, 0.04),
    line = new T.BoxGeometry(3.93, 0.064, 3.36);
  for (let i = 0; i < 4; i++) {
    const g = group(rack);
    shelves.push(g);
    put(g, body, steel);
    put(g, bar, dark, 0, 0, 1.81);
    put(g, new T.PlaneGeometry(3.92, 0.35), face, 0, 0, 1.869);
    put(g, line, i === 3 ? amber : lamp, 0, -0.36);
    put(g, new T.BoxGeometry(0.02, 0.24, 2.9), dark, 2.18, 0, 0);
    put(g, new T.BoxGeometry(0.02, 0.05, 2.61), lamp, 2.196, 0, 0);
  }
  const top = put(
    shelves[3],
    new T.PlaneGeometry(2.45, 2.45),
    basic("white", {
      transparent: true,
      map: texture(256, 256, (c) => {
        c.fillStyle = "#1253bc";
        for (const [x, y, r] of [
          [80, 139, 39],
          [124, 111, 54],
          [172, 136, 42],
        ]) {
          c.beginPath();
          c.arc(x, y, r, 0, tau);
          c.fill();
        }
        c.fillRect(80, 130, 92, 48);
        c.fillStyle = "white";
        c.font = "bold 58px Arial";
        c.fillText("↑", 109, 155);
      }),
    }),
    0,
    0.349,
  );
  top.rotation.x = -PI / 2;
  const orbit = group();
  orbit.position.y = 7;
  orbit.rotation.z = 0.13;
  function ring(parent, r, y, color, opacity) {
    const g = put(
      parent,
      new T.TorusGeometry(r, 0.016, 4, 120),
      basic(color, { transparent: true, opacity }),
      0,
      y,
    );
    g.rotation.x = PI / 2;
    return g;
  }
  ring(orbit, 5.25, 0, 0xffffff, 0.8);
  ring(orbit, 5.8, 0, 0xffffff, 0.5);
  const particle = new T.SphereGeometry(0.082, 10, 7);
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36;
    put(orbit, particle, i % 4 ? lamp : amber, 5.8 * cos(a), 0, 5.8 * sin(a));
  }
  const names = [".com", ".in", ".org", ".net", ".app", ".io", ".co", ".dev"];
  names.forEach((name, i) => {
    const m = put(
      orbit,
      new T.PlaneGeometry(2.15, 0.94),
      basic("white", { map: badge(name, i), alphaTest: 0.3, side: T.DoubleSide }),
    );
    const a = (tau * i) / names.length;
    m.position.set(5.25 * cos(a), 0, 5.25 * sin(a));
    boards.push(m);
  });
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20,
      r = 8 + (i % 4) * 1.8,
      g = new T.Sprite(new T.SpriteMaterial({ map: skyTex, transparent: true, depthWrite: false }));
    g.position.set(r * cos(a), 1 + (i % 5) * 0.8, r * sin(a));
    g.scale.set(9, 5, 1);
    scene.add(g);
    clouds.push(g);
  }
  const hall = group();
  hall.position.y = -7;
  const cards = Array.from({ length: 6 }, (_, i) =>
    basic("white", { map: browser(i), side: T.DoubleSide, alphaTest: 0.3 }),
  );
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 14; i++) {
      const a = (tau * (i + j * 0.5)) / 14,
        geo = new T.PlaneGeometry(4.13, 2.65, 18, 1),
        p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const t = p.getX(k) / 10;
        p.setXYZ(k, 10 * sin(t), p.getY(k), 10 * (1 - cos(t)));
      }
      const panel = put(hall, geo, cards[(i + j * 3) % 6], 10 * sin(a), (j - 1) * 2.94, 10 * cos(a));
      panel.rotation.y = a + PI;
    }
  for (let j = 0; j < 4; j++) ring(hall, 10.05, (j - 1.5) * 2.94, 0x49ceff, 0.6);
  const core = group(hall);
  put(
    core,
    new T.SphereGeometry(1.9, 40, 24),
    new T.MeshPhongMaterial({ color: 0x002b91, shininess: 42, specular: 0x80cbff }),
  );
  put(
    core,
    new T.IcosahedronGeometry(1.98, 4),
    basic(0x87efff, { wireframe: true, transparent: true, opacity: 0.55 }),
  );
  for (let i = 0; i < 7; i++) {
    const r = ring(core, 2.25 + i * 0.118, 0, i % 2 ? 0x83daff : 0xff9249, 0.9);
    r.rotation.y = i * 1.2;
    r.rotation.x = i * 0.78;
    rings.push(r);
    put(r, particle, i % 2 ? amber : lamp, 2.25 + i * 0.118, 0, 0);
  }
  const dots = new T.BufferGeometry(),
    xyz = [];
  for (let i = 0; i < 760; i++) xyz.push(sin(i * 52) * 14, cos(i * 1.92) * 13, sin(i * 1.225) * 13);
  dots.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  const stars = new T.Points(dots, new T.PointsMaterial({ color: 0xffffff, size: 0.033 }));
  scene.add(stars);
  let W, H;
  return {
    paint(w, h, p, t, x, y) {
      if (w !== W || h !== H) {
        W = w;
        H = h;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55, Math.sqrt(2150000 / (w * h))));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const narrow = Math.max(0, 1 - w / h),
        zoom = ramp(0, 1, p),
        dive = ramp(1, 1.81, p),
        unfold = ramp(0.26, 1.05, p);
      const a = 0.6 + 2.03 * p + 0.13 * x + 0.079 * sin(t * 0.44),
        r = (14.3 - 0.05 * zoom + 11 * narrow) * (1 - dive) + (6.9 + 2.45 * narrow) * dive;
      const target = 7 - 14 * dive;
      camera.position.set(sin(a) * r, target + 9.3 - 7.7 * zoom + sin(p * PI) * 1.4 + y * 0.75, cos(a) * r);
      camera.lookAt(0, target + 0.7, 0);
      camera.rotateZ(sin(p * PI) * 0.092);
      rack.rotation.y = a - 0.53 + 0.1 * sin(t * 0.6);
      shelves.forEach((g, i) => {
        g.position.y = (i - 1.5) * (0.87 + unfold * 0.69) + 0.07 * sin(t * 1.1 + i * 0.64);
        g.rotation.y = unfold * (i - 1.5) * 0.26;
        g.position.x = (i % 2 ? 1 : -1) * ramp(1, 1.32, p) * 5.8;
      });
      orbit.rotation.y = t * 0.077 - p * 1.1;
      orbit.scale.setScalar(1 + zoom * 0.45);
      orbit.position.y = 7 + 11 * ramp(0.4, 0.98, p);
      core.scale.setScalar(0.54 - 0.36 * narrow);
      boards.forEach((m) => m.lookAt(camera.position));
      clouds.forEach((m, i) => {
        m.material.opacity = 0.84 * (1 - dive);
        m.position.y = 1 + (i % 5) * 0.8 + 0.32 * sin(t * 0.32 + i);
      });
      hall.rotation.y = p * 2.1 + t * 0.06;
      hall.visible = p > 1.08;
      hall.scale.y = 1 - ramp(1.45, 2, p) * 0.17;
      rack.visible = orbit.visible = p < 1.7;
      core.rotation.y = -t * 0.23;
      core.rotation.z = 0.13 * t;
      rings.forEach((m, i) => (m.rotation.z = t * 0.47 + i));
      stars.rotation.y = t * 0.029;
      renderer.render(scene, camera);
    },
    dispose() {
      const seen = new Set();
      scene.traverse((o) => {
        for (const a of [o.geometry, o.material?.map, o.material])
          if (a && !seen.has(a)) {
            a.dispose();
            seen.add(a);
          }
      });
      renderer.dispose();
    },
  };
}
