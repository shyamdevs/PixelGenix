"use client";
import { useRef, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import marks from "./marks";
import "./chapters.css";
const clamp = (x) => Math.min(1, Math.max(0, x));
const range = (n) => Array.from({ length: n }, (_, i) => i);
const num = (i) => String(i + 1).padStart(2, "0");
// Only sample scroll position while the chapter intersects the viewport.
function useChapter(count, pinned = false) {
  const ref = useRef(),
    [selected, set] = useState(0);
  useEffect(() => {
    const node = ref.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      show = false,
      previous;
    const draw = () => {
      raf = 0;
      const r = node.getBoundingClientRect();
      const p = clamp(
        pinned && innerWidth > 900 && innerHeight >= 380
          ? (98 - r.top) / Math.max(1, r.height - innerHeight + 98)
          : (innerHeight * 0.65 - r.top) /
              (r.height * 0.83 + innerHeight * 0.4),
      );
      let frame = Math.min(count - 1, Math.floor(p * count));
      // Align the highlight with the visible list, excluding the section heading.
      if (!pinned && innerWidth > 900 && innerHeight >= 380 && innerHeight <= 760) {
        const items = node.querySelectorAll(".at-addresses > button, .at-rack > button");
        const center = (innerHeight + 98) / 2;
        let best = Infinity;
        items.forEach((item, i) => {
          const box = item.getBoundingClientRect();
          const distance = Math.abs(box.top + box.height / 2 - center);
          if (distance < best) {
            best = distance;
            frame = i;
          }
        });
      }
      node.style.setProperty("--at-p", reduce.matches ? 1 : p);
      if (
        previous !== frame &&
        !reduce.matches &&
        !node.matches(":focus-visible")
      ) {
        previous = frame;
        set(frame);
      }
    };
    function tick() {
      if (show && !raf) raf = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([e]) => {
      show = e.isIntersecting;
      if (show) tick();
    });
    io.observe(node);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [count, pinned]);
  return [ref, Math.min(selected, count - 1), set];
}
function Building({ x, y, w, h, kind, active }) {
  const side = w * 0.52;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="at-rise" style={{ "--lift": h + "px" }}>
        <path
          d={`M0 0l${-w} ${-side}v${-h}l${w} ${side}z`}
          fill={active ? "#ff7028" : "#347bea"}
        />
        <path
          d={`M0 0l${w} ${-side}v${-h}l${-w} ${side}z`}
          fill={active ? "#be401e" : "#103a8a"}
        />
        <g transform={`translate(0 ${-h})`}>
          <path
            d={`M0 0l${w} ${-side}l${-w} ${-side}l${-w} ${side}Z`}
            fill={active ? "#ffcf99" : "#d2edff"}
            stroke="#fff"
            strokeWidth="1.5"
          />
          <g transform={`translate(0 ${-side}) scale(1 .52) rotate(45)`}>
            {kind === 0 ? (
              <path
                d="M-6 -22h12v16h16V6H6v16H-6V6h-16V-6h16Z"
                fill="#ff493d"
              />
            ) : (
              <rect
                x={-w * 0.42}
                y={-w * 0.42}
                width={w * 0.84}
                height={w * 0.84}
                fill={active ? "#fc8b32" : "#72b4f7"}
                stroke="white"
                strokeWidth="2"
              />
            )}
          </g>
        </g>
        {[-1, 1].map((d) => (
          <g key={d} transform={`matrix(${d} -.52 0 1 0 0)`}>
            {range(Math.floor(h / 13)).map((i) => (
              <path
                key={i}
                d={`M4 ${8 + i * 13 - h}h${w - 8}`}
                stroke={i % 4 === 2 ? "#ffecac" : "#bbf5ff"}
                opacity={d === 1 ? 0.65 : 0.9}
                strokeDasharray={kind % 2 ? "6 3" : "19 2"}
                strokeWidth="5"
              />
            ))}
          </g>
        ))}
      </g>
    </g>
  );
}
const blocks = [
  [0, 190, 130],
  [-132, 255, 78],
  [132, 255, 94],
  [-264, 320, 108],
  [0, 320, 153],
  [264, 320, 87],
  [-132, 385, 71],
  [132, 385, 104],
  [0, 450, 66],
];
function District({ active, rows }) {
  return (
    <svg className="at-city" viewBox="-400 -40 800 560" aria-hidden="true">
      <defs>
        <linearGradient id="at-ground">
          <stop stopColor="#0e3985" />
          <stop offset="1" stopColor="#071a48" />
        </linearGradient>
      </defs>
      <path d="M-390 300L0 105 390 300V319L0 514 -390 319Z" fill="#092969" />
      <path
        d="M-390 300L0 105 390 300 0 495Z"
        fill="url(#at-ground)"
        stroke="#58abff"
        strokeWidth="2"
      />
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d} 1)`}>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 130} ${i * 65})`}>
              <path d="M-260 365L130 170" stroke="#041330" strokeWidth="23" />
              <path
                d="M-260 365L130 170"
                stroke="#81baff"
                strokeDasharray="8 7"
                opacity=".8"
              />
              <path
                className="at-car"
                d="M-255 368L135 173"
                stroke={i ? "#ff9652" : "white"}
                strokeDasharray="13 181"
                strokeLinecap="round"
                strokeWidth="5"
                style={{ animationDelay: d * 2 + i + "s" }}
              />
            </g>
          ))}
        </g>
      ))}
      {blocks.map(([x, y, h], i) => {
        const idx = i === 8 ? -1 : i;
        const lit = rows[active]?.symbol === idx;
        return (
          <g
            key={i}
            className="at-block"
            style={{ "--i": i, "--offset": lit ? "-16px" : "0px" }}
          >
            <path
              d={`M${x} ${y + 29}l-106 -53 106 -53 106 53Z`}
              fill={lit ? "#ff8028" : "#2f67a7"}
              stroke={lit ? "#ffd78b" : "#7ac9ff"}
              strokeWidth="2"
            />
            <Building x={x} y={y + 8} w={48} h={h} kind={idx} active={lit} />
            <Building
              x={x - 58}
              y={y - 12}
              w={26}
              h={h * 0.47}
              kind={1}
              active={lit}
            />
            <Building
              x={x + 58}
              y={y - 10}
              w={23}
              h={h * 0.31}
              kind={2}
              active={lit}
            />
            {lit && (
              <g className="at-pin" transform={`translate(${x} ${y - h - 46})`}>
                <circle r="23" fill="#fe7026" stroke="#fff" strokeWidth="3" />
                <text
                  y="6"
                  fontSize="16"
                  fill="white"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {num(active)}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
export function City({ rows, icons }) {
  const [ref, index, set] = useChapter(rows.length);
  const row = rows[index];
  return (
    <section ref={ref} className="at-industries">
      <header>
        <small>Industry expertise</small>
        <h2>
          Industries we <em>serve.</em>
        </h2>
      </header>
      <div className="at-district">
        <div className="at-map">
          <District active={index} rows={rows} />
          <div key={row.id} className="at-caption">
            <strong>{row.title}</strong>
            <p>{row.body}</p>
          </div>
        </div>
        <div className="at-addresses">
          {rows.map((r, i) => {
            const Icon = icons[r.symbol] || icons[0];
            return (
              <button
                type="button"
                key={r.id}
                aria-pressed={index === i}
                onClick={() => set(i)}
                onFocus={() => set(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") set(i);
                }}
              >
                <span>{num(i)}</span>
                <Icon />
                {r.title}
                <ArrowRight />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
function Spacecraft() {
  return (
    <svg viewBox="0 0 580 510" className="at-space" aria-hidden="true">
      <defs>
        <linearGradient id="at-steel">
          <stop stopColor="#5897e8" />
          <stop offset=".32" stopColor="#f9ffff" />
          <stop offset=".65" stopColor="#cceaff" />
          <stop offset="1" stopColor="#4573b1" />
        </linearGradient>
        <linearGradient id="at-heat">
          <stop stopColor="#cd3610" />
          <stop offset=".4" stopColor="#ffb253" />
          <stop offset="1" stopColor="#ff5012" />
        </linearGradient>
        <linearGradient id="at-fire" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".4" stopColor="#ffe48c" />
          <stop offset="1" stopColor="#ff562a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="at-earth" cx=".5" cy="1" r="1">
          <stop stopColor="#030e28" />
          <stop offset=".89" stopColor="#104797" />
          <stop offset=".98" stopColor="#3aaeff" />
          <stop offset="1" stopColor="#cffaff" />
        </radialGradient>
      </defs>
      <g className="at-stars">
        {range(100).map((i) => (
          <circle
            key={i}
            cx={(i * 113) % 580}
            cy={(i * i * 73) % 509}
            r={0.45 + (i % 3) * 0.5}
            fill="white"
            opacity={0.2 + (i % 8) * 0.09}
          />
        ))}
      </g>
      <g className="at-orbit">
        {[126, 177, 221].map((r, i) => (
          <circle
            key={r}
            cx="290"
            cy="245"
            r={r}
            fill="none"
            stroke="#8ac3ff"
            strokeOpacity=".45"
            strokeDasharray={i === 1 ? "4 7" : "1 0"}
          />
        ))}
        <circle cx="290" cy="24" r="6" fill="#ff773a" />
        <circle cx="113" cy="245" r="4" fill="#88dfff" />
      </g>
      <ellipse
        className="at-horizon"
        cx="290"
        cy="795"
        rx="625"
        ry="393"
        fill="url(#at-earth)"
      />
      <g className="at-launch">
        <g className="at-flame">
          <path
            d="M261 341Q241 402 290 485Q338 402 319 341Z"
            fill="url(#at-fire)"
          />
          <path d="M275 347L290 427 305 347Z" fill="white" />
        </g>
        <g className="at-engine">
          <path d="M267 307H313L323 352H257Z" fill="url(#at-steel)" />
          <path d="M255 350H325" stroke="#082c70" strokeWidth="8" />
        </g>
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(290 0) scale(${d} 1)`}>
            <g className="at-booster">
              <path d="M34 238Q88 260 93 365L34 311Z" fill="url(#at-heat)" />
              <path d="M41 265L84 346 41 304Z" fill="#c93612" />
            </g>
          </g>
        ))}
        <g className="at-body">
          <path
            d="M249 158H331Q350 222 329 315Q290 329 251 315Q230 222 249 158"
            fill="url(#at-steel)"
          />
          <path
            d="M248 298Q290 310 332 298L329 318Q290 331 251 318Z"
            fill="#1653bc"
          />
          <circle
            cx="290"
            cy="212"
            r="33"
            fill="#eaf9ff"
            stroke="#5482c1"
            strokeWidth="4"
          />
          <circle cx="290" cy="212" r="26" fill="#052555" />
          <path
            d="M271 214Q271 194 294 193"
            fill="none"
            stroke="#6dcaff"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <text
            x="290"
            y="275"
            fontWeight="900"
            textAnchor="middle"
            fill="#0a3f90"
            fontSize="15"
          >
            PG—01
          </text>
        </g>
        <g className="at-nose">
          <path
            d="M249 159Q254 110 290 58Q324 104 331 159Q290 173 249 159"
            fill="url(#at-heat)"
          />
          <path
            d="M266 131L280 97"
            stroke="#fff5d7"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
export function Journey({ stages }) {
  const [ref, index, set] = useChapter(stages.length, true);
  function choose(i) {
    set(i);
    if (
      matchMedia(
        "(min-width: 901px) and (min-height: 380px) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      const r = ref.current.getBoundingClientRect();
      window.scrollTo({
        top:
          scrollY +
          r.top -
          98 +
          ((i + 0.5) / stages.length) * (r.height - innerHeight + 98),
        behavior: "instant",
      });
    }
  }
  return (
    <section ref={ref} className="at-process" data-step={index}>
      <div className="at-frame">
        <div className="at-scene">
          <div>
            <small>Our development process</small>
            <h2>
              From First Idea
              <br /> to <em>Final Launch.</em>
            </h2>
            <div className="at-instruction" key={index}>
              <strong>
                {num(index)} / {stages[index][0]}
              </strong>
              <p>{stages[index][1]}</p>
            </div>
          </div>
          <Spacecraft />
        </div>
        <ol>
          {stages.map(([title, desc], i) => (
            <li key={title} data-on={i <= index}>
              <button
                type="button"
                aria-pressed={i === index}
                onClick={() => choose(i)}
              >
                <b>{num(i)}</b>
                {title}
              </button>
              <p>{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function Logo({ item }) {
  const mark = marks[item.title];
  return (
    <i>
      {item.image ? (
        <img loading="lazy" src={item.image} alt="" />
      ) : Array.isArray(mark) ? (
        <svg viewBox="0 0 24 24" fill={mark[1]} fillRule="evenodd">
          <path d={mark[0]} />
        </svg>
      ) : (
        item.title[0]
      )}
    </i>
  );
}
export function Toolkit({ groups, tools }) {
  const [ref, index, set] = useChapter(groups.length);
  const count = groups.length;
  return (
    <section ref={ref} className="at-kit">
      <header>
        <small>Our toolkit</small>
        <h2>
          Technologies we
          <br />
          <em>work with.</em>
        </h2>
      </header>
      <div className="at-bench">
        <div className="at-dial">
          <div
            className="at-wheel"
            style={{ "--angle": (-index * 360) / count + "deg" }}
          >
            {groups.map((g, i) => (
              <button
                type="button"
                key={g}
                aria-pressed={i === index}
                onClick={() => set(i)}
                style={{ "--pos": (i * 360) / count + "deg" }}
              >
                <Logo item={tools.find((t) => t.category === g)} />
                <span>{g}</span>
              </button>
            ))}
          </div>
          <div className="at-hub">
            <span>
              {num(index)} / {num(count - 1)}
            </span>
            <strong key={index}>{groups[index]}</strong>
            <div>
              <button
                type="button"
                aria-label="Previous category"
                onClick={() => set((index + count - 1) % count)}
              >
                <ArrowLeft />
              </button>
              <button
                type="button"
                aria-label="Next category"
                onClick={() => set((index + 1) % count)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </div>
        <div className="at-rack">
          {groups.map((g, i) => (
            <button
              type="button"
              key={g}
              aria-pressed={index === i}
              onClick={() => set(i)}
              onFocus={() => set(i)}
            >
              <span>{g}</span>
              <div>
                {tools
                  .filter((t) => t.category === g)
                  .map((t) => (
                    <b key={t.id}>
                      <Logo item={t} />
                      {t.title}
                    </b>
                  ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
