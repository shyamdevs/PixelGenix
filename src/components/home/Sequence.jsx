"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, ArrowRight, LayoutGrid, List } from "lucide-react";
import { route, resolveService } from "./data";
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function Sequence({ menu }) {
  const ref = useRef();
  useEffect(() => {
    const section = ref.current,
      film = section.querySelector("video"),
      motion = matchMedia(
        " (prefers-reduced-motion: reduce), (max-width: 900px) and (max-height: 600px), (max-height: 379px)",
      );
    let raf = 0,
      wanted = 0,
      visible = false;
    function seek() {
      if (
        !motion.matches &&
        film.readyState >= 1 &&
        !film.seeking &&
        Math.abs(film.currentTime - wanted) > 0.018
      ) {
        film.currentTime = wanted;
      }
    }
    function draw() {
      raf = 0;
      if (!visible) return;
      const r = section.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(film.parentElement).top) || 0;
      const progress = clamp(
        (inset - r.top) / Math.max(1, r.height - innerHeight + inset),
      );
      section.style.setProperty("--p", progress);
      const step = progress < 0.3 ? 0 : progress < 0.68 ? 1 : 2;
      section.querySelectorAll("article").forEach((a, i) => {
        const amt =
          i === 0
            ? 1 - smooth((progress - 0.18) / 0.115)
            : i === 1
              ? smooth((progress - 0.31) / 0.11) *
                (1 - smooth((progress - 0.57) / 0.1))
              : smooth((progress - 0.7) / 0.14);
        a.style.setProperty("--alpha", amt);
        a.inert = !motion.matches && step !== i;
      });
      wanted = progress * 6;
      seek();
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function setup() {
      if (!motion.matches && visible && !film.hasAttribute("src"))
        film.src = "/pg-meridian/passage.mp4";
      tick();
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        setup();
      },
      { rootMargin: "450px" },
    );
    io.observe(section);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    film.addEventListener("loadedmetadata", tick);
    film.addEventListener("seeked", seek);
    motion.addEventListener("change", setup);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      motion.removeEventListener("change", setup);
      film.removeEventListener("loadedmetadata", tick);
      film.removeEventListener("seeked", seek);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section className="mer-film" ref={ref}>
      <div className="mer-screen">
        <video
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          poster="/pg-meridian/open.webp"
        />
        <article>
          <small>About PixelGenix</small>
          <h2>
            Technology <br />
            that moves <br />
            your business <br />
            <em>forward.</em>
          </h2>
          <p>
            We bring design, engineering and digital marketing together to turn
            business ideas into products people use.
          </p>
          <a href="#pg-enquiry" className="hz-btn">
            Start a project <ArrowUpRight />
          </a>
        </article>
        <article>
          <small>Our mission</small>
          <h2>
            Make complex <br />
            work <em>simple.</em>
          </h2>
          <p>
            We build tools around the people doing the work, from a customer’s
            first click to the team behind each order.
          </p>
        </article>
        <article>
          <small>Our vision</small>
          <h2>
            Build for <br />
            <em>what’s next.</em>
          </h2>
          <p>
            We want growing businesses to have software they can adapt as their
            teams, markets and ambitions change.
          </p>
          <a
            className="hz-btn"
            href={route(menu, "^about") || "/menu/about-us"}
          >
            Read More About Us <ArrowUpRight />
          </a>
        </article>
        <div className="mer-meter" aria-hidden="true">
          <span>01</span>
          <i />
          <span>03</span>
        </div>
      </div>
    </section>
  );
}
const { sin, cos, PI } = Math;
function shape(k, u, v) {
  const a = 2 * PI * u,
    b = 2 * PI * v,
    r = 1 + 0.32 * cos(b);
  switch (k) {
    case 0:
      return [r * cos(a), r * sin(a), 0.32 * sin(b) + 0.4 * cos(a * 3)];
    case 1:
      return [
        Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.32 * 0.76,
        Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.32 * 1.17,
        (v - 0.5) * 1.7,
      ];
    case 2:
      return [
        sin(a) * 1.18,
        cos(a) * 1.18,
        (v - 0.5) * 1.9 + 0.41 * sin(a * 4),
      ];
    case 3:
      return [
        (u - 0.5) * 2.7,
        0.52 * sin(a * 1.5 + b * 0.5) + 0.29 * cos(b),
        (v - 0.5) * 2.3,
      ];
    case 4:
      return [1.2 * cos(a) * sin(b), 1.2 * sin(a) * sin(b), 1.2 * cos(b)];
    case 5:
      return [
        cos(a) * (0.96 - 0.63 * v * v),
        sin(a) * (0.96 - 0.63 * v * v),
        1.1 - 2.5 * v,
      ];
    case 6:
      return [
        (1 + 0.19 * cos(b)) * sin(2 * a),
        (0.6 + 0.29 * sin(b)) * sin(3 * a),
        0.72 * cos(3 * a) + 0.19 * sin(b),
      ];
    default:
      return [
        cos(a) * (0.22 + v),
        sin(a) * (0.22 + v),
        1.2 - 2.4 * v + 0.15 * cos(8 * a),
      ];
  }
}
function Field({ symbol }) {
  const el = useRef(),
    which = useRef(symbol);
  useEffect(() => {
    which.current = symbol;
  }, [symbol]);
  useEffect(() => {
    const canvas = el.current,
      ctx = canvas.getContext("2d"),
      motion = matchMedia(
        " (prefers-reduced-motion: reduce), (max-width: 900px) and (max-height: 600px), (max-height: 379px)",
      );
    if (!ctx) return;
    let id,
      active = false,
      prev = 0,
      t = 0,
      drag = 0,
      turn = 0,
      mode = -1;
    const points = Array.from({ length: 3200 }, (_, i) => ({
      u: (i % 100) / 100,
      v: Math.floor(i / 100) / 32,
      p: null,
    }));
    function frame(ms) {
      if (!active) return;
      id = requestAnimationFrame(frame);
      if (ms - prev < 32 || (motion.matches && mode === which.current)) return;
      prev = ms;
      t += motion.matches ? 0 : 0.012;
      turn += (drag - turn) * 0.06;
      ctx.clearRect(0, 0, 800, 800);
      const a = t + turn + 0.56,
        b = 0.63 + 0.32 * cos(t);
      for (const pt of points) {
        if (mode !== which.current) pt.goal = shape(which.current, pt.u, pt.v);
        if (!pt.p || motion.matches) pt.p = pt.goal.slice();
        const p = pt.p;
        for (let j = 0; j < 3; j++)
          p[j] += (pt.goal[j] - p[j]) * (0.065 + 0.08 * pt.u);
        const x = p[0] * cos(a) + p[2] * sin(a),
          z = p[2] * cos(a) - p[0] * sin(a),
          y = p[1] * cos(b) - z * sin(b),
          depth = z * cos(b) + p[1] * sin(b);
        const scale = 215 / (1 - depth * 0.13);
        ctx.globalAlpha = clamp(0.56 + depth * 0.33);
        ctx.fillStyle = (pt.v + t * 0.17) % 1 < 0.115 ? "#ff7838" : "#91dfff";
        const w = Math.max(1, 3.25 + depth * 1.55);
        ctx.fillRect(400 + x * scale, 400 + y * scale, w, w);
      }
      mode = which.current;
    }
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      cancelAnimationFrame(id);
      if (active) id = requestAnimationFrame(frame);
    });
    function move(e) {
      drag = (e.clientX / innerWidth - 0.5) * 2;
    }
    io.observe(canvas);
    window.addEventListener("pointermove", move);
    return () => {
      io.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas width="800" height="800" ref={el} aria-hidden="true" />;
}
export function Services({ rows, menu, icons }) {
  const [grid, setGrid] = useState(false),
    [pick, set] = useState(0),
    box = useRef(null);
  useEffect(() => {
    if (grid) return;
    const node = box.current;
    function follow() {
      if (node.matches(":focus-within")) return;
      let nearest = Infinity,
        best = 0;
      node.querySelectorAll("a").forEach((a, i) => {
        const distance = Math.abs(
          a.getBoundingClientRect().top - innerHeight * 0.53,
        );
        if (distance < nearest) {
          nearest = distance;
          best = i;
        }
      });
      set(best);
    }
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, [grid]);
  const current = rows[pick] || rows[0];
  return (
    <section id="pg-services" className="mer-services">
      <header>
        <div>
          <small>What we do</small>
          <h2>Our services.</h2>
        </div>
        <button onClick={() => setGrid(!grid)}>
          {grid ? <List /> : <LayoutGrid />}
          {grid ? "Index" : "Grid"}
        </button>
      </header>
      <div className={grid ? "mer-grid" : "mer-browser"}>
        {!grid && (
          <div className="mer-field">
            <Field symbol={current.symbol} />
            <div key={current.id}>
              <small>
                0{rows.indexOf(current) + 1} / 0{rows.length}
              </small>
              <h3>{current.title}</h3>
            </div>
          </div>
        )}
        <div ref={box}>
          {rows.map((r, i) => {
            const Icon = icons[r.symbol] || icons[0];
            return (
              <a
                key={r.id}
                onPointerEnter={() => set(i)}
                onFocus={() => set(i)}
                data-pick={current === r}
                href={resolveService(menu, r)}
              >
                <Icon />
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </div>
                <b>
                  <span>Learn More</span>
                  <ArrowUpRight />
                </b>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
