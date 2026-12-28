"use client";
import { useEffect, useId, useRef, useState } from "react";

// Each line is a continuous pen stroke. A leading + selects the accent ink.
const sheets = [
  [
    /app|mobile/i,
    [
      "M230 158 Q213 160 214 184 L219 395 Q218 414 239 414 L355 411 Q374 410 372 389 L370 173 Q370 152 348 155 L228 158",
      "M268 173 l42 -1",
      "M240 212 l105 -4 1 72 -106 3z",
      "M241 310l95 -4 M243 330l62 -1",
      "M276 395l35 -1",
      "+M257 265l23 -28 18 15 22 -24 16 34z",
      "+M250 361l75 -2",
    ],
  ],
  [
    /automation|bot/i,
    [
      "M197 226 Q182 321 199 343 T377 347 Q408 346 401 233 Q403 203 375 204 L222 207Q198 207 197 228",
      "M289 202l-1 -33",
      "M287 170a14 14 0 1 1 2 0",
      "M190 254 Q151 240 158 294 Q159 312 190 309",
      "M403 249Q439 236 437 292Q436 308 405 304",
      "M254 257l1 21 M340 255l-1 21",
      "+M268 301q29 34 61 -2",
      "+M409 172l15 -24 M429 183l24 -9",
    ],
  ],
  [
    /graphic|brand|design/i,
    [
      "M295 160 L207 299 Q240 324 248 375 L346 374 Q358 317 391 299 L296 161",
      "M296 168l1 98",
      "M298 268a16 16 0 1 0 1 0",
      "M236 389l122 -2",
      "+M155 265 Q294 37 446 261",
      "+M148 258h15v16h-15z M438 251h15v15h-15z",
    ],
  ],
  [
    /video|edit/i,
    [
      "M175 245l247 -2 1 140 -247 5z",
      "M174 243l-12 -41 237 -57 11 43z",
      "M200 191l35 33 M262 177l34 32 M325 162l32 34",
      "+M206 244l29 37 M276 244l24 36 M348 244l32 34",
      "+M174 283l247 -4",
      "+M278 302l46 26 -44 28z",
    ],
  ],
  [
    /data|analy/i,
    [
      "M174 182l-1 197 271 -3",
      "M204 373l1 -70 38 -2 1 72",
      "M280 374l-1 -111 41 -3 2 112",
      "M355 373l2 -148 39 -1 2 147",
      "+M185 264l81 -72 54 22 94 -68",
      "+M376 147l43 -4 -5 39",
    ],
  ],
  [
    /program|software/i,
    [
      "M168 199l256 -6 3 166 -256 4z",
      "M169 363l-34 30 321 -4 -29 -31",
      "+M250 241l-44 38 47 30",
      "+M344 237l44 34 -43 37",
      "+M314 223l-34 103",
    ],
  ],
  [
    /crm/i,
    [
      "M296 198c-60 3 -55 92 3 89 59 -1 56 -94 -3 -89",
      "M211 365Q217 298 296 301T385 362L211 365",
      "M223 229c-66 -49 -103 69 -17 60 M189 303q-42 5 -40 51l43 -1",
      "M375 228c64 -45 95 64 12 59 M405 301q42 10 41 49l-44 1",
      "+M270 161l18 12 32 -31",
    ],
  ],
  [
    /security|network/i,
    [
      "M294 155 Q341 194 409 197 Q426 336 300 407 Q174 350 184 202 Q259 187 294 155",
      "M294 184 Q343 213 386 216 Q395 327 300 379 Q205 333 207 220 Q255 211 295 183",
      "+M245 272l40 38 66 -74",
    ],
  ],
  [
    /ivr|whats|voice/i,
    [
      "M168 191 Q161 163 203 166 L394 162 Q433 159 431 196 L431 313 Q430 345 397 342 L280 344 L211 401 L222 346 Q162 358 166 313L168 191",
      "+M201 258l39 1 17 -40 29 80 27 -105 24 89 16 -30 44 1",
    ],
  ],
  [
    /cloud|hosting/i,
    [
      "M238 318C100 334 122 201 217 218 C233 119 383 120 392 231 C473 207 488 316 388 316 L355 316",
      "M308 377l-2 -127",
      "M261 285l44 -43 47 42",
      "+M229 362l-1 32 155 -3 -2 -34",
    ],
  ],
  [
    /game/i,
    [
      "M228 211Q179 209 160 328T247 332L350 331Q466 442 431 302T355 210L226 211",
      "M216 242v64 M185 274l60 -2",
      "+M356 285a12 12 0 1 0 1 0 M387 247a12 12 0 1 0 1 0",
      "+M298 209Q334 165 271 161",
    ],
  ],
  [
    /erp/i,
    [
      "M300 152l124 62 -125 67 -128 -63z",
      "M171 218l6 126 124 62 120 -66 3 -126",
      "M300 283l1 120",
      "+M234 186l129 62 -2 49",
      "+M201 329l36 17",
    ],
  ],
  [
    /.*/,
    [
      "M156 187 Q153 175 175 176 L427 171 Q444 171 444 190 L446 355 Q446 371 429 371 L173 377 Q156 377 158 357 L156 187",
      "M159 214l284 -4",
      "M180 196h1 M199 195h1 M218 194h1",
      "M182 243l93 -1 -1 92 -92 2z",
      "M305 246l107 -2 M306 269l73 -1 M307 292l48 -1",
      "+M189 322l27 -37 17 18 14 -22 22 37",
      "+M310 324l66 -1",
      "+M391 310l10 54 10 -19 20 -5z",
    ],
  ],
];
function Hand() {
  return (
    <g
      stroke="#142f5e"
      strokeWidth="3.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        fill="#e49562"
        d="M101 -62Q75 -32 94 -15Q89 4 113 10Q131 30 157 20L197 31 222 -36 155 -94Z"
      />
      <path d="M95 -15l28 -27 M113 10l24 -32" fill="none" />
      <g transform="rotate(-48)">
        <path
          d="M0 0L36 -13H215Q233 -11 232 0Q232 12 215 13H36Z"
          fill="#ffd89a"
        />
        <path d="M0 0L11 -4 12 4Z" fill="#142f5e" />
        <path fill="#ff782d" d="M36 -13H198V13H36Q43 6 35 1Q43 -7 36 -13" />
        <path stroke="#ffc360" strokeWidth="6" d="M45 -7H192" />
        <path fill="#ff8b83" d="M201 -13H222Q236 -13 236 0T222 13H201Z" />
        <path fill="#bfdbf5" d="M187 -14H211V14H187Z" />
        <path d="M194 -10V10M203 -10V10" strokeWidth="2" />
      </g>
      <path
        fill="#ffc18d"
        d="M201 22 Q168 8 150 9 Q124 8 127 -10 L139 -39 L100 -58 Q90 -31 68 -24 Q46 -19 43 -34 Q41 -43 55 -60 L71 -89 Q79 -102 98 -102 L153 -96 Q172 -93 189 -72L229 -37Z"
      />
      <path
        d="M146 -30Q123 -25 107 -38L85 -54Q75 -49 64 -49Q52 -49 49 -60Q46 -76 65 -80L99 -86Q115 -86 140 -69L154 -64"
        fill="#ffc18d"
      />
      <path
        d="M50 -60Q65 -58 69 -68L68 -79Q45 -77 50 -60Z"
        fill="#ffe1c8"
        strokeWidth="2"
      />
      <path
        d="M94 -77Q78 -73 72 -54M152 -79l19 14"
        fill="none"
        stroke="#e89968"
        strokeWidth="3"
      />
      <path d="M194 33L217 -53 252 -43 226 42Z" fill="#fff" />
      <path d="M211 46L236 -58 312 -40 286 65Z" fill="#1966d9" />
      <path d="M228 38L249 -45" stroke="#7fc9ff" strokeWidth="5" />
      <circle cx="247" cy="26" r="6" fill="#fff" />
    </g>
  );
}
const ease = (t) => t * t * (3 - 2 * t);
export default function Kinetic({ items, step, change, editing }) {
  const [replay, restart] = useState(0);
  const active = items[step % items.length],
    lines = sheets.find(([re]) =>
      re.test((active?.href || "") + " " + (active?.name || "")),
    )[1];
  const root = useRef(null),
    drag = useRef(null),
    first = useRef(null),
    id = useId().replaceAll(":", "");
  useEffect(() => {
    const svg = root.current,
      hand = svg.querySelector(".sk-hand"),
      ink = svg.closest(".pd-intro")?.querySelector(".pd-lead em path"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    const strokes = Array.from(svg.querySelectorAll(".sk-ink path")),
      intro = first.current !== replay;
    const sequence = strokes.map((path) => ({
      path,
      length: path.getTotalLength(),
    }));
    let raf, start;
    const total = sequence.reduce((sum, s) => sum + s.length, 0);
    const length = ink?.getTotalLength() || 1;
    function show(path, n) {
      const size = path === ink ? length : 1;
      path.style.strokeDasharray = String(size);
      path.style.strokeDashoffset = String((1 - n) * size);
    }
    function draw(time) {
      if (start == null) start = time;
      const still = editing || mq.matches;
      let t = still ? 10000 : time - start;
      const pos = (x, y, r = 0) =>
        hand.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${r}) scale(.81)`,
        );
      let last = { x: 143, y: 135 };
      const signature = intro && ink && innerWidth > 919 && !still;
      if (signature) {
        const m = svg.getScreenCTM(),
          screen = ink.getScreenCTM();
        const u = Math.min(1, Math.max(0, (t - 120) / 840));
        show(ink, u);
        if (t < 1250 && m && screen) {
          const pt = ink.getPointAtLength(ink.getTotalLength() * ease(u));
          show(ink, ease(u));
          last = pt.matrixTransform(screen).matrixTransform(m.inverse());
        }
        if (t < 960) {
          pos(last.x, last.y, 4 * Math.sin(u * 6));
          sequence.forEach(({ path }) => show(path, 0));
          raf = requestAnimationFrame(draw);
          return;
        }
        first.current = replay;
        t -= 960;
      } else if (ink) show(ink, 1);
      let placed = false;
      for (const [i, { path, length }] of sequence.entries()) {
        const from = path.getPointAtLength(0),
          lift = i ? 95 : 290,
          duration = 130 + (length / total) * 1430;
        const fraction = Math.min(1, Math.max(0, (t - lift) / duration)),
          p = 0.67 * fraction + 0.33 * ease(fraction);
        show(path, p);
        if (!placed && t < lift + duration) {
          if (t < lift) {
            const u = ease(t / lift);
            pos(
              last.x + (from.x - last.x) * u,
              last.y +
                (from.y - last.y) * u -
                Math.sin(Math.PI * u) * (i ? 14 : 86),
              -9 * Math.sin(u * Math.PI),
            );
          } else {
            const tip = path.getPointAtLength(length * p);
            pos(tip.x, tip.y, Math.sin(time / 186) * 4 + (tip.x - 300) * 0.025);
          }
          placed = true;
        }
        last = path.getPointAtLength(length);
        t -= lift + duration;
      }
      if (!placed) {
        first.current = replay;
        const u = ease(Math.min(1, t / 500));
        pos(
          last.x + (432 - last.x) * u,
          last.y + (401 - last.y) * u - 42 * Math.sin(Math.PI * u),
          11 * u,
        );
      }
      if (!still && (placed || t < 500)) raf = requestAnimationFrame(draw);
    }
    function play() {
      cancelAnimationFrame(raf);
      start = null;
      draw(performance.now());
    }
    play();
    mq.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", play);
      if (ink) {
        ink.style.strokeDasharray = "none";
        ink.style.strokeDashoffset = 0;
      }
    };
  }, [step, editing, lines, replay]);
  return (
    <div
      className="pg-sketch"
      aria-hidden="true"
      onPointerDown={(e) => {
        if (editing) return;
        drag.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => (drag.current = null)}
      onPointerUp={(e) => {
        const x = drag.current;
        drag.current = null;
        if (x == null || !items.length) return;
        const dx = e.clientX - x;
        if (Math.abs(dx) < 6) restart((n) => n + 1);
        else if (Math.abs(dx) > 28)
          change((step + (dx > 0 ? -1 : 1) + items.length) % items.length);
      }}
    >
      <style>{`
.pd-intro:has(.pg-sketch) .pd-show{z-index:2}
.pd-intro:has(.pg-sketch) .pd-lead em svg{animation:none;stroke-dasharray:none}
.pg-sketch{width:min(100%,76svh,740px);cursor:grab;touch-action:pan-y;position:relative}
.pg-sketch>svg{display:block;overflow:visible;width:100%;pointer-events:none}
.pg-sketch .sk-book{transform-origin:300px 270px;transform:rotate(calc(-5deg + 5deg * var(--roll,0))) translate(calc(9px * var(--x,0)),calc(8px * var(--y,0)));transition:transform .35s}
.pg-sketch .sk-flip{transform-origin:280px 60px;animation:skflip .4s cubic-bezier(.19,.8,.25,1)}
@keyframes skflip{from{opacity:0;transform:translateY(-18px) skewX(-8deg) scaleY(.75)}}
@media(max-width:919px){.pg-sketch{width:min(86%,48svh,425px)}}
@media(prefers-reduced-motion:reduce){.pg-sketch .sk-flip{animation:none}}
`}</style>
      <svg viewBox="0 0 600 550">
        <defs>
          <pattern
            id={"grid" + id}
            width="21"
            height="21"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 21V0H21"
              fill="none"
              stroke="#d8e6f1"
              strokeWidth="1.3"
            />
          </pattern>
          <linearGradient id={"paper" + id} x2="0" y2="1">
            <stop stopColor="#fff4d9" />
            <stop offset=".09" stopColor="#fffffc" />
            <stop offset="1" stopColor="#fffdf5" />
          </linearGradient>
        </defs>
        <g ref={root} className="sk-book">
          <g transform="rotate(13 290 280)">
            <rect
              x="76"
              y="65"
              width="441"
              height="420"
              rx="24"
              fill="#2156bc"
            />
            <rect
              x="86"
              y="60"
              width="430"
              height="413"
              rx="18"
              fill="#73bcff"
            />
          </g>
          <rect
            x="68"
            y="65"
            width="454"
            height="430"
            rx="24"
            fill="#103976"
            opacity=".13"
          />
          <rect
            x="73"
            y="55"
            width="448"
            height="424"
            rx="20"
            stroke="#173e71"
            strokeWidth="4"
            fill="#ffc35c"
          />
          <rect
            x="75"
            y="48"
            width="444"
            height="421"
            rx="18"
            stroke="#173e71"
            strokeWidth="3"
            fill="#ecdfc3"
          />
          <g className="sk-flip" key={step + "-" + replay}>
            <rect
              x="75"
              y="40"
              width="444"
              height="420"
              rx="18"
              fill={"url(#paper" + id + ")"}
              stroke="#173e71"
              strokeWidth="3"
            />
            <path d="M85 95H509V442H85Z" fill={"url(#grid" + id + ")"} />
            <path d="M118 88V454" stroke="#ffb7a0" strokeWidth="2" />
            <text
              x="144"
              y="119"
              fontFamily="monospace"
              fontSize="14"
              fontWeight="bold"
              letterSpacing="2"
              fill="#2969ac"
            >
              PIXELGENIX / IDEA {active?.n || "01"}
            </text>
            <path
              d="M401 116l9 7 18 -19M435 116l9 7 18 -19"
              stroke="#ff712b"
              strokeWidth="4"
              fill="none"
            />
            <g
              className="sk-ink"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              {lines.map((d, i) => (
                <path
                  key={i}
                  pathLength="1"
                  d={d.replace("+", "")}
                  stroke={d.startsWith("+") ? "#ff712a" : "#134b9f"}
                />
              ))}
            </g>
          </g>
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} transform={"translate(" + (115 + i * 36) + " 59)"}>
              <circle r="7" fill="#153768" />
              <path
                d="M0 0C-16 -55 9 -48 7 -21"
                fill="none"
                stroke="#133662"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M0 -4Q-9 -31 -2 -35"
                stroke="white"
                strokeWidth="2"
                fill="none"
              />
            </g>
          ))}
          <g transform="translate(78 380) rotate(14)">
            <rect
              x="-44"
              y="-19"
              width="93"
              height="93"
              rx="2"
              fill="#ffcd52"
            />
            <path d="M-40 68Q16 77 49 44L33 74Z" fill="#ffac3c" />
            <path
              d="M-24 17q-1 12 11 12t10 -11M12 16q1 11 10 10t9 -12M-17 39q17 21 37 -2"
              stroke="#123867"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </g>
          <path
            d="M539 68l12 -28 M551 81l33 -14 M546 95l20 4"
            stroke="#ff7738"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <g className="sk-hand" transform="translate(432 401) scale(.81)">
            <Hand />
          </g>
        </g>
      </svg>
    </div>
  );
}
