"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./story.css";
const number = (i) => String(i + 1).padStart(2, "0");
const labels = [
  "Customize a pair",
  "Place an order",
  "Prepare the shipment",
  "Validate the order",
  "Update stock",
  "Send tracking details",
];
const poses = [
  [293, 299, 1.04, -14],
  [196, 268, 0.73, -12],
  [132, 224, 0.31, 0],
  [82, 99, 0.19, 0],
  [113, 231, 0.18, 0],
  [460, 135, 0.29, -9],
];
function Shoe() {
  return (
    <g transform="translate(-190 -93)">
      <path
        fill="#142436"
        d="M16 131L338 125L368 142L365 157Q322 193 212 177L165 163L148 170L49 169L15 156Z"
      />
      <path
        fill="#fffaf0"
        stroke="#142436"
        strokeWidth="3"
        d="M24 106L366 128Q382 152 345 161C281 180 227 167 180 156S68 172 13 147Q5 138 24 106Z"
      />
      <path
        fill="#e0daca"
        d="M18 136Q100 151 141 144T249 157Q300 166 362 148Q327 171 260 165L167 151L69 155L19 143Z"
      />
      <path
        fill="#ff5828"
        stroke="#142436"
        strokeWidth="3"
        d="M22 123L35 40Q36 23 46 21Q84 71 132 40L178 8L212 37Q256 80 317 91Q358 95 367 131Q311 157 230 142L160 131Q70 143 22 123Z"
      />
      <path fill="#ffaf5a" d="M35 73L44 35Q84 87 155 36L245 94L194 125L82 111Z" />
      <path d="M39 45Q80 95 146 48L201 77L160 97L93 72L46 83Z" fill="#ff6a29" />
      <path fill="#0e2741" d="M24 115L30 85L72 75L119 107L75 95L48 114ZM139 43L181 9L236 60L221 72Z" />
      <path fill="#fff6d9" d="M70 120L175 65L199 81L125 121L158 100ZM157 121L210 91L237 97L198 124Z" />
      <path fill="#d63811" d="M234 137L270 99L337 104L359 128L319 118L264 129Z" />
      <path
        fill="none"
        stroke="#ffefcc"
        strokeWidth="7"
        strokeLinecap="round"
        d="M159 43l29 -13M178 55l26 -12M199 66l21 -11M219 77l18 -10M238 86l16 -9"
      />
      <path
        fill="none"
        stroke="#19293b"
        strokeWidth="2"
        strokeDasharray="4 4"
        d="M40 104L87 115L114 133M256 134L284 109L351 119"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} stroke="#122439" strokeWidth="3" d={"M" + (236 + i * 15) + " 169l-4 9"} />
      ))}
    </g>
  );
}
function Demo({ step, row }) {
  const n = Number(/^svc-([0-5])$/.exec(row.id)?.[1] ?? -1);
  const [x, y, s, a] = poses[n] || [0, 0, 0, 0];
  const custom = n < 0 || row.image?.url;
  return (
    <div className="sc-demo" aria-hidden="true">
      <svg
        viewBox="0 0 620 500"
        style={{
          background: custom
            ? "#ebf2ff"
            : ["#163bdf", "#fff9ef", "#f6f3ef", "#091933", "#f9fbff", "#ffde98"][n],
        }}
      >
        <g key={row.id} className="sc-slide">
          {custom ? (
            <>
              <text x="38" y="75" fontSize="24">
                PixelGenix / {number(step)}
              </text>
              {row.image?.url ? (
                <image
                  href={row.image.url}
                  x="30"
                  y="100"
                  width="560"
                  height="360"
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <text x="310" textAnchor="middle" y="330" fontSize="184" fill="#1552e6" fontWeight="800">
                  {"</>"}
                </text>
              )}
            </>
          ) : n === 0 ? (
            <g fill="white">
              <text x="32" y="48" fontSize="19" fontWeight="700">
                PACE / Custom fit
              </text>
              <text x="585" y="48" textAnchor="end" fontSize="16">
                01 — Colour
              </text>
              <text x="21" y="223" fontSize="190" letterSpacing="-14" fontWeight="900" fontStyle="italic">
                PACE
              </text>
              <ellipse cx="306" cy="410" rx="184" ry="12" fill="#091889" opacity=".65" />
              {["#ff5828", "#8adeae", "#faeec8"].map((color, i) => (
                <circle key={i} cx={43 + i * 42} cy="461" r="14" fill={color} />
              ))}
              <circle
                className="sc-select"
                cx="43"
                cy="461"
                r="18"
                stroke="white"
                strokeWidth="2"
                fill="none"
              />
              <text x="585" y="468" textAnchor="end" fontSize="18">
                Burnt orange
              </text>
            </g>
          ) : n === 1 ? (
            <g>
              <text x="28" y="58" fontSize="38" fontStyle="italic" fontWeight="900">
                PACE
              </text>
              <text x="583" y="55" fontSize="17" textAnchor="end">
                Basket (1)
              </text>
              <path d="M24 80H596" stroke="#162438" />
              <rect x="24" y="103" width="335" height="368" rx="10" fill="#ffe5b4" />
              <text x="384" y="166" fontSize="32" fontWeight="800">
                Runner 01
              </text>
              <text x="384" y="201" fontSize="19">
                Burnt orange
              </text>
              <text x="384" y="258" fontSize="16">
                UK size
              </text>
              {[7, 8, 9].map((k, i) => (
                <g key={i}>
                  <rect
                    x={384 + i * 68}
                    y="276"
                    width="56"
                    height="42"
                    rx="5"
                    fill={i === 1 ? "#172438" : "none"}
                    stroke="#172438"
                  />
                  <text
                    x={412 + i * 68}
                    y="304"
                    fontSize="18"
                    textAnchor="middle"
                    fill={i === 1 ? "white" : "#172438"}
                  >
                    {k}
                  </text>
                </g>
              ))}
              <rect x="384" y="350" width="200" height="54" rx="27" fill="#173bdf" />
              <text x="484" y="384" textAnchor="middle" fill="white" fontWeight="700" fontSize="19">
                Place order
              </text>
              <path
                className="sc-pointer"
                d="M535 380l4 39 10 -12 10 17 7 -5 -10 -16 16 -2Z"
                fill="#142438"
                stroke="white"
                strokeWidth="3"
              />
            </g>
          ) : n === 2 ? (
            <g>
              <rect width="620" height="60" fill="#162438" />
              <text x="28" y="38" fill="white" fontSize="20">
                Dispatch / Packing desk
              </text>
              <text x="32" y="127" fontSize="36" fontWeight="800">
                Order #1048
              </text>
              <rect x="30" y="159" width="560" height="125" fill="white" rx="12" />
              <text x="225" y="217" fontWeight="700" fontSize="24">
                Runner 01
              </text>
              <text x="225" y="247" fontSize="18">
                UK 8 · Burnt orange
              </text>
              <text x="537" y="230" fontSize="22">
                ×1
              </text>
              <g className="sc-ticket">
                <rect x="30" y="306" width="560" height="160" fill="#fff" />
                <text x="55" y="346" fontSize="17">
                  PACKING SLIP / 1048
                </text>
                {Array.from({ length: 60 }, (_, i) => (
                  <rect key={i} x={55 + i * 5} y="367" height="65" width={1 + ((i * i) % 4)} fill="#102137" />
                ))}
                <g className="sc-stamp">
                  <rect
                    x="391"
                    y="358"
                    width="165"
                    height="57"
                    rx="5"
                    stroke="#1645dd"
                    strokeWidth="4"
                    fill="none"
                  />
                  <text x="473" y="397" fontSize="30" textAnchor="middle" fill="#1645dd" fontWeight="800">
                    PACKED
                  </text>
                </g>
              </g>
            </g>
          ) : n === 3 ? (
            <g fill="white">
              <text x="34" y="45" fontSize="16">
                PACE / Order API
              </text>
              <text x="134" y="106" fontSize="24" fontWeight="700">
                #1048 / Runner 01
              </text>
              {[
                "POST  /orders/1048/confirm",
                "{",
                '  "size": 8,',
                '  "quantity": 1,',
                '  "packed": true',
                "}",
                "200 OK   •   Order confirmed",
              ].map((line, i) => (
                <text
                  key={i}
                  x={i >= 2 && i <= 4 ? 74 : 38}
                  y={185 + 43 * i}
                  style={{ animationDelay: i * 0.125 + "s" }}
                  className="sc-code"
                  fontFamily="monospace"
                  fontSize="23"
                  fill={i === 6 ? "#7cf5c2" : i === 0 ? "#ffa96e" : "#c1deff"}
                >
                  {line}
                </text>
              ))}
            </g>
          ) : n === 4 ? (
            <g>
              <text x="36" y="75" fontSize="36" fontWeight="800">
                Live inventory
              </text>
              {["Product", "Size", "In stock"].map((t, i) => (
                <text key={i} x={[40, 356, 467][i]} y="157" fontSize="18">
                  {t}
                </text>
              ))}
              {[8, 9, 10].map((k, i) => (
                <g key={i} transform={"translate(0 " + i * 85 + ")"}>
                  <rect x="26" y="191" width="568" height="76" rx="9" fill={i ? "#ecf2fa" : "#d2e4ff"} />
                  <text x="169" y="239" fontSize="22" fontWeight="700">
                    Runner 01
                  </text>
                  <text x="360" y="239" fontSize="20">
                    {k}
                  </text>
                  <text x="487" y="239" fontSize="24" className={i ? "" : "sc-count"}>
                    {[23, 16, 11][i]}
                  </text>
                </g>
              ))}
              <text x="488" y="239" fontSize="24" className="sc-old">
                24
              </text>
              <text x="36" y="470" fontSize="18" fill="#184bd8">
                1 pair reserved for order #1048
              </text>
            </g>
          ) : (
            <g>
              <text x="32" y="64" fontSize="34" fontWeight="800">
                Out for delivery
              </text>
              <g stroke="#fff3d5" strokeWidth="22" fill="none">
                <path d="M-20 145L635 373M88 514L260 73M358 507L530 64M-20 249L614 474M-10 448L602 204" />
              </g>
              <path
                className="sc-route"
                d="M110 303L175 326L230 226L382 278L460 135"
                fill="none"
                stroke="#143ddb"
                strokeWidth="8"
                strokeLinejoin="round"
                pathLength="1"
              />
              <circle cx="110" cy="303" r="13" fill="#143ddb" />
              <rect x="30" y="382" width="560" height="87" rx="15" fill="white" />
              <text x="57" y="435" fontSize="22" fontWeight="700">
                Tracking link sent
              </text>
              <text x="551" y="434" textAnchor="end" fontSize="19">
                #1048
              </text>
            </g>
          )}
        </g>
        <g
          style={{
            transform:
              "translate(" + x + "px," + y + "px) rotate(" + a + "deg) scale(" + (custom ? 0 : s) + ")",
          }}
          className="sc-shoe"
        >
          <Shoe />
        </g>
      </svg>
      <div className="sc-note">
        <span>DEMO / {number(step)}</span>
        {custom ? row.title : labels[n]}
      </div>
    </div>
  );
}
export default function ServiceStory({ items, editing }) {
  const ref = useRef(null),
    [step, change] = useState(0);
  const current = Math.min(items.length - 1, step);
  useEffect(() => {
    if (editing) return;
    const el = ref.current,
      stage = el.firstElementChild,
      rows = [...el.querySelectorAll("article")];
    let raf = 0;
    function read() {
      raf = 0;
      const box = stage.getBoundingClientRect(),
        line = innerWidth <= 760 ? Math.min(innerHeight * 0.78, box.bottom + 115) : innerHeight * 0.55;
      const scores = rows.map((row) => {
        const b = row.getBoundingClientRect();
        return Math.abs((b.top + b.bottom) / 2 - line);
      });
      change(scores.indexOf(Math.min(...scores)));
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(read);
    }
    const o = new ResizeObserver(tick);
    o.observe(el);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    tick();
    return () => {
      o.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, [editing, items.length]);
  function go(i) {
    const el = ref.current,
      card = el.querySelectorAll("article")[i],
      h = el.firstElementChild.offsetHeight;
    const line = innerWidth <= 760 ? Math.min(innerHeight * 0.78, h + 197) : innerHeight * 0.55;
    const top = card.getBoundingClientRect().top + scrollY + card.offsetHeight / 2 - line;
    if (window.lenis?.scrollTo && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      window.lenis.scrollTo(top, { duration: 0.72 });
    else
      window.scrollTo({
        top,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
  }
  return (
    <div ref={ref} className="sc-story">
      <div className="sc-stage">
        <Demo step={current} row={items[current]} />
        {!editing && items.length > 1 && (
          <div className="sc-nav">
            <button
              type="button"
              aria-label="Previous service"
              disabled={!current}
              onClick={() => go(current - 1)}
            >
              <ArrowLeft />
            </button>
            <div>
              <span style={{ width: (100 * (current + 1)) / items.length + "%" }} />
            </div>
            <button
              type="button"
              aria-label="Next service"
              disabled={current === items.length - 1}
              onClick={() => go(current + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <div className="sc-list">
        {items.map((row, i) => (
          <article key={row.id} data-active={i === current}>
            <small>
              {number(i)} / {number(items.length - 1)}
            </small>
            <h3>{row.title}</h3>
            <p>{row.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
