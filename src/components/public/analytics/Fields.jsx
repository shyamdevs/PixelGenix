"use client";
import { useEffect, useRef, useState } from "react";
import { stages } from "./catalog";
import { point, cloud, count, tunnel } from "./space";
const clamp = (x) => Math.min(1, Math.max(0, x));
function Field({ wave = false, editing }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d"),
      host = canvas.closest(".pxd"),
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;
    let frame = 0,
      visible = false,
      w,
      h,
      x = 0.5,
      y = 0.5,
      progress = 0,
      target = 0;
    const layouts = wave ? null : stages.map((_, k) => Array.from({ length: count }, (_, i) => point(i, k)));
    const resize = () => {
      const r = canvas.getBoundingClientRect(),
        ratio = Math.min(2, devicePixelRatio);
      w = r.width;
      h = r.height;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    };
    let mx = 0.5,
      my = 0.5,
      boost = 0,
      impulse = 0;
    function burst() {
      if (!reduce.matches && !editing) impulse = 0.31;
    }
    function draw(now) {
      mx += (x - mx) * 0.075;
      my += (y - my) * 0.075;
      boost += impulse;
      impulse *= 0.962;
      frame = 0;
      if (!visible || !w || !h) return;
      const fixed = editing || reduce.matches,
        t = fixed ? 1 : now * 0.00065;
      ctx.clearRect(0, 0, w, h);
      const box = host.getBoundingClientRect();
      if (wave) {
        const p = fixed ? 0.5 : clamp((innerHeight - box.top) / (innerHeight + box.height));
        tunnel(ctx, w, h, t, p, mx, my, boost);
      } else {
        const pinned = host.classList.contains("pxd-pin");
        if (pinned && !fixed)
          target = clamp(-box.top / Math.max(1, box.height - host.firstElementChild.offsetHeight)) * 6;
        else if (!fixed && innerWidth < 920 && innerHeight > 550) {
          const buttons = [...host.querySelectorAll(".pxd-phase")];
          const a = buttons[0].getBoundingClientRect(),
            b = buttons[6].getBoundingClientRect();
          target = clamp((innerHeight * 0.72 - a.top - a.height * 0.5) / Math.max(1, b.top - a.top)) * 6;
        } else target = Number(host.dataset.index || 0);
        progress = fixed ? target : progress + (target - progress) * 0.16;
        const k = Math.min(6, Math.floor(progress)),
          f = progress - k;
        const active = Math.round(target);
        if (+host.dataset.current !== active) {
          host.dataset.current = active;
          host
            .querySelectorAll(".pxd-phase")
            .forEach((el, i) => el.setAttribute("aria-pressed", String(i === active)));
        }
        cloud(ctx, w, h, t, k, f, layouts, mx, my);
      }
      if (!fixed) start();
    }
    function start() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function move(e) {
      if (editing || reduce.matches) return;
      const r = canvas.getBoundingClientRect();
      x = clamp((e.clientX - r.left) / w);
      y = clamp((e.clientY - r.top) / h);
    }
    function leave() {
      x = y = 0.5;
    }
    function change() {
      host.classList.toggle(
        "pxd-pin",
        !wave && !editing && !reduce.matches && innerWidth >= 920 && innerHeight >= 510,
      );
      start();
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const mo = new MutationObserver(start);
    mo.observe(host, { attributes: true, attributeFilter: ["data-index"] });
    host.addEventListener("pointerdown", burst);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    window.addEventListener("resize", change);
    reduce.addEventListener("change", change);
    change();
    resize();
    return () => {
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", change);
      reduce.removeEventListener("change", change);
      host.removeEventListener("pointerdown", burst);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [wave, editing]);
  return <canvas aria-hidden="true" ref={ref} />;
}
export function Process({ editing, heading }) {
  function select(e, i) {
    const el = e.currentTarget.closest(".pxd");
    el.dataset.index = i;
    if (
      !editing &&
      innerWidth < 920 &&
      innerHeight > 550 &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const b = e.currentTarget.getBoundingClientRect(),
        top = b.top + scrollY + b.height * 0.5 - innerHeight * 0.72;
      if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 0.7 });
      else window.scrollTo({ top, behavior: "smooth" });
    } else if (el.classList.contains("pxd-pin")) {
      const top =
        el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - el.firstElementChild.offsetHeight) * i) / 6;
      if (window.lenis?.scrollTo) window.lenis.scrollTo(top, { duration: 1.15 });
      else window.scrollTo({ top, behavior: "smooth" });
    }
  }
  return (
    <div className="pxd-process-body">
      <div className="pxd-wrap">
        <div>
          {heading}
          <div className="pxd-plot">
            <div className="pxd-orbit" />
            <Field editing={editing} />
          </div>
        </div>
        <div>
          {stages.map(([title, desc], i) => (
            <button
              type="button"
              key={title}
              className="pxd-phase"
              aria-pressed={i === 0}
              onClick={(e) => select(e, i)}
            >
              <span>0{i + 1}</span>
              <b>{title}</b>
              <span>{desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Finale({ title, href, editing }) {
  return (
    <>
      <Field editing={editing} wave />
      <div className="pxd-wrap">
        <h2>{title}</h2>
        <p>
          Turn raw data into meaningful insights, smarter strategies and better business decisions with Pixelgenix
          IT Solutions.
        </p>
        <a href={editing ? undefined : href}>
          Let's Discuss Your Project <span>↗</span>
        </a>
      </div>
    </>
  );
}
