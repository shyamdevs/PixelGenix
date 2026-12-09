// Spring settings for the pull cord. They live in one place so the feel can be tuned (or replaced with the
// original DesignBookmark tokens) without touching the component. Units: px and seconds.
export const CORD = {
  rest: 76,          // resting length of the cord, down to the centre of the bead (hangs just under the nav text)
  maxPull: 54,       // furthest the bead can be dragged below its rest position
  trigger: 26,       // pull past this and letting go flips the theme
  stiffness: 240,    // spring pulling the bead back up
  damping: 13,       // friction: lower = bouncier
  swayStiffness: 90, // spring for the side-to-side swing
  swayDamping: 7,
  tug: 520,          // downward speed given by a keyboard press
};

/** One physics step for a damped spring. Returns the new [position, velocity]. */
export function stepSpring(pos, vel, target, stiffness, damping, dt) {
  const accel = -stiffness * (pos - target) - damping * vel;
  const nextVel = vel + accel * dt;
  return [pos + nextVel * dt, nextVel];
}

/** Dragging gets harder the further you pull, like a real cord. */
export const rubber = distance => CORD.maxPull * (1 - Math.exp(-Math.max(0, distance) / CORD.maxPull));

// Springy input (popup forms). Values copied from DesignBookmark's tokens.css / input script. Units: px and seconds.
export const INPUT_SPRING = {
  caret: { stiffness: 700, damping: 32 },  // --input-caret: the caret travelling between letters (it stretches with speed)
  label: { stiffness: 420, damping: 26 },  // floating label
  shake: { stiffness: 700, damping: 10 },  // wrong answer wiggle
  shakeKick: 420,                          // starting speed of the wiggle
  morph: { stiffness: 300, damping: 20 },  // --input-morph: field <-> success pill
};

/** Runs several named springs on one animation frame loop and hands their values to `apply` (no re-renders). */
export function createSpringSystem(configs, apply) {
  const state = {};
  Object.keys(configs).forEach(name => { state[name] = { p: 0, v: 0, t: 0 }; });
  let raf = 0, last = 0;
  const reduce = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const values = () => Object.fromEntries(Object.keys(state).map(name => [name, state[name].p]));
  const frame = now => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
    let busy = false;
    for (const name in state) {
      const s = state[name], c = configs[name];
      for (let i = 0; i < 2; i++) [s.p, s.v] = stepSpring(s.p, s.v, s.t, c.stiffness, c.damping, dt / 2);
      if (Math.abs(s.p - s.t) > 0.0008 || Math.abs(s.v) > 0.01) busy = true; else { s.p = s.t; s.v = 0; }
    }
    apply(values());
    raf = busy ? requestAnimationFrame(frame) : 0;
  };
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  return {
    set(name, target) { state[name].t = target; if (reduce()) { state[name].p = target; state[name].v = 0; apply(values()); } else start(); },
    kick(name, velocity) { if (!reduce()) { state[name].v += velocity; start(); } },
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; },
    apply: () => apply(values()),
  };
}