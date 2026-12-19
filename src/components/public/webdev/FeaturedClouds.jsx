"use client";

/** Soft clouds drawn with blurred gradients: along the top and down both sides, plus the sun's haze in one corner.
 *  data-dx / data-dy = how far (vw / vh) each cloud drifts over the whole scroll. */
const CLOUDS = [
  { l: "-6%", t: "-4%", w: 46, h: 18, dx: 10, dy: -6, o: 0.95 }, { l: "34%", t: "-7%", w: 40, h: 16, dx: -8, dy: -8, o: 0.8 },
  { l: "66%", t: "-3%", w: 44, h: 17, dx: 12, dy: -5, o: 0.9 }, { l: "-12%", t: "38%", w: 34, h: 24, dx: -12, dy: 2, o: 0.85 },
  { l: "84%", t: "30%", w: 32, h: 26, dx: 14, dy: 4, o: 0.85 }, { l: "-8%", t: "78%", w: 38, h: 20, dx: -10, dy: 10, o: 0.75 },
  { l: "74%", t: "74%", w: 40, h: 22, dx: 9, dy: 8, o: 0.8 },
];
export default function FeaturedClouds({ refs }) {
  return <div className="wdf-clouds" aria-hidden="true">
    {CLOUDS.map((c, i) => <i key={i} ref={el => { refs.current.clouds[i] = el; }} data-dx={c.dx} data-dy={c.dy}
      style={{ left: c.l, top: c.t, width: `${c.w}vw`, height: `${c.h}vw`, opacity: c.o }} />)}
  </div>;
}
