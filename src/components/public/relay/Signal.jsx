"use client";
import { useRef, useEffect } from "react";
export default function Signal({ end = false, editing }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current,
      c = el.getContext("2d"),
      host = el.closest(".pg-relay"),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false,
      last = 0,
      time = 0,
      mx = 0.65,
      my = 0.5,
      x = 0.65,
      y = 0.5;
    function tick() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      if (!visible) return;
      const still = editing || mq.matches,
        w = el.clientWidth,
        h = el.clientHeight,
        d = Math.min(devicePixelRatio, 1.45);
      if (!w || !h) return;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      time += still ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      x += (mx - x) * 0.08;
      y += (my - y) * 0.08;
      const t = time,
        p = still ? 0 : parseFloat(host.style.getPropertyValue("--travel") || 0);
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      const base = end ? 0.83 : w < 760 ? 0.33 : 0.56;
      function coord(u, v) {
        let z = u * 6.28 + 1.5 * p,
          offset = (x - 0.6) * 0.5;
        let a =
          base +
          0.23 * Math.cos(z - 0.5 + offset) +
          0.18 * Math.sin(z * 1.53 + t * 0.44 + p) * Math.sin(u * 3.14) +
          0.12 * (y - 0.5);
        return (
          h *
          (a +
            v * (0.125 * Math.cos(1.6 * z + t * 0.33) + 0.074 * Math.sin(z * 1.45 + p) + 0.08) +
            0.025 * Math.sin(z * 2 + v + t * 0.9))
        );
      }
      for (let i = 0; i < 53; i++) {
        let v = (i / 52) * 2 - 1,
          hot = i > 47;
        c.beginPath();
        for (let j = 0; j <= 110; j++) c.lineTo((w * j) / 110, coord(j / 110, v));
        c.strokeStyle = hot ? "#ff681e" : i % 5 ? "#0c73ff" : "#51e7ff";
        c.globalAlpha = hot ? 0.51 : 0.14 + 0.14 * Math.cos(v * 3);
        c.lineWidth = i % 5 ? 0.9 : 1.6;
        c.stroke();
        if (i % 6 === 0 || i === 50) {
          c.lineWidth = hot ? 18 : 24;
          c.globalAlpha = 0.034;
          c.stroke();
          const u = (t * (0.088 + i * 0.0007) + i * 0.619 + p * 0.31) % 1;
          for (let j = 0; j < 21; j++) {
            const k = u - j * 0.003;
            c.globalAlpha = (1 - j / 21) ** 2;
            c.fillStyle = hot ? "#ffe1a9" : "#d3fcff";
            c.beginPath();
            c.arc(w * k, coord(k, v), j ? 1.3 : 2.5, 0, 6.29);
            c.fill();
          }
        }
      }
      if (!still) tick();
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      tick();
    });
    io.observe(el);
    const ro = new ResizeObserver(tick);
    ro.observe(el);
    function move(e) {
      const r = el.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width;
      my = (e.clientY - r.top) / r.height;
    }
    host.addEventListener("pointermove", move);
    mq.addEventListener("change", tick);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      mq.removeEventListener("change", tick);
    };
  }, [editing, end]);
  return <canvas ref={ref} aria-hidden="true" />;
}
