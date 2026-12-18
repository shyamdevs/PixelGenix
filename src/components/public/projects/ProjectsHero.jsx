"use client";
import { useEffect, useRef } from "react";
import "./projectsHero.css";

/* Projects page hero (modelled on the "text vortex" hero in the reference screen recording).
   - Left: light copy panel. Right: canvas of text rings spiralling around a hole in the middle. Letters fade smoothly to dots.
   - CLICK & HOLD on the canvas charges it: the label goes "Click & hold" > "Keep holding" > "Release", the letters slowly scatter
     and the hole in the middle widens. RELEASE: the rings burst outwards (a push), letters fly apart and then settle back.
     If the vortex already covers the screen, a fully charged release carries on and dives into the next section by itself.
   - SCROLL ("dive in", smoothed by Lenis): the canvas takes over the stage and the copy slides away; then a circle opens in the
     middle and grows. While it grows it pushes the rings outwards, and finally it becomes the page background.
   - The same pinned scroll story runs on phones too (copy on top, a strip of the vortex peeking at the bottom, then it takes over).
     Only prefers-reduced-motion gets the plain layout: copy on top, vortex below.
   - The projects list waits right underneath the stage (the page moves it with the scroll, see #projects-sheet) and the opening circle is a
     hole in the stage that shows it: the moment the circle opens you are looking at the projects. No heading / empty screen in between.
   Every text is a prop; PROJECTS_HERO_DEFAULTS are used when a prop is empty. */
export const PROJECTS_HERO_DEFAULTS = {
  caption: "Project archive · PIXELGenix",
  title: "Work we've shipped,\nnot just talked about.",
  lead: "Websites, apps, software and digital marketing campaigns. Every project here is live, measured and built by our in-house team.",
  primaryLabel: "See the projects",
  primaryHref: "#projects-start",
  secondaryLabel: "Start a project",
  secondaryHref: "/menu/contact-us",
  vortexText: "PIXELGENIX PROJECTS ", // repeated around every ring. Keep it 20 characters (or 10 / 16 / 32 / 40 / 80) so it divides RING_CHARS evenly
};

const RING_CHARS = 160;     // characters per ring: constant (letters never pop while a ring grows)
const GROWTH = 1.14;        // radius ratio between two neighbouring rings
const R_MIN = 10;           // radius (px) of the (invisible) innermost ring
const CHAR_W = 0.6;         // monospace advance, in em
const HOLD_FULL = 1.3;      // seconds of holding until the label says "Release"
const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);   // frame-rate independent smoothing factor
const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
const ease = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const hash = (a, b, c) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Height of a fixed / sticky site header, so the pinned stage starts underneath it. */
function navOffset() {
  const header = document.querySelector("header");
  if (!header) return 0;
  const pos = getComputedStyle(header).position;
  return pos === "fixed" || pos === "sticky" ? Math.round(header.getBoundingClientRect().height) : 0;
}

export default function ProjectsHero(props) {
  const t = Object.fromEntries(Object.entries(PROJECTS_HERO_DEFAULTS).map(([k, d]) => [k, String(props[k] ?? "").trim() ? props[k] : d]));
  const titleLines = String(t.title).split("\n").map(l => l.trim()).filter(Boolean).slice(0, 3);
  const track = useRef(null), stage = useRef(null), art = useRef(null), canvas = useRef(null), tip = useRef(null), api = useRef({});

  useEffect(() => {
    const trackEl = track.current, stageEl = stage.current, artEl = art.current, cv = canvas.current, tipEl = tip.current, sheetEl = document.getElementById("projects-sheet");
    if (!trackEl || !stageEl || !artEl || !cv) return;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const wide = window.matchMedia("(min-width: 1024px)");
    const text = String(t.vortexText).toUpperCase().replace(/\s+/g, " ");
    const L = text.length;

    // ---- glyph atlas: every letter is drawn once, then stamped with drawImage (far cheaper than fillText thousands of times a frame) ----
    const uniq = [...new Set(text.replace(/ /g, ""))];
    const idx = Object.fromEntries(uniq.map((c, i) => [c, i]));
    const CW = 64, CH = 84, FS = 64;
    let atlasW = null, atlasO = null;
    const buildAtlas = () => {
      const make = color => {
        const c = document.createElement("canvas"); c.width = CW * uniq.length; c.height = CH;
        const g = c.getContext("2d"); g.font = `500 ${FS}px "DM Mono", ui-monospace, Menlo, monospace`;
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
        uniq.forEach((ch, i) => g.fillText(ch, i * CW + CW / 2, CH / 2));
        return c;
      };
      atlasW = make("#ffffff"); atlasO = make("#ff692a");
    };
    buildAtlas();
    document.fonts?.load(`500 ${FS}px "DM Mono"`).then(buildAtlas).catch(() => {});

    let W = 0, H = 0, dprMax = Math.min(window.devicePixelRatio || 1, 1.75), dpr = dprMax, nav = 0;
    let zoom = Math.random() * 50, speed = 0.24, kick = 0, spin = 0, spinSpeed = 1;
    let holding = false, holdTime = 0, lastTip = "", burst = 0, scatterHold = 0, push = 0;
    const ptr = { x: 0.5, y: 0.5, px: 0, py: 0, inside: false };
    const tipPos = { x: 0, y: 0, tx: 0, ty: 0 };
    let dots = null;

    const makeDots = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 28;
      const g = c.getContext("2d");
      g.fillStyle = "rgba(255,255,255,.26)";
      g.beginPath(); g.arc(14, 14, 1, 0, Math.PI * 2); g.fill();
      dots = ctx.createPattern(c, "repeat");
    };

    const resize = () => {
      const r = artEl.getBoundingClientRect();
      W = Math.max(1, Math.round(reduced ? r.width : stageEl.offsetWidth));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      nav = navOffset();
      trackEl.style.setProperty("--ph-nav", `${nav}px`);
      measure();
      makeDots();
      if (reduced) frame(0, true);
    };

    /** Draw one frame. t01 = takeover (0 split layout, 1 full screen). */
    let t01 = 0, rpNow = 0;
    const frame = (dt, still = false) => {
      const isWide = wide.matches;
      const baseX = isWide ? lerp(W * 0.75, W * 0.5, t01) : W * 0.5;
      const baseY = isWide || reduced ? H * 0.5 : lerp(H * 0.87, H * 0.5, t01);   // phones: the hole sits in the visible bottom strip first
      // the hole of the vortex leans towards the pointer (smoothly)
      const tx = ptr.inside ? baseX + (ptr.x * W - baseX) * 0.3 : baseX, ty = ptr.inside ? baseY + (ptr.y * H - baseY) * 0.3 : baseY;
      ptr.px = ptr.px ? ptr.px + (tx - ptr.px) * damp(3.2, dt || 0.016) : tx;
      ptr.py = ptr.py ? ptr.py + (ty - ptr.py) * damp(3.2, dt || 0.016) : ty;
      const cx = ptr.px, cy = ptr.py;

      const scatter = Math.max(scatterHold, burst);
      const pushed = zoom + push;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#232323"; ctx.fillRect(0, 0, W, H);
      if (dots) { ctx.fillStyle = dots; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = "#ffffff";

      const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.05;
      const hole = 62 + 150 * smooth(scatter);                       // the empty middle widens while letters scatter
      const base = Math.floor(pushed), f = pushed - base, step = (Math.PI * 2) / RING_CHARS;
      const time = performance.now() / 1000;
      const scattering = scatter > 0.02;
      for (let k = 0; k < 70; k++) {
        const r = R_MIN * Math.pow(GROWTH, k + f);
        if (r > maxR) break;
        if (r < hole * 0.7) continue;
        const ringA = smooth((r - hole * 0.7) / (hole * 0.7));
        const id = base - k;
        const fs = (r * Math.PI * 2) / RING_CHARS / CHAR_W;
        const sc = fs / FS, src = id % 11 === 0 ? atlasO : atlasW;
        const dir = id % 2 ? 1 : -1, omega = 0.1 + hash(id, 3, 9) * 0.09;
        const rot = id * 0.83 + dir * spin * omega;
        const gap = 0.12 + hash(id, 2, 4) * 0.3;                      // how many letters of this ring are faded out
        const pad = fs * 2.2 + scatter * fs * 3;
        const ringBright = hash(id, 1, 7) > 0.08 ? 0.95 : 0.4;
        for (let j = 0; j < RING_CHARS; j++) {
          const ch = text[(j + id * 7 + 4096 * L) % L];
          const wave = 0.5 + 0.5 * Math.sin(time * 0.5 + hash(id, j, 11) * 6.2832);   // slow breathing: letters fade in and out, never pop
          let a = smooth((wave - gap) / 0.2);
          const h3 = hash(id, j, 3);
          if (scattering) a *= clamp01(1 - scatter * (0.2 + 1.15 * h3));
          let ang = rot - j * step, rr = r, extra = 0;
          if (scattering) {
            const h4 = hash(id, j, 4), h5 = hash(id, j, 5);
            rr = r + (h4 - 0.4) * scatter * fs * 2.6; ang += (h5 - 0.5) * scatter * step * 2.6; extra = (h5 - 0.5) * scatter * 0.9;
          }
          const c = Math.cos(ang), s = Math.sin(ang), x = cx + rr * c, y = cy + rr * s;
          if (x < -pad || x > W + pad || y < -pad || y > H + pad) continue;
          const ga = a * ringA * ringBright;
          if (ch === " " || a < 0.04) {                                 // faded letters leave a faint dot on the ring
            const da = (1 - a) * ringA * 0.34;
            if (da > 0.02) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = da; ctx.fillRect(x - 0.6, y - 0.6, 1.3, 1.3); }
            continue;
          }
          if (ga < 0.03) continue;
          ctx.globalAlpha = ga;
          let m1 = s * sc, m2 = -c * sc;                                // rotate by (ang - 90deg): tops point to the centre, text reads counter-clockwise
          if (extra) { const q = ang - Math.PI / 2 + extra; m1 = Math.sin(q + Math.PI / 2) * sc; m2 = -Math.cos(q + Math.PI / 2) * sc; }
          ctx.setTransform(dpr * m1, dpr * m2, -dpr * m2, dpr * m1, dpr * x, dpr * y);
          ctx.drawImage(src, idx[ch] * CW, 0, CW, CH, -CW / 2, -CH / 2, CW, CH);
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      return { cx, cy };
    };

    // ---- scroll story (desktop only) ----
    // the track is one stage-height taller than the story; the projects list is pulled up by that height, so it slides up over the
    // vortex while the circle is finishing and reaches the top exactly when the story ends (progress 1): no empty screen in between
    const runOf = r => Math.max(1, r.height - stageEl.offsetHeight);
    let runPx = 1, trackTop = 0;
    // The track only moves when the page is re-laid-out, so measure it then (resize / late layout) and compute the progress from the scroll
    // position alone. Reading getBoundingClientRect() twice per frame forced a layout on every frame, right while the projects were sliding in.
    const measure = () => { const r = trackEl.getBoundingClientRect(); trackTop = r.top + window.scrollY; runPx = runOf(r); };
    const scrollNow = () => (window.lenis ? window.lenis.scroll : window.scrollY);
    const readScroll = () => (reduced ? 0 : clamp01((scrollNow() - trackTop + nav) / runPx));
    /** Keep the projects list under the pinned stage (it is pulled up by the page); from progress 1 on it simply scrolls. */
    let sheetT = "";
    const syncSheet = () => {
      if (!sheetEl) return;
      const raw = readScroll();
      const next = reduced || raw >= 1 ? "" : `translate3d(0, ${((raw - 1) * runPx).toFixed(1)}px, 0)`;
      if (next !== sheetT) { sheetT = next; sheetEl.style.transform = next; } // no style write (and no style recalculation) when nothing moved
    };
    /** Scroll (through Lenis) to the end of the pinned story: the circle opens and fills the screen. */
    const diveTo = (progress = 1, duration = 2.6) => {
      const r = trackEl.getBoundingClientRect();
      const y = r.top + window.scrollY - nav + runOf(r) * progress;
      if (window.lenis) window.lenis.scrollTo(y, { duration, easing: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };
    api.current.dive = () => diveTo(1, 3.2);

    // ---- pointer ----
    const setTip = label => { if (tipEl && label !== lastTip) { tipEl.textContent = label; lastTip = label; } };
    const onMove = e => {
      const r = artEl.getBoundingClientRect();
      ptr.x = clamp01((e.clientX - r.left) / Math.max(1, r.width)); ptr.y = clamp01((e.clientY - r.top) / Math.max(1, r.height));
      tipPos.tx = e.clientX - r.left + 18; tipPos.ty = e.clientY - r.top + 18;
      if (!ptr.inside) { tipPos.x = tipPos.tx; tipPos.y = tipPos.ty; }
      ptr.inside = true;
      if (tipEl) tipEl.style.opacity = "1";
    };
    let diveTimer = 0;
    const release = () => {
      if (!holding) return;
      holding = false;
      const charge = clamp01(holdTime / HOLD_FULL), full = holdTime >= HOLD_FULL;
      burst = Math.max(burst, full ? 1 : 0.55 * charge);                 // letters fly apart ...
      kick += full ? 9 : 2.5 * charge;                                   // ... and the rings are pushed outwards
      if (full && t01 > 0.85) { clearTimeout(diveTimer); diveTimer = window.setTimeout(() => diveTo(1, 2.4), 550); }   // already full screen: carry on into the next section
    };
    const onLeave = () => { release(); ptr.inside = false; if (tipEl) tipEl.style.opacity = "0"; };
    const onDown = e => { if (e.button > 0) return; holding = true; holdTime = 0; onMove(e); try { artEl.setPointerCapture(e.pointerId); } catch {} };
    if (!reduced) {
      artEl.addEventListener("pointermove", onMove);
      artEl.addEventListener("pointerleave", onLeave);
      artEl.addEventListener("pointerdown", onDown);
      artEl.addEventListener("pointerup", release);
      artEl.addEventListener("pointercancel", release);
    }

    // ---- loop ----
    let raf = 0, last = performance.now(), running = true, visible = true, ps = null, ema = 0.016, slow = 0;
    const tick = now => {
      raf = requestAnimationFrame(tick);
      const raw = (now - last) / 1000; last = now;
      syncSheet();
      if (!running || !visible) return;
      const dt = Math.min(0.05, raw);

      // adaptive quality: slow device -> lower the canvas resolution (invisible, but much cheaper)
      ema = ema * 0.94 + raw * 0.06;
      if (ema > 0.026 && dpr > 1) { if (++slow > 45) { dpr = Math.max(1, dpr - 0.25); slow = 0; ema = 0.016; resize(); } } else slow = 0;

      // scroll progress, damped so the dive keeps a little inertia on top of Lenis
      const rawP = readScroll();
      ps = ps === null ? rawP : ps + (rawP - ps) * damp(6, dt);
      if (Math.abs(rawP - ps) < 0.0004) ps = rawP;
      const p = rawP >= 1 ? 1 : ps;
      t01 = ease(clamp01(p / 0.3));
      const rp = clamp01((p - 0.36) / 0.3);
      // Once the circle is fully open the vortex is hidden (.is-done) and the projects list is what the visitor sees and scrolls. The canvas
      // used to keep drawing thousands of letters every frame for another ~1.3 screens of scrolling, which is exactly what made the projects stutter.
      if (rp >= 1) { stageEl.classList.remove("is-open"); stageEl.classList.add("is-done"); return; }

      // hold / release physics
      holdTime = holding ? holdTime + dt : 0;
      const charge = clamp01(holdTime / HOLD_FULL);
      setTip(!holding ? "Click & hold" : holdTime < 0.35 ? "Click & hold" : holdTime < HOLD_FULL ? "Keep holding" : "Release");
      scatterHold = lerp(scatterHold, holding ? 0.04 + 0.2 * charge : 0, damp(2.4, dt));
      burst *= Math.exp(-dt * 1.7);
      kick *= Math.exp(-dt * 1.7);
      speed = lerp(speed, (holding ? 0.5 : 0.24) + kick, damp(holding ? 2.2 : 3.4, dt));
      spinSpeed = lerp(spinSpeed, holding ? 1.2 + 2.6 * charge : 1 + kick * 0.5, damp(2.2, dt));
      zoom += speed * dt; spin += spinSpeed * dt;
      push = ease(rp) * 6;                                                // the opening circle pushes the rings outwards

      const { cx, cy } = frame(dt);
      stageEl.style.setProperty("--t", t01.toFixed(4));
      if (tipEl) {
        tipPos.x += (tipPos.tx - tipPos.x) * damp(14, dt); tipPos.y += (tipPos.ty - tipPos.y) * damp(14, dt);
        tipEl.style.transform = `translate3d(${tipPos.x.toFixed(1)}px, ${tipPos.y.toFixed(1)}px, 0)`;
      }
      const diag = Math.hypot(W, H), opening = rp > 0.0005 && rp < 1;
      stageEl.classList.toggle("is-open", opening);
      stageEl.classList.toggle("is-done", rp >= 1);
      if (opening) { stageEl.style.setProperty("--cx", `${cx.toFixed(1)}px`); stageEl.style.setProperty("--cy", `${cy.toFixed(1)}px`); stageEl.style.setProperty("--r", `${(12 + ease(rp) * diag * 0.62).toFixed(1)}px`); }
    };

    const lateMeasure = [setTimeout(measure, 400), setTimeout(measure, 1500)]; // fonts / images can still shift the layout once
    window.addEventListener("load", measure);
    const onVis = () => { running = !document.hidden; last = performance.now(); };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = performance.now(); }, { rootMargin: "100px" });
    io.observe(trackEl);
    const ro = new ResizeObserver(resize);
    ro.observe(stageEl); ro.observe(artEl);
    wide.addEventListener?.("change", resize);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    resize();
    if (reduced) frame(0, true); else raf = requestAnimationFrame(tick);
    stageEl.classList.add("is-ready");

    return () => {
      cancelAnimationFrame(raf); clearTimeout(diveTimer); lateMeasure.forEach(clearTimeout); window.removeEventListener("load", measure); if (sheetEl) sheetEl.style.transform = ""; io.disconnect(); ro.disconnect();
      wide.removeEventListener?.("change", resize);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
      artEl.removeEventListener("pointermove", onMove); artEl.removeEventListener("pointerleave", onLeave);
      artEl.removeEventListener("pointerdown", onDown); artEl.removeEventListener("pointerup", release); artEl.removeEventListener("pointercancel", release);
    };
  }, [t.vortexText]);

  return (
    <div ref={track} className="ph-track" data-projects-hero>
      <div ref={stage} className="ph-stage">
        <div className="ph-copy">
          <p className="ph-caption">{t.caption}</p>
          <h1 className="ph-title">{titleLines.map((l, i) => <span key={i} className="ph-line"><span style={{ "--i": i }}>{l}</span></span>)}</h1>
          <p className="ph-lead">{t.lead}</p>
          <div className="ph-actions">
            <a href={t.primaryHref} className="ph-btn ph-btn--dark">{t.primaryLabel}<i className="ph-ping" aria-hidden="true" /></a>
            <a href={t.secondaryHref} className="ph-btn ph-btn--ghost">{t.secondaryLabel}</a>
          </div>
          <button type="button" className="ph-cue" onClick={() => api.current.dive?.()}><i aria-hidden="true" /><span>Scroll to dive in</span></button>
        </div>
        <figure ref={art} className="ph-art" aria-hidden="true">
          <canvas ref={canvas} />
          <span ref={tip} className="ph-tip">Click &amp; hold</span>
        </figure>
      </div>
    </div>
  );
}