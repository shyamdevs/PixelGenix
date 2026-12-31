"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Undo2, Check } from "lucide-react";
import { request } from "../../api";
import "./MessageShredder.css";

const key = "pg.inbox.undo.v1";
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mix = (x, y, t) => x + (y - x) * t;
const spacing = (n) => Math.min(810, 1400 / Math.max(1, n - 1));
const launch = (i, n) =>
  Math.max(i * spacing(n) - 1400, i * Math.min(155, spacing(n)));
const duration = (n) => 1960 + (n - 1) * spacing(n);
const rate = (n) => Math.max(1.2, duration(n) / 4300);
function row(id) {
  return document.querySelector(
    '[data-pg-message="' + CSS.escape(String(id)) + '"]',
  );
}
function point(id) {
  const el = row(id);
  if (!el) return null;
  const b = el.getBoundingClientRect();
  if (!b.width || !b.height) return null;
  const list = el.closest("ul")?.parentElement?.getBoundingClientRect();
  return [
    b.left + b.width * 0.42,
    Math.max(
      0,
      list?.top || 0,
      Math.min(innerHeight, list?.bottom || innerHeight, b.top + b.height / 2),
    ),
  ];
}
function stamp(item, t) {
  return item.restored
    ? Math.max(
        0,
        item.from - Math.max(0, t - item.reverse) * rate(item.deleted),
      )
    : Math.min(duration(item.deleted), t - item.start);
}
const colors = ["#ff8141", "#159ce4", "#9167ed", "#16b89f", "#ef526c"];
function sheet(ctx, i) {
  ctx.shadowColor = "#091d4144";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = "white";
  ctx.fillRect(-42, -108, 84, 108);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = colors[i % 5];
  ctx.fillRect(-42, -108, 84, 5);
  ctx.fillRect(-34, -66, 68, 36);
  ctx.fillStyle = "#113561";
  ctx.font = "bold 9px system-ui";
  ctx.fillText("PIXELGenix", -34, -88);
  ctx.fillStyle = "#bfcee3";
  for (const y of [-81, -75, -22, -15])
    ctx.fillRect(-34, y, y === -15 ? 40 : 66, 3);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-13, -56, 26, 17);
  ctx.beginPath();
  ctx.moveTo(-13, -56);
  ctx.lineTo(0, -46);
  ctx.lineTo(13, -56);
  ctx.stroke();
  ctx.fillStyle = "#264266";
  ctx.font = "bold 8px system-ui";
  ctx.fillText(String(i + 1).padStart(2, "0"), 17, -9);
}
function ribbons(c, i, time) {
  // The very same strips travel back up when the timeline runs backwards.
  for (let k = 0; k < 16; k++) {
    const t = time - ((k * 13) % 8) * 13;
    const drop = ease((t - 1300) / 540),
      length = clamp((t - 760) / 560);
    const seed = (k * 17 + i * 7) % 31;
    c.save();
    c.translate(
      mix(34 + 5 * k, 18 + ((seed * 7) % 111), drop),
      mix(5, 100 - (seed % 13) - Math.min(38, i * 6), drop),
    );
    c.rotate(drop * (k % 2 ? 1 : -1) * (0.65 + seed * 0.054));
    c.scale(1, mix(1, 0.22, drop));
    c.fillStyle = "#fafafa";
    c.fillRect(-2, 0, 4.4, 78 * length);
    c.fillStyle = colors[i % 5];
    c.fillRect(
      -2,
      Math.max(0, 78 * length - 46),
      4.4,
      Math.min(29, 78 * length),
    );
    c.restore();
  }
}
function Machine({ queue }) {
  const unit = useRef(null),
    bin = useRef(null),
    paper = useRef(null);
  useEffect(() => {
    const el = unit.current,
      canvas = paper.current,
      c = canvas.getContext("2d"),
      b = bin.current.getContext("2d");
    let frame,
      targets = new Map();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function draw() {
      const t = Date.now(),
        w = innerWidth,
        h = innerHeight,
        d = Math.min(devicePixelRatio, 1.5);
      if (
        canvas.width !== Math.round(w * d) ||
        canvas.height !== Math.round(h * d)
      ) {
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      b.setTransform(2, 0, 0, 2, 0, 0);
      b.clearRect(0, 0, 148, 116);
      let center = 0,
        visibility = 0,
        moving = false;
      const still = reduced.matches;
      for (const item of queue) {
        const elapsed = t - item.start;
        const done = duration(item.deleted);
        const pos = stamp(item, t);
        if (item.restored) {
          if (pos <= 0) continue;
          moving = true;
          center = Math.max(
            center,
            mix(item.center, 1, ease((t - item.reverse + 450) / 450)),
          );
          visibility = Math.max(visibility, ease(pos / 260));
        } else {
          const focus = 1 - ease((elapsed - done) / 620);
          center = Math.max(center, focus);
          moving ||= focus > 0;
          visibility = Math.max(visibility, ease(elapsed / 230));
        }
      }
      if (still) center = 0;
      const mobile = w < 640;
      const scale = mix(
        mobile ? 0.5 : 0.82,
        Math.min(1.08, w / 450, h / 495),
        center,
      );
      const floor = h - (mobile || w < 820 ? 103 : 32);
      const x = mix(w - 108 * scale - 16, w / 2, center),
        y = mix(
          floor - 158 * scale,
          Math.max(123 * scale, h - 110 - 166 * scale),
          center,
        );
      el.style.transform =
        "translate(" +
        x +
        "px," +
        y +
        "px) rotate(7deg) scale(" +
        scale +
        ") translate(-93px,-8px)";
      el.style.opacity = visibility;
      el.dataset.position = center > 0.001 ? "active" : "docked";
      for (const item of queue) {
        const n = item.deleted,
          pos = still ? (item.restored ? 0 : duration(n)) : stamp(item, t);
        if (pos <= 0) continue;
        for (let i = n - 1; i >= 0; i--) {
          const a = pos - i * spacing(n);
          const flight = pos - launch(i, n);
          if (flight <= 0) continue;
          if (a > 760) ribbons(b, i, a);
          if (a >= 1440) continue;
          const id = item.ids?.[i];
          if (item.restored && id && !targets.has(id))
            targets.set(id, point(id));
          const [sx, sy] = targets.get(id) ||
            item.points?.[i] || [w * 0.25, h * 0.42];
          const f = ease(flight / 700),
            stack = clamp((700 - a) / 750) * Math.min(1, (flight - a) / 450),
            stagger = stack * (1 + clamp(-a / 750)) * scale,
            feed = clamp((a - 700) / 740);
          const arc = Math.sin(Math.PI * f);
          c.save();
          c.translate(
            mix(sx, x + 30 * stagger, f),
            mix(sy, y - 49 * stagger, f) - arc * Math.min(110, h * 0.16),
          );
          c.rotate(mix(-0.26, 0.122, f) + arc * 0.16);
          c.scale(scale * (0.26 + 0.74 * f), scale * (0.26 + 0.74 * f));
          c.globalAlpha = clamp(flight / 130) * visibility;
          if (a >= 700) {
            c.beginPath();
            c.rect(-49, -125, 98, 125);
            c.clip();
            c.translate(0, feed * 110);
          }
          sheet(c, i);
          c.restore();
        }
      }
      if (moving && !still) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      targets.clear();
      draw();
    }
    restart();
    window.addEventListener("resize", restart);
    reduced.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", restart);
      reduced.removeEventListener("change", restart);
    };
  }, [queue]);
  return (
    <div aria-hidden="true" className="pgCut-stage">
      <div ref={unit} className="pgCut-unit">
        <div className="pgCut-bin">
          <canvas width="296" height="232" ref={bin} />
        </div>
        <div className="pgCut-head">
          <div className="pgCut-top" />
          <u />
        </div>
      </div>
      <canvas ref={paper} />
    </div>
  );
}
function readQueue() {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "[]")
      .filter((item) => item.end > Date.now())
      .map((item) => ({ start: 0, ...item, busy: false }));
  } catch {
    return [];
  }
}

export function useShredder(token, load, setError) {
  const [queue, setQueue] = useState([]);

  const [ready, setReady] = useState(false);
  const [now, tick] = useState(0);
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  }, [load]);
  const refresh = () => latest.current(true);
  useEffect(() => {
    tick(Date.now());
    setQueue(readQueue());
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify(queue.filter((item) => !item.restored)),
      );
    } catch {}
    if (!queue.length) return;
    const timer = setInterval(() => {
      const t = Date.now();
      tick(t);
      if (queue.some((item) => !item.busy && item.end <= t))
        setQueue((q) => q.filter((item) => item.busy || item.end > t));
    }, 200);
    return () => clearInterval(timer);
  }, [ready, queue]);

  function shred({ batch, deleted, remaining }, ids = []) {
    const t = Date.now();
    tick(t);
    setQueue((q) => [
      {
        batch,
        deleted,
        ids,
        points: ids.map(point),
        start: t,
        end: t + remaining,
      },
      ...q,
    ]);
  }
  async function undo(item) {
    if (item.busy || item.end <= Date.now()) return;
    const update = (fields) =>
      setQueue((q) =>
        q.map((entry) =>
          entry.batch === item.batch ? { ...entry, ...fields } : entry,
        ),
      );
    update({ busy: true });
    try {
      const { restored } = await request("/admin/messages/undo", {
        method: "POST",
        token,
        body: JSON.stringify({ batch: item.batch }),
      });

      await refresh();
      const t = Date.now(),
        from = stamp(item, t);
      const center = 1 - ease((t - item.start - duration(item.deleted)) / 620);
      const reverse = t + 450 * (1 - center);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      update({
        restored,
        busy: false,
        from: reduced ? 0 : from,
        center,
        reverse,
        end: reverse + from / rate(item.deleted) + 550,
      });
      if (!reduced)
        requestAnimationFrame(() => {
          item.ids?.forEach((id, i) => {
            const target = row(id);
            const delay =
              reverse -
              Date.now() +
              (from - launch(i, item.deleted)) / rate(item.deleted) -
              120;
            if (target && delay > 0)
              target.animate(
                [
                  { opacity: 0, backgroundColor: "#acdef9" },
                  { opacity: 1, backgroundColor: "transparent" },
                ],
                { delay, duration: 360, fill: "backwards" },
              );
          });
        });
    } catch (err) {
      update({ busy: false });
      setError(err.message);
    }
  }
  const overlay =
    ready && queue.length > 0
      ? createPortal(
          <>
            <Machine queue={queue} />
            <div className="pgCut">
              <div className="pgCut-stack">
                {queue.map((item) => (
                  <div key={item.batch} className="pgCut-toast">
                    <span role="status">
                      {item.restored || item.deleted} message
                      {(item.restored || item.deleted) === 1 ? "" : "s"}{" "}
                      {item.restored ? "restored" : "deleted"}
                    </span>
                    {item.restored ? (
                      <Check size={18} />
                    ) : (
                      <button
                        type="button"
                        disabled={item.busy}
                        onClick={() => undo(item)}
                      >
                        <Undo2 size={16} /> {item.busy ? "Restoring…" : "Undo"}{" "}
                        <small>
                          {Math.max(0, Math.ceil((item.end - now) / 1000))}s
                        </small>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>,
          document.body,
        )
      : null;
  return { shred, overlay, refresh };
}
