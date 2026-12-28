"use client";
import { useEffect, useRef, useId } from "react";
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => x * x * (3 - 2 * x);
const sequence = [0, 1, 2, 5, 4, 3];
const loc = (i) => [99 + 141 * (i % 3), 159 + 117 * Math.floor(i / 3)];
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const colors = {
  alloy: ["#fff", "#e7ecf1", "#dce1e8", "#f6f9fe", "#c3cdda"],
  edge: ["#fafcff", "#a6b1c0", "#53647a"],
  lip: ["#596478", "#fff"],
  slot: ["#020815", "#182332", "#354454"],
  steel: ["#b0bed0", "#fff", "#9caabe", "#e9f3ff", "#8591a4"],
  orange: ["#ae3503", "#ff751a", "#ffad59", "#ff7515", "#f65102", "#a62a02"],
  blue: ["#02143c", "#0c4ebb", "#398bff", "#1357d4", "#00225a"],
  glass: ["#9fb7c4", "#f3fdff", "#9dabb9", "#d8e6ef", "#84939f"],
  brass: ["#875623", "#ffdd84", "#ad722f"],
};
function Wire({ blue = false, refEl, d }) {
  return (
    <g ref={refEl} fill="none" strokeLinecap="round">
      {[
        ["#01153538", 29, 3, 8],
        ["#01153539", 24, 1, 5],
        [blue ? "#031c53" : "#9a2904", 21, 0, 0],
        [blue ? "#0853c8" : "#fc5804", 17, -1, -1],
        [blue ? "#2468ee" : "#ff7913", 12, -2, -3],
        [blue ? "#478efa" : "#ffa044", 6, -2, -5],
        ["#ffffff68", 2, -2, -6],
      ].map(([s, w, x, y], i) => (
        <path key={i} d={d} stroke={s} strokeWidth={w} transform={"translate(" + x + " " + y + ")"} />
      ))}
      <path d={d} className="pb-pulse" pathLength="1" strokeWidth="3" stroke="#fff6b4" />
    </g>
  );
}
function Plug({ fill, blue = false }) {
  const tone = fill(blue ? "blue" : "orange");
  return (
    <>
      <rect x="-28" y="-34" width="56" height="60" rx="5" stroke="#778893" fill={fill("glass")} />
      {seq(8, (i) => (
        <rect key={i} x={-23 + i * 6} y="-32" width="4" height="25" rx="1" fill={fill("brass")} />
      ))}
      <rect x="-23" y="-7" width="46" height="14" fill="#d6f5ff99" stroke="white" />
      <rect x="-31" y="1" width="62" height="43" rx="6" fill={tone} />
      <path d="M-30 34H30L14 69H-14Z" fill={tone} />
      {seq(6, (i) => (
        <rect
          key={i}
          x={-20 + i}
          y={51 + i * 6}
          width={40 - 2 * i}
          height="5"
          rx="2"
          fill={tone}
          stroke="#21100e52"
        />
      ))}
      <rect x="-16" y="8" width="32" height="22" rx="3" fill="#36150029" stroke="#fff6" />
      <text y="23" fontSize="10" fontWeight="bold" fill="white" textAnchor="middle">
        CAT6
      </text>
    </>
  );
}
export default function Panel({ end = false, count = 1, editing, onChoose }) {
  const drag = useRef(null),
    root = useRef(),
    jack = useRef(),
    wire = useRef(),
    left = useRef(),
    right = useRef(),
    uid = "pb" + useId().replace(/[^a-z0-9]/gi, ""),
    fill = (k) => "url(#" + uid + k + ")";
  const choose = useRef(onChoose);
  useEffect(() => {
    choose.current = onChoose;
  }, [onChoose]);
  useEffect(() => {
    const svg = root.current,
      el = svg.closest(".px-sec"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      active = false,
      t = 0,
      last = 0,
      px = 0,
      x = 0;
    const lamps = svg.querySelectorAll("[data-lamp]"),
      paths = wire.current?.querySelectorAll("path");
    function start(e) {
      if (editing || !e.isPrimary || e.button !== 0) return;
      const plug = jack.current;
      plug.setPointerCapture(e.pointerId);
      const m = plug.transform.baseVal.consolidate().matrix;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      drag.current = { id: e.pointerId, x: m.e, y: m.f, dx: m.e - pt.x, dy: m.f - pt.y };
    }
    function pull(e) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      d.x = Math.max(45, Math.min(435, pt.x + d.dx));
      d.y = Math.max(95, Math.min(335, pt.y + d.dy));
      request();
    }
    function stop(e) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      if (e.type === "pointerup") {
        let best = 100,
          selected = -1;
        sequence.slice(0, count).forEach((n, i) => {
          const [x, y] = loc(n),
            dist = Math.hypot(d.x - x, d.y - y);
          if (dist < best) {
            best = dist;
            selected = i;
          }
        });
        if (selected >= 0) choose.current?.(selected);
      }
      request();
    }
    const plug = jack.current;
    const handlers = {
      pointerdown: start,
      pointermove: pull,
      pointerup: stop,
      pointercancel: stop,
      lostpointercapture: stop,
    };
    for (const [name, fn] of Object.entries(handlers)) plug?.addEventListener(name, fn);
    function request() {
      if (!frame && active) frame = requestAnimationFrame(render);
    }
    function render(now) {
      frame = 0;
      if (!active) return;
      const still = editing || mq.matches,
        rect = el.getBoundingClientRect();
      t += still ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      x += (px - x) * 0.12;
      if (end) {
        const gap = still
          ? 0
          : 150 *
            smooth(
              clamp((rect.top / innerHeight - Math.max(0.1, 1 - rect.height / innerHeight) - 0.035) * 1.92),
            );
        left.current.setAttribute("transform", "translate(" + (281 - gap) + " 56) rotate(90)");
        right.current.setAttribute("transform", "translate(" + (317 + gap) + " 56) rotate(-90)");
        svg.style.setProperty("--light", gap < 4 ? 1 : 0);
        return;
      }
      const p = el.classList.contains("sx-pin")
        ? clamp(-rect.top / Math.max(1, rect.height - el.firstElementChild.offsetHeight)) * (count - 1)
        : Number(el.dataset.active || 0);
      const i = Math.floor(p),
        f = smooth(clamp((p - i - 0.26) / 0.48)),
        lift = Math.sin(Math.PI * f);
      const a = loc(sequence[i % 6]),
        b = loc(sequence[(i + 1) % 6]);
      const X = drag.current?.x ?? a[0] + (b[0] - a[0]) * f + lift * 15,
        Y = drag.current?.y ?? a[1] + (b[1] - a[1]) * f + lift * 54;
      const angle = lift * (b[0] < a[0] ? -15 : 15);
      jack.current.setAttribute(
        "transform",
        "translate(" + X + " " + Y + ") rotate(" + angle + ") scale(" + (1 + 0.19 * lift) + ")",
      );
      const swing = still ? 0 : Math.sin(t * 1.7) * 6 + x * 26;
      const cx = X - 80 * Math.sin((angle * Math.PI) / 180);
      const d =
        "M" +
        cx +
        " " +
        (Y + 70) +
        " C" +
        cx +
        " " +
        (Y + 235 + lift * 40) +
        " " +
        (418 + swing) +
        " " +
        (525 + swing) +
        " 532 451 S810 270 1120 480";
      paths.forEach((path) => path.setAttribute("d", d));
      lamps.forEach((lamp, j) =>
        lamp.setAttribute(
          "fill",
          !drag.current && lift < 0.22 && j === Math.round(p) % 6 ? "#58ffac" : "#536073",
        ),
      );
      if (!still) request();
    }
    const observer = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      request();
    });
    observer.observe(svg);
    const mo = new MutationObserver(request);
    mo.observe(el, { attributes: true, attributeFilter: ["data-active"] });
    const move = (e) => {
      px = e.clientX / innerWidth - 0.5;
    };
    window.addEventListener("resize", request);
    window.addEventListener("scroll", request, { passive: true });
    mq.addEventListener("change", request);
    el.addEventListener("pointermove", move);
    return () => {
      for (const [name, fn] of Object.entries(handlers)) plug?.removeEventListener(name, fn);
      observer.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", request);
      window.removeEventListener("scroll", request);
      mq.removeEventListener("change", request);
      el.removeEventListener("pointermove", move);
    };
  }, [editing, end, count]);
  return (
    <svg
      ref={root}
      className={end ? "pb-end" : "pb-panel"}
      aria-hidden="true"
      viewBox={end ? "0 0 600 126" : "0 0 480 515"}
      fontFamily="DM Mono,monospace"
    >
      <defs>
        {Object.entries(colors).map(([key, cols]) => (
          <linearGradient
            key={key}
            id={uid + key}
            x2={["alloy", "lip", "slot", "edge"].includes(key) ? "0%" : "100%"}
            y2={["alloy", "lip", "slot", "edge"].includes(key) ? "100%" : "0%"}
          >
            {cols.map((v, i) => (
              <stop key={i} offset={i / (cols.length - 1)} stopColor={v} />
            ))}
          </linearGradient>
        ))}
        <pattern id={uid + "vents"} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="2" fill="#fff" />
          <circle cx="3" cy="3" r="2" fill="#273649" />
        </pattern>
      </defs>
      {end ? (
        <>
          <g ref={left}>
            <rect x="-11" y="38" width="22" height="1200" fill={fill("orange")} />
            <Plug fill={fill} />
          </g>
          <g ref={right}>
            <rect x="-11" y="32" width="22" height="1200" fill={fill("blue")} />
            <rect x="-42" y="-31" width="84" height="114" rx="10" fill={fill("steel")} />
            <rect x="-39" y="-26" width="78" height="80" rx="6" fill={fill("blue")} />
            <circle r="6" fill="#53fdae" style={{ opacity: "var(--light,1)" }} />
          </g>
        </>
      ) : (
        <>
          <g className="pb-box">
            <rect y="8" width="480" height="372" rx="32" fill={fill("edge")} />
            <rect width="480" height="369" rx="31" fill={fill("alloy")} stroke="white" strokeWidth="2" />
            {[
              [24, 24],
              [456, 24],
              [24, 344],
              [456, 344],
            ].map(([x, y], i) => (
              <g key={i} transform={"translate(" + x + " " + y + ") rotate(" + i * 37 + ")"}>
                <circle r="9" fill={fill("lip")} />
                <circle r="7" fill={fill("steel")} />
                <path d="M-4 0H4M0 -4V4" stroke="#404957" strokeWidth="2" />
              </g>
            ))}
            <text
              x="46"
              y="48"
              fontFamily="Manrope,sans-serif"
              fontSize="23"
              letterSpacing="-1.4"
              fontWeight="800"
              fill="#102b53"
            >
              PIXELGenix
            </text>
            <text x="48" y="67" fontSize="9" letterSpacing="2" fill="#345377">
              PATCH PANEL / 06
            </text>
            <rect x="205" y="33" width="102" height="35" fill={fill("vents")} />
            <rect x="333" y="27" width="102" height="47" rx="7" fill={fill("lip")} />
            <rect x="336" y="30" width="96" height="41" rx="5" fill={fill("slot")} />
            <text x="348" y="56" fill="#8bdfff" fontSize="15">
              PG—06
            </text>
            <circle cx="414" cy="50" r="4" fill="#6bffaf" />
            <path d="M14 91H466" stroke="#90a0b2" />
            <path d="M14 92H466" stroke="white" />
            {sequence.map((n, i) => {
              const [x, y] = loc(n);
              return (
                <g
                  key={n}
                  transform={"translate(" + x + " " + y + ")"}
                  onClick={() => i < count && onChoose?.(i)}
                  style={{ cursor: i < count && !editing ? "pointer" : "default" }}
                >
                  <rect x="-60" y="-48" width="120" height="99" rx="9" fill={fill("lip")} />
                  <rect x="-58" y="-46" width="116" height="95" rx="8" fill={fill("steel")} />
                  <rect x="-54" y="-43" width="108" height="89" rx="6" fill={fill("slot")} />
                  <path
                    d="M-36 -21H36V21H17V30H-17V21H-36Z"
                    stroke="#677887"
                    strokeWidth="2"
                    fill="#020711"
                  />
                  {seq(8, (j) => (
                    <rect key={j} x={-26 + j * 7} y="-19" width="3" height="12" fill={fill("brass")} />
                  ))}
                  <text x="-43" y="-28" fill="#dae2ef" fontSize="11">
                    0{i + 1}
                  </text>
                  <rect data-lamp="" x="28" y="-35" width="14" height="5" rx="2" fill="#536073" />
                </g>
              );
            })}
            <text x="48" y="352" fontSize="10" letterSpacing="1.8" fill="#395672">
              ETHERNET
            </text>
            <rect x="374" y="340" width="60" height="12" fill={fill("vents")} />
          </g>
          <Wire refEl={wire} d="M99 215V580" />
          <g ref={jack} className="pb-jack">
            <Plug fill={fill} />
          </g>
        </>
      )}
    </svg>
  );
}
