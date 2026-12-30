// All three silhouettes share a stable point index. The crown is grown recursively.
function geometry(n) {
  let seed = 273;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    g = () => r() + r() + r() - 1.5,
    tau = Math.PI * 2;
  const tree = [];
  // Fork from a common trunk into a broad crown, keeping the lower third clear.
  const roots = [];
  function limb(base, target, width, depth, count) {
    const mid = base.map(
      (v, i) =>
        (v + target[i]) * 0.5 + ((i === 1 ? -0.068 : g() * 0.044) * depth) / 3,
    );
    for (let j = 0; j < count; j++) {
      const t = r(),
        a = r() * tau,
        s = width * (1 - 0.65 * t) * (0.44 + 0.76 * r());
      const p = base.map(
        (v, i) =>
          v * (1 - t) ** 2 + 2 * t * (1 - t) * mid[i] + target[i] * t * t,
      );
      roots.push([
        p[0] + s * Math.cos(a),
        p[1] + g() * s,
        p[2] + s * Math.sin(a),
      ]);
    }
    if (depth === 0) {
      for (let j = 0; j < 38; j++) {
        const s = 0.023 + 0.063 * r();
        tree.push([
          target[0] + g() * s,
          target[1] + g() * s * 0.68,
          target[2] + g() * s,
        ]);
      }
      return;
    }
    for (let j = 0; j < 4; j++) {
      const a = r() * tau,
        s = 0.039 * depth * (0.4 + r());
      limb(
        target,
        [
          target[0] + s * Math.cos(a),
          target[1] + 0.032 + g() * 0.039,
          target[2] + s * Math.sin(a),
        ],
        width * 0.55,
        depth - 1,
        Math.ceil(count * 0.24),
      );
    }
  }
  for (let i = 0; i < 33; i++) {
    let a = i * 2.4,
      u = Math.sqrt((i + 0.5) / 33),
      R = u * 0.564;
    const base = [0.016 * g(), 0.2 + 0.097 * r(), 0.018 * g()];
    limb(
      base,
      [
        Math.cos(a) * R,
        0.83 - u * u * 0.32 + g() * 0.055,
        0.68 * Math.sin(a) * R,
      ],
      0.007,
      3,
      325,
    );
  }
  for (let j = 0; j < 7100; j++) {
    let t = r(),
      a = r() * tau,
      s = (0.022 + 0.088 * (1 - t) ** 8 + 0.05 * t ** 4) * (0.3 + r() * 0.75);
    roots.push([
      s * Math.cos(a + t * 2) + 0.012 * Math.sin(7 * t),
      t * 0.31,
      s * Math.sin(a + t * 2),
    ]);
  }
  const label = document.createElement("canvas");
  label.width = 500;
  label.height = 100;
  const brush = label.getContext("2d");
  brush.fillStyle = "white";
  brush.font = "bold 84px Arial";
  brush.textAlign = "center";
  brush.fillText("PixelGenix", 250, 80, 475);
  const glyph = brush.getImageData(0, 0, 500, 100).data,
    letters = [];
  for (let j = 0; j < 50000; j++)
    if (glyph[j * 4 + 3] > 128)
      letters.push([
        ((j % 500) - 250) * 0.001,
        (50 - Math.floor(j / 500)) * 0.001,
        0.271,
      ]);
  const data = new Float32Array(n * 10);
  for (let i = 0; i < n; i++) {
    const pool = r() < 0.44 ? roots : tree,
      [x, y, z] = pool[Math.floor(r() * pool.length)],
      t = r() * tau,
      b = 2 * r() - 1,
      R = 0.325 * (0.34 + 0.66 * r() ** 0.22),
      h = Math.sqrt(1 - b * b) * R;
    const c = [
      0.27 * (r() < 0.5 ? -1 : 1),
      0.54 * r() - 0.27,
      0.54 * r() - 0.27,
    ];
    if (r() < 0.14) c[1] = r() < 0.5 ? -0.27 : 0.27;
    c.push(...c.splice(0, Math.floor(r() * 3)));
    if (i % 12 === 0 && letters.length)
      c.splice(0, 3, ...letters[Math.floor(r() * letters.length)]);
    data.set(
      [
        x,
        y,
        z,
        h * Math.cos(t),
        b * R,
        h * Math.sin(t),
        ...c,
        i % 12 === 0 ? 1 : r(),
      ],
      10 * i,
    );
  }
  return data;
}
const vertex = `
precision highp float;
attribute vec3 tree,orb,box;
attribute float id;
uniform float time,growth,build,mirror,zoom,dpr,water;
uniform vec2 size,mouse;
varying vec3 light;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float s=id*712.7;
 float m=smoothstep(.0,.77,growth-id*.22);
 float k=smoothstep(.0,.81,build-id*.18);
 vec3 a=orb;
 a.xz=turn(time*.34)*a.xz;
 a.y+=.457;
 vec3 p=tree;
 p.x+=.013*p.y*sin(time*1.33+p.y*6.+p.z*9.);
 p.xz=turn(.18*sin(time*.39)+mouse.x*.48)*p.xz;
 vec3 c=box;
 c.xz=turn(.46*sin(time*.65)+mouse.x*.9)*c.xz;
 c.yz=turn(.22+mouse.y*.26)*c.yz;
 c.y+=.48;
 p=mix(mix(a,p,m),c,k);
 float swirl=sin(m*3.14159)+sin(k*3.14159);
 p.xz=turn(swirl*(1.6+id))*p.xz;
 p+=swirl*.093*vec3(sin(s),cos(s*7.),sin(s*2.));
 p+=.004*vec3(sin(s+time),sin(s*8.+time),cos(s+time));
 float persp=2.9/(2.9-p.z);
 vec2 uv=vec2(p.x,p.y*mirror-.13*p.z)*persp*zoom;
 if(mirror<0.)uv.x+=.015*sin(uv.y*195.+time*2.)+.036*cos(s*5.);
 uv.y+=water;
 uv.x*=size.y/size.x;
 float dist=length(uv-mouse);
 uv+=(uv-mouse)*.38*exp(-dist*dist*92.);
 gl_Position=vec4(2.*uv,0.,1.);
 float spark=pow(.5+.5*sin(s*9.+time*1.9),8.);
 gl_PointSize=dpr*(.95+id*1.2+spark*1.18)*persp;
 light=mix(vec3(.078,.13,.71),vec3(.15,.66,1.),.5+.5*sin(s*3.+p.y*4.));
 if(id>.978)light=vec3(.68,.85,1.);
 if(id<.015)light=vec3(1.,.28,.07);
 light*=(.35+spark*.74)*(.67+p.z*.55)*mix(.74,1.,m)*(1.-.34*k);
 if(id==1.)gl_PointSize=mix(gl_PointSize,dpr*1.15,k);
 if(id==1.)light=mix(light,vec3(.38,.66,.98),k);
 if(mirror<0.)light*=.54*exp(-p.y*1.6);
}`;
const fragment = `precision mediump float;
varying vec3 light;
void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(light*max(0.,1.-4.*dot(d,d)),1.);}`;
const field = `precision highp float;
uniform vec2 size;
uniform float time,water,dpr;
float hash(vec2 p){return fract(sin(dot(p,vec2(22.91,78.23)))*4678.1);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*size)/size.y;
 float y=uv.y-water;
 vec3 col=vec3(.003,.009,.024)+vec3(.007,.054,.144)*exp(-5.*length(vec2(uv.x,y-.34)));
 vec2 p=gl_FragCoord.xy/dpr/22.;
 p.y+=time*.026;
 float h=hash(floor(p));
 col+=vec3(.33,.61,1.)*smoothstep(.56,1.,h)*exp(-length(fract(p)-vec2(h*.7+.15,hash(floor(p)+7.)*.7+.15))*27.)*(.6+.4*sin(time+h*50.));
 if(y<.119){
 float z=.119-y;
 float r=length(vec2(.225*uv.x,y*1.05))/z;
 r+=.007*sin(43.*uv.x+time*1.2+cos(y*80.))+.003*sin(uv.x*89.-time+y*150.);
 float wave=abs(fract(r*5.3-time*.19)-.5);
 float glow=(.28*exp(-wave*10.)+.74*exp(-wave*51.))*smoothstep(.013,.125,z)*exp(-r*.38);
 col+=vec3(.09,.37,1.)*(glow+.19*exp(-r*2.))*(.56+.44*hash(floor(gl_FragCoord.xy)));
 }
 gl_FragColor=vec4(col,1.);
}`;
export function grow(canvas) {
  const stage = canvas.parentElement,
    hero = stage.parentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  const compact = innerWidth < 800;
  const n = compact ? 26500 : 62000,
    data = geometry(n);
  let background, cloud;
  function program(v, f) {
    const prog = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(prog));
    const u = {};
    for (const key of [
      "size",
      "time",
      "mouse",
      "water",
      "zoom",
      "growth",
      "build",
      "mirror",
      "dpr",
    ])
      u[key] = gl.getUniformLocation(prog, key);
    return { prog, u };
  }
  const buffers = [];
  function buffer(arr) {
    const buf = gl.createBuffer();
    buffers.push(buf);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    return buf;
  }
  function attr(p, name, count, stride, offset) {
    const i = gl.getAttribLocation(p.prog, name);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, count, gl.FLOAT, false, stride, offset);
    return i;
  }
  let plane, points;
  if (gl) {
    background = program(
      "attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}",
      field,
    );
    cloud = program(vertex, fragment);
    plane = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
    points = buffer(data);
  }
  let w,
    h,
    dpr,
    water,
    zoom,
    scroll = 0,
    t = 0,
    prev = 0,
    frame = 0,
    visible = true,
    paused = reduced.matches || !gl,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  function resize() {
    const ww = stage.clientWidth,
      hh = stage.clientHeight;
    dpr = Math.min(
      devicePixelRatio,
      1.8,
      Math.sqrt(2250000 / Math.max(1, ww * hh)),
    );
    w = canvas.width = Math.max(1, Math.round(ww * dpr));
    h = canvas.height = Math.max(1, Math.round(hh * dpr));
    water = ww <= 760 ? -0.008 : -0.217;
    zoom = Math.min(ww <= 760 ? 0.435 : 0.584, (0.59 * w) / h);
    if (gl) gl.viewport(0, 0, w, h);
    else {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "rgba(75,158,255,.48)";
      for (let i = 0; i < data.length; i += 10)
        ctx.fillRect(
          w * 0.5 + data[i] * zoom * h,
          h * (0.5 - water - data[i + 1] * zoom),
          dpr,
          dpr,
        );
    }
    draw();
  }
  function use(p) {
    gl.useProgram(p.prog);
    gl.uniform2f(p.u.size, w, h);
    gl.uniform1f(p.u.time, t);
    gl.uniform1f(p.u.water, water);
    gl.uniform1f(p.u.dpr, dpr);
  }
  function draw() {
    if (!gl) return;
    gl.disable(gl.BLEND);
    use(background);
    gl.bindBuffer(gl.ARRAY_BUFFER, plane);
    const pos = attr(background, "pos", 2, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(pos);
    use(cloud);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    const attrs = ["tree", "orb", "box", "id"].map((key, i) =>
      attr(cloud, key, i === 3 ? 1 : 3, 40, i * 12),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const u = cloud.u;
    gl.uniform2f(u.mouse, x, y);
    gl.uniform1f(u.zoom, zoom * (0.76 + 0.24 * Math.min(1, t * 1.4)));
    gl.uniform1f(u.growth, Math.max((t - 1.05) / 2.25, scroll * 4));
    gl.uniform1f(u.build, scroll);
    for (const side of [1, -1]) {
      gl.uniform1f(u.mirror, side);
      gl.drawArrays(gl.POINTS, 0, side === 1 ? n : Math.floor(n * 0.55));
    }
    attrs.forEach((i) => gl.disableVertexAttribArray(i));
  }
  function tick(now) {
    frame = 0;
    if (!visible || paused) return;
    const dt = prev ? Math.min(0.08, (now - prev) / 1000) : 0;
    prev = now;
    t += dt;
    const a = 1 - Math.exp(-dt * 9);
    x += (tx - x) * a;
    y += (ty - y) * a;
    const rect = hero.getBoundingClientRect();
    const target =
      rect.height - stage.offsetHeight < 5
        ? 0
        : Math.max(
            0,
            Math.min(
              1,
              (-rect.top / Math.max(1, rect.height - stage.offsetHeight)) *
                1.27,
            ),
          );
    scroll += (target - scroll) * a;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    prev = 0;
    if (visible && !paused) frame = requestAnimationFrame(tick);
  }
  function pointer(e) {
    if (e.pointerType === "touch") return;
    const b = stage.getBoundingClientRect();
    tx = (e.clientX - b.left) / b.width - 0.5;
    ty = 0.5 - (e.clientY - b.top) / b.height;
  }
  function reset() {
    tx = ty = 0;
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  const ro = new ResizeObserver(resize);
  function motion() {
    paused = reduced.matches;
    if (paused) {
      t = 4;
      scroll = 0;
      draw();
    }
    run();
  }
  if (paused) t = 4;
  resize();
  ro.observe(stage);
  io.observe(stage);
  hero.addEventListener("pointermove", pointer);
  hero.addEventListener("pointerleave", reset);
  if (gl) reduced.addEventListener("change", motion);
  function cleanup() {
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    hero.removeEventListener("pointermove", pointer);
    hero.removeEventListener("pointerleave", reset);
    reduced.removeEventListener("change", motion);
    if (gl) {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(background.prog);
      gl.deleteProgram(cloud.prog);
    }
  }
  return cleanup;
}
