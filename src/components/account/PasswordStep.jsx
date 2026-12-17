"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Clock, Eye, EyeOff, KeyRound, Sparkles } from "lucide-react";
import { analyse, suggestPassword } from "./passwordStrength";

// Glossy padlock; its colour follows the strength (CSS variables --pw-a / --pw-b set by the .l0 ... .l4 classes in account.css)
function Padlock({ done }) {
  return <svg className="pw-icon" viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="pwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--pw-a)" /><stop offset="1" stopColor="var(--pw-b)" /></linearGradient></defs>
    <path className="sh" d="M21 29 V21 a11 11 0 0 1 22 0 V29" fill="none" stroke="url(#pwg)" strokeWidth="6" strokeLinecap="round" />
    <rect x="11" y="28" width="42" height="30" rx="9" fill="url(#pwg)" />
    <rect x="13" y="29" width="38" height="12" rx="6" fill="#fff" opacity=".22" />
    {done ? <path d="M23 43 l6 6 l12 -13" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /> : <><circle cx="32" cy="41" r="4" fill="#fff" opacity=".9" /><rect x="30.5" y="43" width="3" height="8" rx="1.5" fill="#fff" opacity=".9" /></>}
  </svg>;
}

/** Sign-up step 3: create the password. Live strength bar, checklist, time-to-crack and a "Suggest strong" button. */
export default function PasswordStep({ value, onChange, onDone }) {
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  const info = analyse(value);
  useEffect(() => () => clearTimeout(timer.current), []);

  const suggest = () => { onChange(suggestPassword()); setShow(true); };
  const submit = event => {
    event.preventDefault();
    if (!info.canContinue || done) return;
    setDone(true);
    timer.current = setTimeout(onDone, 1100);
  };

  return <form onSubmit={submit} className={`pw l${info.level} ${done ? "done" : ""}`} noValidate>
    <Padlock done={done || info.level === 4} />
    <h1 className="acc-h1" style={{ fontSize: 24 }}>{done ? "You're all set" : "Create a password"}</h1>
    <p className="acc-sub">{done ? "Your password is ready." : "Make it long, mixed and hard to guess."}</p>

    <div className="pw-top"><label htmlFor="acc-pw">Password</label>
      <button type="button" className="pw-suggest" onClick={suggest} disabled={done}><Sparkles size={13} />Suggest strong</button></div>
    <div className="pw-input">
      <span className="pw-key"><KeyRound size={16} /></span>
      <input id="acc-pw" type={show ? "text" : "password"} value={value} onChange={event => onChange(event.target.value)} placeholder="Create a password" autoComplete="new-password" autoFocus disabled={done} maxLength={72} />
      <button type="button" className="acc-eye" style={{ position: "static", transform: "none" }} onClick={() => setShow(v => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>

    <div className="pw-row"><span>Password strength</span><span className="pw-label">{info.label || "—"}</span></div>
    <div className="pw-bar" style={{ "--s": info.level }} role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={info.level} aria-label="Password strength"><i /><u /><u /><u /></div>
    <p className={`pw-msg ${info.warning ? "warn" : ""}`} aria-live="polite">
      {info.warning ? <><AlertTriangle size={14} />{info.warning}</>
        : info.crack ? <><Clock size={14} />Time to crack · <b>{info.crack}</b></>
        : "Use 8+ characters with a mix of everything."}
    </p>

    <ul className="pw-list">{info.results.map(rule => <li key={rule.id} className={rule.ok ? "ok" : ""}><i>{rule.ok && <Check size={11} strokeWidth={4} />}</i>{rule.label}</li>)}</ul>

    <button type="submit" className={`acc-btn ${done ? "ok" : ""}`} disabled={!info.canContinue && !done}>{done ? <><Check size={17} />Password set</> : "Continue"}</button>
  </form>;
}
