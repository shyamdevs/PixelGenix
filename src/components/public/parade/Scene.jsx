import { useId, useRef, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
const stages = [
  [
    "Brand identity",
    "We start with a citrus drink called Zest. A bold wordmark and a sliced orange make the flavour easy to spot, even on a small screen.",
  ],
  [
    "Online store",
    "The same label becomes a product page. Shoppers can check the flavour, choose a pack size and place an order.",
  ],
  [
    "Order tracking",
    "Checkout creates a packing task and updates stock. The customer gets a tracking link when the order ships.",
  ],
];
const clamp = (x) => Math.min(1, Math.max(0, x));
function Art({ p }) {
  const uid = useId().replace(/:/g, ""),
    id = (s) => uid + s,
    fill = (s) => "url(#" + id(s) + ")";
  const a = clamp(p * 2),
    b = clamp(p * 2 - 1),
    spin = Math.sin(p * Math.PI * 2);
  return (
    <svg viewBox="0 0 640 540" aria-hidden="true">
      <defs>
        <linearGradient id={id("chrome")}>
          {["#8896aa", "#f7fcff", "#9ba4b4", "#eef5fa", "#637183"].map(
            (c, i) => (
              <stop key={i} offset={i / 4} stopColor={c} />
            ),
          )}
        </linearGradient>
        <linearGradient id={id("light")}>
          {[
            "#531000",
            "#ffffff",
            "#ffffff",
            "#ff5211",
            "#401103",
            "#fff6dc",
          ].map((c, i) => (
            <stop
              key={i}
              offset={[0, 0.13, 0.31, 0.6, 0.93, 1][i]}
              stopColor={c}
              stopOpacity={[0.35, 0.06, 0.37, 0, 0.42, 0.5][i]}
            />
          ))}
        </linearGradient>
        <clipPath id={id("can")}>
          <path d="M-89 -183Q-87 -171 -100 -156L-100 151Q-88 165 -88 178Q0 190 88 178Q88 165 100 151L100 -156Q87 -171 89 -183Z" />
        </clipPath>
        <g id={id("fruit")}>
          <circle r="70" fill="#ff7a12" />
          <circle r="64" fill="#fff4c9" />
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + 40 * i + ")"}
              d="M4 -9L4 -53Q5 -61 14 -57L29 -51Q36 -46 30 -41L9 -7Q5 -2 4 -9"
              fill={i % 2 ? "#ff9225" : "#ffb524"}
            />
          ))}
        </g>
      </defs>
      <g
        transform={`translate(320 270) rotate(${p * 115})`}
        fill="none"
        stroke="#8dc8ff"
        opacity=".52"
      >
        <circle r="245" strokeDasharray="2 12" strokeWidth="7" />
        <ellipse rx="306" ry="152" transform="rotate(-37)" />
        <ellipse rx="306" ry="152" transform="rotate(37)" />
        <circle cx="245" r="9" fill="white" />
      </g>
      <g
        opacity={1-a}
        transform={`translate(${300 * a} ${110 * a}) rotate(${p * 260} 496 132)`}
      >
        <use href={"#" + id("fruit")} x="496" y="132" />
      </g>
      <g
        opacity={a*(1-b)}
        transform={`translate(${-620 * (1 - a)} ${630 * b}) rotate(${(1 - a) * -10 + b * 16} 320 270)`}
      >
        <rect x="32" y="54" width="576" height="418" rx="25" fill="#afdbff" />
        <rect x="32" y="46" width="576" height="418" rx="25" fill="#fff" />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={64 + i * 17}
            cy="72"
            r="5"
            fill={["#ff7133", "#ffcd59", "#5ac8b0"][i]}
          />
        ))}
        <rect x="49" y="99" width="542" height="348" rx="14" fill="#fff1ca" />
        <text x="78" y="173" fontSize="21" letterSpacing="3" fill="#9b4100">
          ZEST / 01
        </text>
        <g fontSize="48" fontWeight="900" fill="#142b61">
          <text x="76" y="233">
            Blood
          </text>
          <text x="76" y="280">
            Orange
          </text>
        </g>
        <text x="78" y="318" fontSize="19" fill="#142b61">
          6 × 330 ml
        </text>
        <rect x="76" y="354" width="190" height="55" rx="28" fill="#153775" />
        <text x="171" y="389" fontSize="21" textAnchor="middle" fill="white">
          Add to cart +
        </text>
      </g>
      <g transform={`translate(0 ${530 * (1 - b)})`}>
        <path d="M76 284L192 144H452L562 284V443H76" fill="#d98440" />
        <path
          d="M76 284L8 175L152 78L192 144ZM452 144L514 76L632 175L562 284"
          fill="#ffca89"
        />
      </g>
      <g
        transform={`translate(${320 + 121 * (a - b)} ${266 - 88 * b - 42 * Math.sin(Math.PI * 2 * p) ** 2}) rotate(${-17 + 27 * a - 10 * b + spin * 29}) scale(${1 - 0.32 * a})`}
      >
        <rect
          x="-87"
          y="167"
          width="174"
          height="18"
          rx="7"
          fill={fill("chrome")}
        />
        <g clipPath={fill("can")}>
          <rect x="-102" y="-185" width="204" height="380" fill="#ff6115" />
          <g transform={`translate(${-80 * spin} 0)`}>
            <path d="M-200 95 Q-44 -38 150 64L200 241H-200" fill="#ffbb17" />
            <g transform="translate(19 93) scale(.74)">
              <use href={"#" + id("fruit")} />
            </g>
            <g fill="#fffade" textAnchor="middle" fontWeight="900">
              <text y="-112" fontSize="12" letterSpacing="3">
                CITRUS SODA
              </text>
              <text
                y="-12"
                fontSize="88"
                fontStyle="italic"
                letterSpacing="-7"
                transform="rotate(-10)"
              >
                Zest
              </text>
              <text y="26" fontSize="15" fill="#872400" letterSpacing="1">
                BLOOD ORANGE
              </text>
            </g>
          </g>
          <rect
            x="-100"
            y="-185"
            width="200"
            height="380"
            fill={fill("light")}
          />
        </g>
        <rect
          x="-93"
          y="-189"
          width="186"
          height="12"
          rx="6"
          fill={fill("chrome")}
        />
        <ellipse cy="-186" rx="90" ry="5" fill="#e1edf4" />
      </g>
      <g transform={`translate(0 ${530 * (1 - b)})`}>
        <rect x="76" y="280" width="486" height="184" fill="#ffb568" />
        <path d="M76 280L37 341H603L562 280" fill="#ffd49b" />
        <rect x="101" y="359" width="150" height="86" fill="white" />
        <path
          stroke="#112752"
          strokeWidth="44"
          strokeDasharray="2 3 7 4 2 6"
          d="M116 392H237"
        />
        <text x="116" y="436" fontSize="15">
          ORDER #0241
        </text>
        <text
          x="348"
          y="424"
          fontSize="55"
          fontStyle="italic"
          fontWeight="900"
          fill="#853812"
        >
          Zest
        </text>
        <rect x="394" y="126" width="226" height="61" rx="31" fill="#a9ffe0" />
        <text
          x="507"
          y="165"
          textAnchor="middle"
          fontWeight="700"
          fontSize="23"
          fill="#005446"
        >
          ✓ Ready to ship
        </text>
      </g>
      <g
        opacity={1-a}
        transform={`translate(${133 - 300 * a} ${390 - 105 * a}) rotate(${-p * 400}) scale(.93)`}
      >
        <use href={"#" + id("fruit")} />
      </g>
    </svg>
  );
}
export default function Scene({ editing, title, projects }) {
  const ref = useRef(),
    [p, set] = useState(0),
    [manual, control] = useState(true);
  useEffect(() => {
    if (editing) return;
    const mq = matchMedia(
      "(min-height: 620px) and (min-width: 860px) and (prefers-reduced-motion: no-preference)",
    );
    let frame;
    function paint() {
      frame = 0;
      control(!mq.matches);
      if (!mq.matches) return;
      const r = ref.current.getBoundingClientRect();
      const x = clamp(
        (100 - r.top) / (r.height - ref.current.firstChild.offsetHeight),
      );
      const t = clamp((x - 0.08) / 0.31) + clamp((x - 0.61) / 0.31);
      set(Math.round(t * 500) / 1000);
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    paint();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    mq.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, [editing]);
  function select(i) {
    if (manual) return set(i / 2);
    const el = ref.current,
      y =
        scrollY +
        el.getBoundingClientRect().top -
        100 +
        ((el.offsetHeight - el.firstChild.offsetHeight) * i) / 2;
    if (window.lenis?.scrollTo) window.lenis.scrollTo(y, { duration: 1.15 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }
  const index = Math.round(p * 2);
  return (
    <div className={"ex-movie" + (editing ? " ex-static" : "")} ref={ref}>
      <div className="pd-wrap ex-stage">
        <div>
          <small>Project concept　 /　 Zest</small>
          <h2>{title}</h2>
          <div className="ex-controls">
            {stages.map(([name], i) => (
              <button
                type="button"
                key={name}
                onClick={() => select(i)}
                aria-label={name}
                aria-pressed={index === i}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          <div className="ex-script" key={index}>
            <h3>{stages[index][0]}</h3>
            <p>{stages[index][1]}</p>
          </div>
          {projects?.startsWith("/") && !projects.startsWith("//") && (
            <a className="ex-link" href={editing ? undefined : projects}>
              View our projects <ArrowUpRight />
            </a>
          )}
        </div>
        <div className="ex-art" key={manual ? index : 0}>
          <Art p={p} />
        </div>
      </div>
    </div>
  );
}
