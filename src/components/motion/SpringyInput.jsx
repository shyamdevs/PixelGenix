"use client";

import "./springy-input.css";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { INPUT_SPRING, createSpringSystem, stepSpring } from "../theme/springs";

const INPUT_MODE = { email: "email", tel: "tel", url: "url" };
const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const restart = (el, name, delay) => { el.classList.remove("in", "nope", "fly"); void el.offsetWidth; el.style.setProperty("--d", `${delay}ms`); el.classList.add(name); };

/**
 * Springy input (DesignBookmark). The real <input> stays on top for typing, paste, selection and screen readers, but its text is hidden.
 * A mirror draws one span per letter: new letters land with a bounce, deleted ones float away, the caret springs between
 * letters and stretches with its speed, the label floats up on a spring and a wrong answer shakes the letters in a wave.
 * Colours: bg / fg / borderColor / radius / accent / labelColor (all optional, they default to the site look incl. dark theme).
 */
export default function SpringyInput({
  label, icon: Icon, error = "", valid = false, shakeKey = 0, flyKey = 0, value = "", className = "", multiline = false,
  bg, fg, borderColor, radius, accent, labelColor, type = "text", onChange, onFocus, onBlur, onKeyUp, onClick, onSelect, disabled, required, ...props
}) {
  const id = useId();
  const field = useRef(null), layer = useRef(null), input = useRef(null), caret = useRef(null), labelEl = useRef(null);
  const [focus, setFocus] = useState(false);
  const text = String(value ?? "");
  const st = useRef(null);
  if (!st.current) st.current = { C: { x: 0, v: 0, t: 0 }, LB: { x: text ? 1 : 0, v: 0, t: text ? 1 : 0 }, SH: { x: 0, v: 0, t: 0 }, spans: [], prev: "", scroll: 0, lastMove: 0, focused: false, raf: 0, last: 0, hasValue: !!text, multiline };
  st.current.hasValue = !!text; st.current.multiline = multiline;

  const caretTarget = () => {
    const s = st.current, i = input.current?.selectionEnd ?? s.spans.length;
    if (!s.spans.length) return 0;
    if (i < s.spans.length) return s.spans[i].offsetLeft;
    const last = s.spans[s.spans.length - 1];
    return last.offsetLeft + last.offsetWidth;
  };

  const render = () => {
    const s = st.current, f = s.LB.x;
    if (labelEl.current) labelEl.current.style.transform = `translateY(${-(s.multiline ? 10 : 13) * f}px) scale(${1 - 0.3 * f})`;
    if (field.current) field.current.style.transform = `translateX(${s.SH.x}px)`;
    if (s.multiline || !layer.current) return;
    const box = layer.current.parentElement.clientWidth;
    const want = Math.max(0, s.C.t - box + 6);
    s.scroll += (want - s.scroll) * 0.25;
    if (Math.abs(want - s.scroll) < 0.3) s.scroll = want;
    layer.current.style.transform = `translateX(${-s.scroll}px)`;
    if (input.current) input.current.scrollLeft = s.scroll;
    const speed = Math.abs(s.C.v), stretch = Math.min(speed / 80, 7);
    caret.current.style.width = `${2 + stretch}px`;
    caret.current.style.transform = `translateX(${s.C.x - s.scroll - (s.C.v > 0 ? stretch : 0)}px)`;
    const idle = performance.now() - s.lastMove > 550 && speed < 5;
    caret.current.style.opacity = s.focused ? 1 : 0;
    caret.current.classList.toggle("blink", s.focused && idle);
  };

  const tickInner = now => {
    const s = st.current, dt = Math.min((now - s.last) / 1000, 1 / 30); s.last = now;
    if (!s.multiline) s.C.t = caretTarget();
    s.LB.t = s.focused || s.hasValue ? 1 : 0;
    const calm = reduced();
    for (let k = 0; k < 4; k++) [[s.C, INPUT_SPRING.caret], [s.LB, INPUT_SPRING.label], [s.SH, INPUT_SPRING.shake]].forEach(([o, c]) => {
      [o.x, o.v] = stepSpring(o.x, o.v, o.t, c.stiffness, calm ? 2 * Math.sqrt(c.stiffness) : c.damping, dt / 4);
    });
    render();
    const busy = s.focused || Math.abs(s.C.x - s.C.t) > 0.1 || Math.abs(s.C.v) > 0.5 || Math.abs(s.LB.x - s.LB.t) > 0.002 || Math.abs(s.LB.v) > 0.01 || Math.abs(s.SH.x) > 0.05 || Math.abs(s.SH.v) > 0.05;
    s.raf = busy ? requestAnimationFrame(tick) : 0;
  };
  // one error inside a frame must not freeze the caret / label for good
  const tick = now => { try { tickInner(now); } catch { st.current.raf = 0; } };
  const kick = () => { const s = st.current; if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); } };

  useLayoutEffect(() => { render(); kick(); return () => { cancelAnimationFrame(st.current.raf); st.current.raf = 0; }; /* eslint-disable-next-line */ }, [multiline]);

  // The letters drawn above the real input (the "mirror") are rebuilt from the real value whenever they could be out of step.
  const [fallback, setFallback] = useState(false);
  const makeSpan = (ch, i) => {
    const span = document.createElement("span");
    span.className = "si-ch in"; span.textContent = ch; span.style.setProperty("--d", `${Math.min(i, 30) * 18}ms`);
    // after its entrance the letter is shown plainly, so it can never stay stuck half-way in its animation
    setTimeout(() => span.classList.remove("in"), 650 + Math.min(i, 30) * 18);
    return span;
  };
  const rebuild = value => {
    const s = st.current;
    if (!layer.current) return;
    s.spans.forEach(span => span.remove()); layer.current.textContent = "";
    s.spans = [...value].map((ch, i) => { const span = makeSpan(ch, i); span.classList.remove("in"); layer.current.appendChild(span); return span; });
    s.prev = value;
  };

  // keep the mirror letters in step with the value: typing, paste, delete and resets from outside all go through here
  useEffect(() => {
    const s = st.current;
    if (!multiline && layer.current && text !== s.prev) {
      const prev = s.prev, next = text;
      let a = 0; while (a < prev.length && a < next.length && prev[a] === next[a]) a++;
      let b = 0; while (b < prev.length - a && b < next.length - a && prev[prev.length - 1 - b] === next[next.length - 1 - b]) b++;
      s.spans.splice(a, prev.length - a - b).forEach(span => {
        span.style.left = `${span.offsetLeft}px`; span.classList.remove("in", "nope", "fly"); span.classList.add("out");
        setTimeout(() => span.remove(), 360);
      });
      const ref = s.spans[a] || null;
      const fresh = [...next.slice(a, next.length - b)].map((ch, i) => { const span = makeSpan(ch, i); layer.current.insertBefore(span, ref); return span; });
      s.spans.splice(a, 0, ...fresh);
      s.prev = next; s.lastMove = performance.now();
    }
    kick();
    if (multiline) return undefined;
    // watchdog: if the letters on screen are not what is in the input (autofill, an extension, a missed update ...), draw them again;
    // if that still fails, show the input's own text instead, so what you type is always visible
    clearTimeout(s.dog);
    s.dog = setTimeout(() => {
      const real = input.current?.value ?? text;
      if (!layer.current) return;
      const drawn = () => s.spans.map(span => span.textContent).join("");
      if (drawn() !== real || s.spans.some(span => !span.isConnected)) rebuild(real);
      setFallback(drawn() !== real || (!!real && layer.current.offsetWidth === 0));
    }, 400);
    return undefined;
  }, [text, multiline]);
  useEffect(() => () => clearTimeout(st.current.dog), []);

  useEffect(() => { if (!shakeKey) return; const s = st.current; s.spans.forEach((span, i) => restart(span, "nope", i * 14)); s.SH.v += INPUT_SPRING.shakeKick; kick(); }, [shakeKey]);
  useEffect(() => { if (flyKey) st.current.spans.forEach((span, i) => restart(span, "fly", Math.min(i, 40) * 16)); }, [flyKey]);

  const focusIn = event => { st.current.focused = true; setFocus(true); kick(); onFocus?.(event); };
  const focusOut = event => { st.current.focused = false; setFocus(false); kick(); onBlur?.(event); };
  const moved = handler => event => { st.current.lastMove = performance.now(); kick(); handler?.(event); };
  const vars = { ...(bg ? { "--si-bg": bg } : null), ...(fg ? { "--si-fg": fg } : null), ...(borderColor ? { "--si-border": borderColor } : null), ...(radius != null ? { "--si-radius": `${radius}px` } : null), ...(accent ? { "--si-accent": accent } : null), ...(labelColor ? { "--si-label": labelColor } : null) };
  const shared = { id, name: props.name, disabled, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined, "aria-required": required || undefined };
  const wide = (radius ?? 12) >= 20;

  return (
    <div className={className} style={{ minWidth: 0 }}>
      <div ref={field} style={vars} onPointerDown={event => { if (event.target !== input.current && !disabled) { event.preventDefault(); input.current?.focus(); } }}
        className={`si-field${multiline ? " si-area" : ""}${wide ? " si-pill" : ""}${Icon ? " si-icon" : ""}${focus ? " focus" : ""}${fallback ? " si-fallback" : ""}${error ? " err" : ""}${disabled ? " si-off" : ""}`}>
        {Icon && <Icon size={16} aria-hidden className="si-icon-el" />}
        <label ref={labelEl} htmlFor={id} className="si-label">{label}</label>
        {multiline
          ? <textarea ref={input} {...props} {...shared} rows={props.rows || 4} value={text} onChange={onChange} onFocus={focusIn} onBlur={focusOut} />
          : <div className="si-box">
              <div className="si-layer"><div ref={layer} className="si-layer-in" /></div>
              <input ref={input} {...props} {...shared} type="text" inputMode={INPUT_MODE[type]} autoCapitalize={type === "text" ? props.autoCapitalize : "none"} spellCheck={false} value={text} className="si-input"
                onChange={onChange} onFocus={focusIn} onBlur={focusOut} onKeyUp={moved(onKeyUp)} onClick={moved(onClick)} onSelect={moved(onSelect)} />
              <span ref={caret} className="si-caret" aria-hidden />
            </div>}
        {!multiline && <span aria-hidden className={`si-badge${valid && !error ? " on" : ""}`}><Check size={14} strokeWidth={3} /></span>}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="si-error">{error}</p>}
    </div>
  );
}

/** Success state: the field becomes a pill that springs to its size, the tick draws itself, then the message fades in. */
export function SpringyDone({ title = "You're on the list", text, className = "", accent, ...rest }) {
  const box = useRef(null), pill = useRef(null), inner = useRef(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const full = box.current.clientWidth;
    const target = Math.min(full, Math.max(232, inner.current.scrollWidth + 4));
    pill.current.style.width = `${full}px`;
    const sys = createSpringSystem({ morph: INPUT_SPRING.morph }, ({ morph }) => { if (pill.current) pill.current.style.width = `${full + (target - full) * morph}px`; });
    sys.set("morph", 1); const t = setTimeout(() => setGo(true), 60);
    return () => { clearTimeout(t); sys.stop(); };
  }, []);
  return (
    <div ref={box} role="status" className={`si-done-wrap ${className}`} style={accent ? { "--si-done-bg": accent } : undefined} {...rest}>
      <div ref={pill} className={`si-done${go ? " go" : ""}`}>
        <div ref={inner} className="si-done-in">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          {title}
        </div>
      </div>
      {text && <p className="si-done-text">{text}</p>}
    </div>
  );
}