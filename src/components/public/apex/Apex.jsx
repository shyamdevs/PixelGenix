"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Plus, Gamepad2, Box, Layers, Code2, Monitor, Smartphone } from "lucide-react";
import { parts, rows } from "./catalog";
import "./apex.css";
const lanes = [0, -1, 1, 0, 1, 1, -1, 0, -1, 1, 0, 1];
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
function Circuit({ title, editing, hero }) {
  const ref = useRef(),
    control = useRef(),
    [phase, phaseSet] = useState(0),
    [mode, set] = useState("tour"),
    [score, count] = useState(0),
    [paint, tint] = useState("#24c9ff"),
    [failed, fail] = useState(false),
    [ready, load] = useState(false);
  const H = hero ? "h2" : "h1";
  useEffect(() => {
    const el = ref.current,
      frame = el.firstChild,
      canvas = el.querySelector("canvas"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let engine,
      visible = false,
      dead = false,
      raf = 0,
      t = 0,
      last = 0,
      d = 0,
      lane = 0,
      target = 0,
      points = 0,
      hit = -5,
      mode = "tour",
      current = 0,
      startX,
      progress = 0,
      prev = 0;
    function request() {
      if (!dead && visible && !raf) raf = requestAnimationFrame(draw);
    }
    function change(s) {
      mode = s;
      set(s);
      last = 0;
      request();
    }
    function action(a) {
      if (a === "start") {
        d = 0;
        hit = -5;
        points = target = lane = current = 0;
        prev = -1;
        count(0);
        change("run");
        frame.focus({ preventScroll: true });
      }
      if (a === "exit") change("tour");
      if (a === "pause") { change(mode === "run" ? "pause" : "run"); frame.focus({ preventScroll: true }); }
      if (typeof a === "number" && mode === "run") target = clamp(target + a, -1, 1);
    }
    control.current = action;
    function draw(now) {
      raf = 0;
      if (!visible || !engine) return;
      const bounds = el.getBoundingClientRect(),
        h = frame.offsetHeight,
        w = frame.offsetWidth;
      if (!h || !w) return;
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      const still = mq.matches || editing;
      if (mode === "run" && (bounds.bottom < h * 0.76 || bounds.top > h * 0.24 || document.hidden))
        change("pause");
      if (mode === "tour") {
        progress = el.classList.contains("ax-pin") ? clamp(-bounds.top / (bounds.height - h)) : 0;
        phaseSet(progress < 0.25 ? 0 : progress < 0.65 ? 1 : 2);
        d = Math.max(0, progress - 0.5) * 218;
        lane = target = 0;
        hit = -5;
      } else if (mode === "run") {
        progress = 1;
        d += dt * (13 + (5 * d) / 300);
        lane += (target - lane) * (1 - Math.exp(-dt * 12));
        if (current < 12 && d >= 24 * (current + 1)) {
          if (Math.abs(lane - lanes[current]) < 0.53) {
            count(++points);
            hit = t;
          }
          current++;
        }
        if (d >= 300) change("done");
      }
      if ((!still && mode === "tour") || mode === "run") t += dt;
      engine.paint(w, h, progress, t, d, lane, target - lane, el.dataset.paint, t - hit, mode);
      if (prev !== current) {
        prev = current;
        el.style.setProperty("--lap", current / 12);
      }
      if (mode === "run" || (mode === "tour" && !still)) request();
    }
    function resize() {
      el.classList.toggle(
        "ax-pin",
        !editing && !mq.matches && innerHeight >= 520 && !el.classList.contains("ax-flat"),
      );
      request();
    }
    function key(e) {
      if (mode === "tour" || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape") action("exit");
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (!e.repeat) action(e.key === "ArrowLeft" ? -1 : 1);
      }
    }
    function lost() {
      fail(true);
      el.classList.add("ax-flat");
      resize();
      engine?.dispose();
      engine = null;
    }
    function hide() {
      if (document.hidden && mode === "run") change("pause");
    }
    function down(e) {
      startX = e.clientX;
    }
    function up(e) {
      if (Math.abs(e.clientX - startX) > 18) action(e.clientX > startX ? 1 : -1);
    }
    const io = new IntersectionObserver(([v]) => {
      visible = v.isIntersecting;
      if (!visible && mode === "run") change("pause");
      if (visible) request();
    });
    io.observe(el);
    const ro = new ResizeObserver(request);
    ro.observe(frame);
    const obs = new MutationObserver(request);
    obs.observe(el, { attributes: true, attributeFilter: ["data-paint"] });
    const events = [
      [window, "resize", resize],
      [window, "scroll", request],
      [mq, "change", resize],
      [canvas, "webglcontextlost", lost],
      [canvas, "pointerdown", down],
      [canvas, "pointerup", up],
      [document, "visibilitychange", hide],
      [frame, "keydown", key],
    ];
    events.forEach(([o, e, f]) => o.addEventListener(e, f));
    resize();
    import("./World")
      .then(({ createWorld }) => {
        if (!dead) {
          engine = createWorld(canvas);
          load(true);
          request();
        }
      })
      .catch(() => {
        if (!dead) lost();
      });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      obs.disconnect();
      events.forEach(([o, e, f]) => o.removeEventListener(e, f));
      engine?.dispose();
    };
  }, [editing]);
  const act = (a) => () => control.current?.(a);
  return (
    <section
      ref={ref}
      data-paint={paint}
      className={"pg-ax ax-story" + (editing ? " ax-edit" : "")}
      data-no-motion=""
    >
      <div className="ax-stage" tabIndex={-1}>
        <canvas aria-hidden="true" />
        {mode === "tour" || failed ? (
          <>
            <div className="ax-caption">
              <H>{title}</H>
              <div key={phase}>
                {failed ? "Sunset Circuit" : ["Sunset Circuit", "Build the world", "Take the wheel"][phase]}
              </div>
            </div>
            {failed ? (
              <p className="ax-error">Enable WebGL 2 to drive the 3D demo.</p>
            ) : (
              <div className="ax-hud">
                <div className="ax-paints">
                  {["#24c9ff", "#ff4b19", "#ffec6a"].map((c, i) => (
                    <button
                      type="button"
                      key={c}
                      style={{ background: c }}
                      aria-label={["Blue", "Orange", "Yellow"][i] + " paint"}
                      aria-pressed={paint === c}
                      onClick={() => tint(c)}
                    />
                  ))}
                </div>
                <button type="button" className="ax-go" disabled={!ready || editing} onClick={act("start")}>
                  <Gamepad2 />
                  Play demo
                </button>
                <small>Scroll to explore ↓</small>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="ax-caption ax-score">
              <strong aria-live="polite">◆ {score} / 12</strong> Collect the gold crystals{" "}
              <div className="ax-meter" />
            </div>
            {mode === "run" ? (
              <div className="ax-controls">
                <button type="button" aria-label="Left lane" onClick={act(-1)}>
                  ←
                </button>
                <button type="button" onClick={act("pause")}>
                  Pause
                </button>
                <button type="button" aria-label="Right lane" onClick={act(1)}>
                  →
                </button>
              </div>
            ) : (
              <div className="ax-result">
                <strong>{mode === "pause" ? "Paused" : score + " of 12 collected"}</strong>
                <button className="ax-go" type="button" onClick={act(mode === "pause" ? "pause" : "start")}>
                  {mode === "pause" ? "Resume" : "Race again"}
                </button>
                <button type="button" onClick={act("exit")}>
                  Back to tour
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
function Platforms({ items }) {
  const [pick, choose] = useState(0),
    i = items[pick] ? pick : 0,
    Icon = [Smartphone, Gamepad2, Monitor][i % 3];
  return (
    <div className="ax-system">
      <div>
        {items.map((r, j) => (
          <button type="button" aria-pressed={i === j} key={r.id} onClick={() => choose(j)}>
            0{j + 1} &nbsp; {r.title}
          </button>
        ))}
      </div>
      <article key={items[i].id}>
        <Icon />
        <p>{items[i].description}</p>
      </article>
    </div>
  );
}
export default function Apex({ part = "story", title, contactUrl, content = {}, editing = false }) {
  const i = parts.findIndex((a) => a[0] === part),
    [, heading, key] = parts[i] || [],
    items = rows(content, key);
  if (i < 0 || (key && !items.length && !editing)) return null;
  if (!i)
    return (
      <Circuit
        title={title || heading}
        editing={editing}
        hero={content.design?.sections?.some((s) => s.blocks?.some((b) => b.type === "video"))}
      />
    );
  const url = contactUrl || content.apexContact || "/services/contact-us";
  return (
    <section className={"pg-ax ax-" + part} data-no-motion="">
      <div className="ax-inner">
        <header>
          <small>
            0{i + 1}　/　{["", "Production", "Platforms", "Process", "FAQ", "Start a project"][i]}
          </small>
          <h2>{title || heading}</h2>
        </header>
        {key && !items.length ? (
          <p>Add cards in the admin panel.</p>
        ) : i === 1 ? (
          <div className="ax-grid">
            {items.map((r, j) => {
              const Icon = [Gamepad2, Box, Code2, Layers, Monitor, Smartphone][j % 6];
              return (
                <article key={r.id}>
                  <Icon />
                  <small>{r.channel}</small>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </article>
              );
            })}
          </div>
        ) : i === 2 ? (
          <Platforms items={items} />
        ) : i === 3 ? (
          <ol>
            {[
              ["Pitch", "Define the player, the goal and the target platform."],
              ["Prototype", "Test movement and feedback with a small playable scene."],
              ["Production", "Build levels, art, gameplay systems and menus together."],
              ["Playtest", "Watch new players, fix friction and tune performance."],
              ["Launch", "Package the build and plan the first updates."],
            ].map(([name, d], j) => (
              <li key={name}>
                <small>0{j + 1}</small>
                <h3>{name}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        ) : i === 4 ? (
          <div>
            {items.map((r) => (
              <details key={r.id}>
                <summary>
                  {r.title}
                  <Plus />
                </summary>
                <p>{r.description}</p>
              </details>
            ))}
          </div>
        ) : (
          <>
            <p>Bring a sketch, a mechanic or a playable build. Let’s plan your first level.</p>
            <a
              className="ax-go"
              href={
                editing
                  ? undefined
                  : /^(?:https?:\/\/|\/(?!\/)|mailto:|#)/i.test(url)
                    ? url
                    : "/services/contact-us"
              }
            >
              Discuss my game <ArrowUpRight />
            </a>
            <div className="ax-road" />
          </>
        )}
      </div>
    </section>
  );
}
