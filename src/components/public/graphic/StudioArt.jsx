import { Play, Sparkle, ArrowUpRight } from "lucide-react";

// Original live type studies for service illustrations and the standalone demo.
export function Art({ id }) {
  const designs = {
    brand: (
      <div className="g-brand">
        <Flower />
        <strong>forma.</strong>
      </div>
    ),
    social: (
      <div className="g-social">
        <b>
          fresh
          <br />
          drop.
        </b>
        <i />
        <i />
        <i />
      </div>
    ),
    print: (
      <div className="g-print">
        <b>
          TYPE
          <br />
          FEST
        </b>
        <span>JAIPUR / 09—12</span>
        <Sparkle />
      </div>
    ),
    pack: (
      <div className="g-pack">
        {["yuzu", "lime"].map((name) => (
          <div key={name}>
            <small>SPARKLING</small>
            <b>{name}</b>
            <Flower />
            <small>330 ML</small>
          </div>
        ))}
      </div>
    ),
    book: (
      <div className="g-book">
        <b>
          Field
          <br />
          Notes.
        </b>
        <i />
        <small>ARCHITECTURE &nbsp; 01</small>
      </div>
    ),
    ads: (
      <div className="g-ads">
        <strong>
          Move
          <br />
          faster.
        </strong>
        <ArrowUpRight />
      </div>
    ),
    video: (
      <div className="g-video">
        <b>
          DESIGN
          <br />
          <em>IN 5 MIN</em>
        </b>
        <Play fill="currentColor" />
      </div>
    ),
    paper: (
      <div className="g-paper">
        <b>
          Studio
          <br />
          North <span>✳</span>
        </b>
        <b>
          ✳<small>STUDIO NORTH</small>
        </b>
      </div>
    ),
  };
  return (
    <div className={"g-art g-" + id + "-bg"} aria-hidden="true">
      {designs[id] || <Flower />}
    </div>
  );
}
export function Flower() {
  return (
    <svg viewBox="-55 -55 110 110" className="g-flower" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse
          key={i}
          cx="0"
          cy="-29"
          rx="8.1"
          ry="24"
          fill="currentColor"
          transform={`rotate(${(i * 360) / 14})`}
        />
      ))}
    </svg>
  );
}
