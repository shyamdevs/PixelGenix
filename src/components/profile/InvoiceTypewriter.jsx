"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Maximize2, Printer, X } from "lucide-react";
import { downloadInvoice, invoiceLines, printInvoice } from "./invoice";
import "./typewriter.css";

/* A little red typewriter types the bill on a sheet of paper: the paper feeds in, keys go down, the carriage slides left while a line is typed
   and snaps back (lever flicks) at the end of each line, the paper rolls up, then a PAID stamp lands and the whole bill is readable. */
const W = 440, H = 605, WIN_H = 400, SPOT = WIN_H - 56, MAX_COL = 38, SHIFT = 10;
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM,."];
const ALL_KEYS = ROWS.join("").replace(/[,.]/g, "").split("");

export default function InvoiceTypewriter({ payment, user, onDone }) {
  const lines = useMemo(() => invoiceLines(payment, user), [payment, user]);
  const flat = useMemo(() => lines.map(l => l.t).join("\n"), [lines]);
  const reduce = useMemo(() => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [pos, setPos] = useState(reduce ? flat.length : 0);
  const [loaded, setLoaded] = useState(reduce);
  const [done, setDone] = useState(reduce);
  const [ret, setRet] = useState(false);
  const [scale, setScale] = useState(1);
  const [full, setFull] = useState(false);
  const posRef = useRef(reduce ? flat.length : 0), keys = useRef({}), box = useRef(null), sheet = useRef(null), text = useRef(null), cur = useRef(null);
  const doneRef = useRef(onDone); doneRef.current = onDone;

  // fit the 440px drawing into narrow screens
  useLayoutEffect(() => {
    const el = box.current, fit = () => setScale(Math.min(1, el.clientWidth / W));
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const press = ch => {
    const name = ch === " " ? "space" : /[A-Za-z,.]/.test(ch) ? ch.toUpperCase() : ALL_KEYS[Math.floor(Math.random() * ALL_KEYS.length)];
    const el = keys.current[name];
    if (!el) return;
    el.classList.add("down"); setTimeout(() => el.classList.remove("down"), 85);
  };

  useEffect(() => {
    if (reduce) { doneRef.current?.(); return undefined; }
    let alive = true, timer = 0;
    const finish = () => { setDone(true); setRet(true); setTimeout(() => setRet(false), 450); doneRef.current?.(); };
    const tick = () => {
      if (!alive) return;
      const i = posRef.current;
      if (i >= flat.length) return finish();
      const ch = flat[i];
      posRef.current = i + 1; setPos(i + 1);
      let wait = 20 + Math.random() * 34;
      if (ch === "\n") { setRet(true); setTimeout(() => alive && setRet(false), 420); wait = flat[i - 1] === "\n" ? 170 : 430; }
      else { press(ch); if (ch === " ") wait = 16; }
      timer = setTimeout(tick, wait);
    };
    const start = requestAnimationFrame(() => setLoaded(true));         // paper feeds in
    timer = setTimeout(tick, 1100);
    return () => { alive = false; clearTimeout(timer); cancelAnimationFrame(start); };
  }, [flat, reduce]);

  const skip = () => { posRef.current = flat.length; setPos(flat.length); setDone(true); doneRef.current?.(); };

  // paper position: while typing, the line being typed sits just above the roller; when finished the whole bill is shown
  useLayoutEffect(() => {
    const el = sheet.current; if (!el) return;
    let y;
    if (!loaded) y = WIN_H + 10;
    else if (done) y = -Math.max(0, (text.current?.offsetHeight || 0) + 10 - (WIN_H - 30));
    else y = SPOT - (cur.current?.offsetTop ?? 24);
    el.style.transform = `translateY(${y}px)`;
  }, [pos, loaded, done]);

  const typed = flat.slice(0, pos).split("\n"), col = done ? 0 : Math.min(typed[typed.length - 1].length, MAX_COL);
  const shiftX = -(col / MAX_COL) * SHIFT;

  return <div className="tw-box" ref={box} style={{ height: H * scale }}>
    <div className="tw" style={{ transform: `scale(${scale})` }} role="img" aria-label={`Payment receipt for ${payment.title}, total paid ₹${payment.amount}`}>
      <div className={`tw-carriage ${ret ? "ret" : ""}`} style={{ transform: `translateX(${shiftX}px)` }}>
        <div className={`tw-win ${done ? "open" : ""}`} onClick={() => done && setFull(true)} title={done ? "Click to view the full bill" : undefined}>
          <div className={`tw-sheet ${done ? "done" : ""}`} ref={sheet}>
            <div className="tw-text" ref={text}>
              {typed.map((t, i) => <div key={i} ref={i === typed.length - 1 ? cur : null} className={`tw-l ${lines[i]?.k || ""}`}>{t || "\u00A0"}{i === typed.length - 1 && !done && <i className="tw-cur" />}{done && lines[i]?.k === "b" && <span className="tw-stamp" aria-hidden="true">PAID</span>}</div>)}
            </div>
          </div>
        </div>
        <svg className="tw-layer" viewBox="0 0 440 230" aria-hidden="true">
          <defs>
            <linearGradient id="tw-rol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62626d" /><stop offset=".5" stopColor="#1f1f27" /><stop offset="1" stopColor="#0d0d12" /></linearGradient>
            <radialGradient id="tw-knob" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#b3b3ba" /></radialGradient>
          </defs>
          <rect x="44" y="14" width="352" height="26" rx="13" fill="url(#tw-rol)" /><rect x="52" y="17" width="336" height="5" rx="2.5" fill="rgba(255,255,255,.18)" />
          {[30, 410].map(x => <g key={x}><rect x={x - 12} y="22" width="26" height="10" fill="#8f8f98" /><circle cx={x} cy="27" r="14" fill="url(#tw-knob)" stroke="#8c8c94" /><circle cx={x} cy="27" r="5" fill="#777782" /></g>)}
          <rect x="72" y="8" width="296" height="4" rx="2" fill="#d4d4da" />
        </svg>
      </div>
      <svg className="tw-layer" viewBox="0 0 440 230" aria-hidden="true">
        <defs>
          <linearGradient id="tw-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0645a" /><stop offset=".55" stopColor="#d63d36" /><stop offset="1" stopColor="#a82a26" /></linearGradient>
          <radialGradient id="tw-key" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d6d6d0" /></radialGradient>
        </defs>
        <ellipse cx="220" cy="222" rx="214" ry="9" fill="rgba(0,0,0,.16)" />
        <path d="M26 62Q26 46 46 46H394Q414 46 414 62V124L438 202Q441 220 420 220H20Q-1 220 2 202L26 124Z" fill="url(#tw-red)" />
        <path d="M46 48H394" stroke="rgba(255,255,255,.5)" strokeWidth="2" strokeLinecap="round" />
        <rect x="160" y="54" width="120" height="18" rx="5" fill="#f3efe6" /><text x="220" y="66.5" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="2" fill="#8f2a26" fontFamily="ui-monospace,Menlo,monospace">PIXELGENIX</text>
        <rect x="54" y="82" width="332" height="118" rx="14" fill="#1e1e24" stroke="rgba(0,0,0,.4)" strokeWidth="3" />
        {ROWS.map((row, r) => [...row].map((k, i) => {
          const x = 220 - ((row.length - 1) * 31) / 2 + i * 31, y = 102 + r * 28;
          return <g key={k} className="tw-key" ref={el => { if (el) keys.current[k] = el; }}><circle cx={x} cy={y} r="11.5" fill="#9b9ba3" /><circle cx={x} cy={y} r="9.5" fill="url(#tw-key)" /><text x={x} y={y + 3.2} textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2a31" fontFamily="ui-monospace,Menlo,monospace">{k}</text></g>;
        }))}
        <g className="tw-key" ref={el => { if (el) keys.current.space = el; }}><rect x="118" y="178" width="204" height="12" rx="6" fill="#9b9ba3" /><rect x="120" y="179" width="200" height="9" rx="4.5" fill="url(#tw-key)" /></g>
        <g className={`tw-lever ${ret ? "ret" : ""}`}><line x1="44" y1="30" x2="12" y2="-2" stroke="#2a2a31" strokeWidth="5" strokeLinecap="round" /><circle cx="12" cy="-2" r="5" fill="#2a2a31" /></g>
      </svg>
    </div>
    {!done && <button type="button" className="tw-skip" onClick={skip}>Skip</button>}
    {done && <button type="button" className="tw-skip view" onClick={() => setFull(true)}><Maximize2 size={13} />View bill</button>}
    {full && createPortal(<BillView payment={payment} user={user} onClose={() => setFull(false)} />, document.body)}
    <div className="tw-sr">{lines.map((l, i) => <p key={i}>{l.t}</p>)}</div>
  </div>;
}

/** Print / Download buttons, same size and style side by side. */
export function InvoiceActions({ payment, user, show = true }) {
  return <div className={`tw-actions ${show ? "show" : ""}`} aria-hidden={!show}>
    <button type="button" className="tw-btn" tabIndex={show ? 0 : -1} onClick={() => printInvoice(payment, user)}><Printer size={16} />Print / Save as PDF</button>
    <button type="button" className="tw-btn ghost" tabIndex={show ? 0 : -1} onClick={() => downloadInvoice(payment, user)}><Download size={16} />Download</button>
  </div>;
}

/** Clean, readable full-size bill (opens when the finished paper or "View bill" is clicked). */
function BillView({ payment, user, onClose }) {
  useEffect(() => {
    const esc = e => { if (e.key === "Escape") onClose(); };
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden"; addEventListener("keydown", esc);
    return () => { document.body.style.overflow = old; removeEventListener("keydown", esc); };
  }, [onClose]);
  const d = v => new Date(v).toLocaleDateString("en-IN");
  return <div className="tw-modal tw-full" role="dialog" aria-modal="true" aria-label="Your bill" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="tw-modal-card tw-bill">
      <button type="button" className="tw-x" onClick={onClose} aria-label="Close"><X size={17} /></button>
      <span className="tw-paid">PAID</span>
      <h3>PIXELGenix IT Solutions</h3><p className="tw-muted">Payment receipt</p>
      <dl>
        <div><dt>Billed to</dt><dd>{user?.name}<br />{user?.email}</dd></div>
        <div><dt>Order</dt><dd>{payment.orderId}</dd></div>
        <div><dt>Date</dt><dd>{d(payment.date)}</dd></div>
        <div><dt>Access until</dt><dd>{d(payment.expiresAt)}</dd></div>
      </dl>
      <table><thead><tr><th>Video</th><th>Amount</th></tr></thead><tbody><tr><td>{payment.title}</td><td>₹{payment.amount}</td></tr></tbody><tfoot><tr><th>Total paid</th><th>₹{payment.amount}</th></tr></tfoot></table>
      <InvoiceActions payment={payment} user={user} />
    </div>
  </div>;
}
