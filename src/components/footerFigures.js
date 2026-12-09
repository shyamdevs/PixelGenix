// The five "holes" of the footer and the PNG animation that plays inside each one.
// HOW TO ADD A NEW ANIMATION LATER:
//   1. Put the frames in /public/animate/footer/<name>/ (PNG or WebP, all frames the same square size, character placed inside the canvas).
//   2. In FIGURES below, replace `anim: null` of the hole you want with an `anim` block:
//        frames: list of file paths in play order      px: frame size in pixels      hold: frame index where it stays while the pointer is on the hole
//        fps: speed                                     box: placement of the frame canvas relative to the hole (see below)
//   box.w = canvas width in % of the hole width, box.l = canvas left edge in % of the hole width (negative = sticks out to the left),
//   box.b = canvas bottom edge in % of the hole width (negative = canvas goes below the hole floor).
//   Tweak these three numbers until the character sits nicely in its hole.

// Frames live in /public/animate/footer/<hole id>/01.webp, 02.webp ... (small WebP copies of the PNG sequences, so the footer loads fast).
// The originals stay in /public/animate/ untouched. `px` = pixel size of the (square) frames: the player decodes them once into memory.
const pad = n => String(n).padStart(2, "0");
const seq = (id, count) => Array.from({ length: count }, (_, i) => `/animate/footer/${id}/${pad(i + 1)}.webp`);

// one:   white bear peeks in from the left, blows an orange bubble (hold), pops it and slides away.
// two:   glass ball rolls in from the right onto the scarf (hold), wobbles and rolls out again.
// three: the boy pops up and cheers.   four: flame rises out of the hole, waves (hold) and sinks back.   five: fuzzy worm.
const BEAR_SET = seq("one", 11);
const GLASS_SET = seq("two", 12);
const FRAME_SET = seq("three", 11);
const FLAME_SET = seq("four", 10);
const FUZZY_SET = seq("five", 9);

// lenis: true  -> the character also reacts to the page scroll (Lenis): it leans with the scroll speed and drifts with a soft parallax.
//                 Set it on any other `anim` block to give that hole the same smooth scroll motion.

export const FIGURES = [
  {
    id: "one", hole: { src: "/animate/imgi_644_1.svg", w: 277, h: 394 },
    anim: { px: 640, frames: BEAR_SET, hold: 6, fps: 12, lenis: true, box: { w: 100.0, l: 0.0, b: 0 } },
  },
  {
    id: "two", hole: { src: "/animate/imgi_654_2.svg", w: 286, h: 304 },
    anim: { px: 640, frames: GLASS_SET, hold: 5, fps: 14, lenis: true, box: { w: 98.6, l: 1.3, b: 0 } },
  },
  {
    id: "three", hole: { src: "/animate/imgi_666_3.svg", w: 404, h: 412 },
    anim: { px: 1024, frames: FRAME_SET, hold: 7, fps: 15, box: { w: 120.5, l: -14.7, b: 0 } },
  },
  {
    id: "four", hole: { src: "/animate/imgi_677_4.svg", w: 254, h: 457 },
    anim: { px: 640, frames: FLAME_SET, hold: 5, fps: 14, lenis: true, box: { w: 119.4, l: -4.7, b: 0 } },
  },
  {
    id: "five", hole: { src: "/animate/imgi_688_5.svg", w: 342, h: 292 },
    anim: { px: 640, frames: FUZZY_SET, hold: 4, fps: 13, box: { w: 98.2, l: -5.4, b: 0 } },
  },
];