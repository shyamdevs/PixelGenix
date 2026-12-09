/**
 * Scroll timeline of the immersive "All" gallery, in "screens" of scroll (1 = one stage height).
 *   0 .. DIVE0        intro: the ring (looking straight down the cylinder), copy in the middle
 *   DIVE0 .. DIVE1    descent: camera sinks down the cylinder, tilts up and lands in the room
 *   DIVE1 .. end      room: scrolling pans the camera once round the walls (drag / hover also work)
 */
export const T = { DIVE0: 0.35, DIVE1: 2.7, TAIL: 0.4 };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sat = v => clamp(v, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { const x = sat(t); return x * x * (3 - 2 * x); };
export const easeInOut = t => { const x = sat(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
/** Screens of scroll for one full turn round the room (more projects = a bit longer). Long on purpose: one wheel notch only turns the camera a few degrees, so it glides instead of whirling. */
export const roomUnitsFor = n => clamp(7 + n * 0.1, 8, 14);
/** Hard ceiling on how fast the camera may swing round the room, in radians per second (~58 deg/s) - a hard flick can never make it spin out of control. */
export const MAX_ORBIT_RATE = 1.0;
export const totalUnits = n => T.DIVE1 + roomUnitsFor(n) + T.TAIL;
