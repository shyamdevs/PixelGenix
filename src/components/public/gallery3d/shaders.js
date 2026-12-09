/* GLSL for the immersive gallery. Colours of the environment are authored directly in display space; only the panels work in linear light. */

/** A wall panel: flat plane bent onto the cylinder in the vertex shader (uK = curvature, 0 = flat). */
export const PANEL_VERT = /* glsl */ `
uniform float uK, uW;
varying vec2 vUv; varying float vDist;
void main(){
  vUv = uv;
  vec3 p = position;
  if (uK > 1e-4) { float phi = p.x * uW * uK; p.x = sin(phi) / (uK * uW); p.z = (1.0 - cos(phi)) / uK; }
  vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

export const PANEL_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform float uLoaded, uImgAspect, uFrameAspect, uBright, uHover, uTime, uSeed;
varying vec2 vUv; varying float vDist;
void main(){
  vec2 p = (vUv - 0.5) * vec2(uFrameAspect, 1.0);
  vec2 b = vec2(uFrameAspect * 0.5, 0.5);
  float rad = 0.018;
  vec2 q = abs(p) - b + rad;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;
  float px = max(fwidth(d), 1e-4);
  float cov = 1.0 - smoothstep(-px, px, d);
  if (cov < 0.003) discard;
  vec2 s = uFrameAspect > uImgAspect ? vec2(1.0, uImgAspect / uFrameAspect) : vec2(uFrameAspect / uImgAspect, 1.0);
  vec3 tex = texture2D(uMap, (vUv - 0.5) * s + 0.5).rgb;
  vec3 ph = pow(mix(vec3(0.06, 0.07, 0.15), vec3(0.12, 0.10, 0.28), vUv.y) + 0.03 * sin(uTime * 1.2 + vUv.x * 6.0 + uSeed), vec3(2.2));
  vec3 col = mix(ph, tex, uLoaded);
  col += vec3(0.55, 0.7, 1.0) * smoothstep(-0.02, 0.0, d) * uHover * 0.55;   // thin light edge on hover
  col *= uBright * (1.0 + uHover * 0.12);
  gl_FragColor = vec4(col, cov);
  #include <colorspace_fragment>
}`;

export const PLANE_VERT = /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

/** Sky dome: neutral slate at the start, deep navy once you are inside. */
export const SKY_VERT = /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const SKY_FRAG = /* glsl */ `
precision highp float;
uniform float uLight; varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  vec3 a = mix(vec3(0.082, 0.090, 0.118), vec3(0.060, 0.066, 0.092), d.y * 0.5 + 0.5);
  vec3 b = mix(vec3(0.010, 0.016, 0.075), vec3(0.020, 0.030, 0.140), exp(-abs(d.y) * 3.0));
  gl_FragColor = vec4(mix(a, b, uLight), 1.0);
}`;

/** Blue glow ring that surrounds the opening ring (seen from above) */
export const HALO_FRAG = /* glsl */ `
precision highp float;
uniform float uAmt, uR; varying vec3 vW;
void main(){
  float r = length(vW.xz) / uR;
  float g = exp(-pow((r - 1.07) / 0.26, 2.0)) * smoothstep(0.98, 1.05, r);
  gl_FragColor = vec4(vec3(0.10, 0.24, 1.0) * g, 0.95 * uAmt * g);
}`;

/** Light-blue wall behind the panels: the panels float in front of a glowing blue surface, brightest where you look. */
export const WALL_VERT = /* glsl */ `varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
export const WALL_FRAG = /* glsl */ `
precision highp float;
uniform float uAmt, uBaseY, uTopY; uniform vec2 uLook; varying vec3 vW;
void main(){
  float hN = clamp((vW.y - uBaseY) / (uTopY - uBaseY), 0.0, 1.0);
  vec2 dir = normalize(vW.xz);
  float facing = 0.30 + 0.70 * pow(max(dot(dir, uLook), 0.0), 1.5);
  vec3 c = mix(vec3(0.10, 0.28, 1.0), vec3(0.025, 0.05, 0.34), pow(hN, 0.8));
  c *= facing;
  // fully transparent while the ring is seen from above (no dark backing behind the images), fades in as we dive into the room
  gl_FragColor = vec4(c, smoothstep(0.0, 0.6, uAmt));
}`;

/** Floor: dark slate in the intro, deep blue water-like plane with a glow at the centre once lit. */
export const FLOOR_FRAG = /* glsl */ `
precision highp float;
uniform float uLight; varying vec3 vW;
void main(){
  float r = length(vW.xz);
  vec3 a = vec3(0.082, 0.090, 0.118);
  vec3 b = vec3(0.012, 0.030, 0.150) + vec3(0.04, 0.16, 0.70) * exp(-r * 0.045) * 0.55 + vec3(0.02, 0.05, 0.25) * (0.5 + 0.5 * sin(vW.x * 0.6 + vW.z * 0.4)) * 0.08;
  gl_FragColor = vec4(mix(a, b, uLight), 1.0);
}`;

/** Rock mound under the figure: noisy displaced dome with a blue rim light. */
export const MOUND_VERT = /* glsl */ `
uniform float uSeedM;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 p = position;
  float disp = n3(p * 2.2 + uSeedM) * 0.32 + n3(p * 6.0) * 0.09;
  p += normal * disp;
  vP = p;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
export const MOUND_FRAG = /* glsl */ `
precision highp float;
uniform float uLight; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){
  float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.0);
  float facets = 0.75 + 0.25 * sin(vP.x * 7.0) * sin(vP.z * 6.0 + vP.y * 3.0);
  vec3 dark = vec3(0.060, 0.066, 0.090);
  vec3 lit = vec3(0.05, 0.16, 0.80) * (0.45 + 0.55 * facets) + vec3(0.25, 0.55, 1.0) * f * 0.75;
  gl_FragColor = vec4(mix(dark, lit, uLight), 1.0);
}`;
