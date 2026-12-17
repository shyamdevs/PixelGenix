"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, KeyRound, Mail, X } from "lucide-react";
import { request } from "../../api";

const LEN = 6;
const maskEmail = email => { const [local = "", domain = ""] = email.split("@"); return `${local.slice(0, 2)}${"•".repeat(Math.max(2, Math.min(5, local.length - 2)))}@${domain}`; };
const CONFETTI = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2, far = 70 + (i % 4) * 22;
  return { "--x": `${Math.cos(angle) * far}px`, "--y": `${Math.sin(angle) * far - 20}px`, "--rot": `${(i * 97) % 360}deg`, "--t": `${(i % 5) * 0.03}s`, "--c": ["#FF692A", "#3BA7F2", "#00C9DF", "#19166B", "#FFC83D", "#4ADE80"][i % 6] };
});

function Padlock({ digits }) {
  const cell = 196 / LEN;
  return <svg className="lk-lock" viewBox="0 0 260 172" aria-hidden="true">
    <defs><linearGradient id="lkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--lk-a)" }} /><stop offset="1" style={{ stopColor: "var(--lk-b)" }} /></linearGradient></defs>
    <path className="shackle" d="M78 80 V56 a52 52 0 0 1 104 0 V80" fill="none" stroke="url(#lkg)" strokeWidth="13" strokeLinecap="round" />
    <rect x="16" y="74" width="228" height="92" rx="20" fill="url(#lkg)" />
    <rect x="16" y="74" width="228" height="24" rx="20" fill="#fff" opacity=".25" />
    <rect x="32" y="90" width="196" height="60" rx="11" fill="#1b2230" />
    {digits.map((digit, i) => <g key={i} transform={`translate(${32 + cell * (i + 0.5)} 0)`}>
      <text y="106" textAnchor="middle" fontSize="13" fontWeight="800" fill="#f3d98b">{digit || "•"}</text>
      <g className="pinbar" style={{ "--i": i }}><rect x="-5" y="112" width="10" height="26" rx="3" fill="#cbd5e1" /><path d="M-5 120h10M-5 126h10M-5 132h10" stroke="#64748b" strokeWidth="1.5" /></g>
    </g>)}
  </svg>;
}

/** Sign-up step 2: the 6-digit email code. Each digit "cuts" a golden key; checking the code tests it in a padlock. */
export default function LockOtp({ email, base = "/learn/auth/register", devCode = "", startWait = 30, onVerified, onChangeEmail }) {
  const [digits, setDigits] = useState(Array(LEN).fill(""));
  const [phase, setPhase] = useState("idle"); // idle | busy | wrong | ok
  const [lock, setLock] = useState(false);     // show the padlock instead of the key
  const [note, setNote] = useState("");
  const [wait, setWait] = useState(startWait);
  const [dev, setDev] = useState(devCode);
  const [popped, setPopped] = useState(-1);
  const refs = useRef([]);
  const proof = useRef("");
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => { refs.current[0]?.focus(); return () => timers.current.forEach(clearTimeout); }, []);
  useEffect(() => { if (wait <= 0) return; const id = setTimeout(() => setWait(w => w - 1), 1000); return () => clearTimeout(id); }, [wait]);

  const verify = async code => {
    setPhase("busy"); setLock(true); setNote("");
    const started = Date.now();
    let result, failure;
    try { result = await request(`${base}/verify`, { method: "POST", body: JSON.stringify({ email, code }) }); } catch (error) { failure = error; }
    await new Promise(resolve => later(resolve, Math.max(0, 1200 - (Date.now() - started)))); // let the pins test for a moment
    if (result?.proof) { proof.current = result.proof; setPhase("ok"); return; }
    setPhase("wrong"); setNote(failure?.message || "Could not check the code.");
    later(() => { setDigits(Array(LEN).fill("")); setLock(false); refs.current[0]?.focus(); }, 1300);
  };

  const touch = () => { if (phase === "wrong") { setPhase("idle"); setNote(""); } };
  const setAt = (index, value) => {
    const next = [...digits]; next[index] = value; setDigits(next); setPopped(value ? index : -1);
    if (next.every(Boolean)) verify(next.join(""));
  };
  const onChange = (index, event) => {
    if (phase === "busy" || phase === "ok") return;
    touch();
    const value = event.target.value.replace(/\D/g, "").slice(-1);
    setAt(index, value);
    if (value && index < LEN - 1) refs.current[index + 1]?.focus();
  };
  const onKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) { event.preventDefault(); refs.current[index - 1]?.focus(); setAt(index - 1, ""); }
    if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < LEN - 1) refs.current[index + 1]?.focus();
  };
  const onPaste = event => {
    const text = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, LEN);
    if (!text) return;
    event.preventDefault(); touch();
    const next = Array.from({ length: LEN }, (_, i) => text[i] || "");
    setDigits(next); setPopped(text.length - 1);
    if (next.every(Boolean)) verify(next.join("")); else refs.current[text.length]?.focus();
  };

  const resend = async () => {
    try {
      const data = await request(`${base}/start`, { method: "POST", body: JSON.stringify({ email }) });
      setWait(data.resendIn || 30); setDev(data.devCode || ""); setDigits(Array(LEN).fill("")); setPhase("idle"); setNote("A new code is on its way."); refs.current[0]?.focus();
    } catch (error) { if (error.message) setNote(error.message); }
  };

  const filled = digits.filter(Boolean).length;
  const title = phase === "wrong" ? "That key didn't fit" : phase === "ok" ? "Email verified" : "Enter your code";
  const sub = phase === "wrong" ? "Check the code and cut a new key." : phase === "ok" ? "This email is confirmed." : <>We sent a 6-digit code to <b>{maskEmail(email)}</b></>;

  return <div className={`lk is-${phase} ${phase === "busy" ? "is-busy" : ""}`}>
    <span className="lk-badge"><Mail size={13} />Email verification</span>
    <h1 className="acc-h1" style={{ fontSize: 25 }}>{title}</h1>
    <p className="acc-sub" aria-live="polite">{sub}</p>

    <div className="lk-boxes" onPaste={onPaste}>
      {digits.map((digit, i) => <input key={i} ref={node => (refs.current[i] = node)} className={`lk-box ${digit ? "filled" : ""}`} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1}
        aria-label={`Digit ${i + 1} of ${LEN}`} value={digit} disabled={phase === "busy" || phase === "ok"} onChange={event => onChange(i, event)} onKeyDown={event => onKeyDown(i, event)} onFocus={event => event.target.select()} />)}
    </div>

    <div className="lk-stage">
      {!lock ? <>
        <div className="lk-rail" aria-hidden="true">{digits.map((digit, i) => <div className="lk-col" key={i}><span className={`lk-pin ${popped === i && digit ? "pop" : ""}`} style={{ height: digit ? 12 + Number(digit) * 6 : 0 }} /></div>)}</div>
        <div className="lk-key" aria-hidden="true" />
        <svg className="lk-bow" width="40" height="32" viewBox="0 0 40 32" aria-hidden="true"><defs><linearGradient id="lkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbe39a" /><stop offset="1" stopColor="#9a6a1d" /></linearGradient></defs><circle cx="12" cy="16" r="9" fill="url(#lkb)" /><circle cx="26" cy="9" r="7" fill="url(#lkb)" /><circle cx="29" cy="23" r="7" fill="url(#lkb)" /><circle cx="14" cy="16" r="3.2" fill="#7a5316" opacity=".55" /></svg>
      </> : <>
        <Padlock digits={digits} />
        {phase === "ok" && <><span className="lk-tick" style={{ left: "auto", right: "8%", marginLeft: 0, top: 0, width: 54, height: 54 }}><Check size={30} strokeWidth={3.4} /></span>
          <div className="acc-confetti" aria-hidden="true">{CONFETTI.map((style, i) => <span key={i} style={style} />)}</div></>}
      </>}
    </div>

    <p className="lk-status" aria-live="polite">
      {phase === "busy" ? "The pins are testing your key…" : phase === "ok" ? <><Check size={14} />Perfect fit — email confirmed</> : note ? note : <><KeyRound size={13} />Every digit cuts your key{filled ? ` · ${filled}/${LEN}` : ""}</>}
    </p>
    {dev && phase !== "ok" && <p className="lk-dev">Dev mode — email is not set up, so use this code: <b>{dev}</b></p>}

    <button type="button" className={`acc-btn ${phase === "ok" ? "ok" : phase === "wrong" ? "bad" : ""}`} disabled={phase === "ok" ? false : phase === "wrong" ? true : phase === "busy" || filled < LEN}
      onClick={() => phase === "ok" && onVerified(proof.current)}>
      {phase === "busy" ? <><span className="acc-spin" />Verifying</> : phase === "ok" ? <>Continue<ArrowRight size={17} /></> : phase === "wrong" ? <><X size={16} />Didn't fit</> : "Verify"}
    </button>
    <p className="acc-foot">Didn't get it? {wait > 0 ? <span>Resend in 0:{String(wait).padStart(2, "0")}</span> : <button type="button" className="acc-link" onClick={resend}>Resend code</button>}</p>
    <p className="acc-foot" style={{ marginTop: 6 }}>Wrong address? <button type="button" className="acc-link" onClick={onChangeEmail}>Change email</button></p>
  </div>;
}
