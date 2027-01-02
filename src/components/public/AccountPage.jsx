"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import Navbar from "../Navbar";
import SiteFooter from "../SiteFooter";
import Brand from "../Brand";
import ArtPanel, { ProfileCard } from "../account/ArtPanel";
import LockOtp from "../account/LockOtp";
import PasswordStep from "../account/PasswordStep";
import ForgotPassword from "../account/ForgotPassword";
import PhotoStep from "../account/PhotoStep";
import { request } from "../../api";
import { getStudent, setStudent } from "../../lib/studentAuth";
import { showDeletedAlert } from "../../lib/accountAlerts";

const STEPS = ["Details", "Verify", "Password", "Photo"];
const CONFETTI = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2, far = 160 + (i % 5) * 40;
  return { "--x": `${Math.cos(angle) * far}px`, "--y": `${Math.sin(angle) * far * 0.7 - 40}px`, "--rot": `${(i * 83) % 360}deg`, "--t": `${(i % 7) * 0.04}s`, "--c": ["#FF692A", "#3BA7F2", "#00C9DF", "#fff", "#FFC83D", "#4ADE80"][i % 6] };
});

// only ever go back to a page on this site
const safeNext = value => (typeof value === "string" && /^\/(?!\/)/.test(value) ? value : "/");
const validEmail = value => /^\S+@\S+\.\S+$/.test(value);

function Stepper({ step }) {
  return <div className="acc-stepper" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
    {STEPS.map((label, i) => <div key={label} className={i < step ? "done" : i === step ? "now" : ""}><i /><span>{i < step && <Check size={13} strokeWidth={3.5} />}{label}</span></div>)}
  </div>;
}

export default function AccountPage() {
  const [menu, setMenu] = useState([]);
  const [mode, setMode] = useState("login");
  const [next, setNext] = useState("/");
  const [step, setStep] = useState(0);            // 0..3, then "welcome"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [proof, setProof] = useState("");
  const [photo, setPhoto] = useState("");         // cropped photo as a data URL ("" = none)
  const [avatarId, setAvatarId] = useState("");   // one of a1..a10 ("" = none)
  const [otp, setOtp] = useState({ dev: "", wait: 30 });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") setMode("signup");
    setNext(safeNext(params.get("next")));
    if (getStudent()) window.location.replace(safeNext(params.get("next"))); // already signed in
    request("/menu").then(setMenu).catch(() => {});
  }, []);

  const set = key => event => { setError(""); setForm(value => ({ ...value, [key]: event.target.value })); if (key === "email") setProof(""); };
  const switchMode = value => { setMode(value); setStep(0); setError(""); };
  const avatar = photo ? { kind: "photo", src: photo } : avatarId ? { kind: "avatar", id: avatarId } : null;
  const email = form.email.trim().toLowerCase();

  const login = async event => {
    event.preventDefault();
    if (!validEmail(email) || !form.password) return setError("Enter your email and password.");
    setBusy(true); setError("");
    try {
      const data = await request("/learn/auth/login", { method: "POST", body: JSON.stringify({ email, password: form.password, remember }) });
      setStudent(data, remember);
      window.location.assign(next);
    } catch (e) {
      setBusy(false);
      if (e.data?.code === "ACCOUNT_DELETED") {
        const password = form.password;
        showDeletedAlert({ reason: e.data.reason, recover: () => request("/learn/auth/recover-request", { method: "POST", body: JSON.stringify({ email, password }) }) })
          .then(choice => { if (choice === "new") switchMode("signup"); });
      } else setError(e.message);
    }
  };

  const sendCode = async event => {
    event.preventDefault();
    if (!form.name.trim()) return setError("Please enter your full name.");
    if (!validEmail(email)) return setError("Enter a valid email address.");
    if (proof) return setStep(2); // this email is already verified
    setBusy(true); setError("");
    try {
      const data = await request("/learn/auth/register/start", { method: "POST", body: JSON.stringify({ email }) });
      setOtp({ dev: data.devCode || "", wait: data.resendIn || 30 });
      setStep(1);
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  const createAccount = async () => {
    if (!photo && !avatarId) return setError("Upload a profile photo or choose one of the avatars.");
    setBusy(true); setError("");
    try {
      const body = { name: form.name.trim(), email, password: form.password, proof, ...(photo ? { photo } : { avatarId }) };
      const data = await request("/learn/auth/register", { method: "POST", body: JSON.stringify(body) });
      setStudent(data, true);
      setCreated(data); setStep("welcome");
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  const profile = { name: form.name, email, verified: Boolean(proof), avatar };
  const signup = mode === "signup";
  const stepNumber = typeof step === "number" ? step : 3;

  let body;
  if (mode === "forgot") {
    body = <ForgotPassword initialEmail={form.email} onBack={value => { setForm(v => ({ ...v, email: value, password: "" })); switchMode("login"); }} />;
  } else if (!signup) {
    body = <form onSubmit={login} noValidate className="acc-swap">
      <h1 className="acc-h1">Welcome back</h1>
      <p className="acc-sub">Log in to your Pixelgenix account.</p>
      <Tabs mode={mode} onChange={switchMode} />
      <div className="acc-body">
        <label className="acc-field"><span>Email</span><input type="email" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={set("email")} /></label>
        <label className="acc-field"><span>Password</span><input type={show ? "text" : "password"} placeholder="Your password" autoComplete="current-password" value={form.password} onChange={set("password")} style={{ paddingRight: 34 }} />
          <button type="button" className="acc-eye" onClick={() => setShow(v => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></label>
        <div className="acc-row"><label className="acc-check"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} />Keep me logged in</label><button type="button" className="acc-link" onClick={() => switchMode("forgot")}>Forgot password?</button></div>
        {error && <p role="alert" className="acc-err">{error}</p>}
        <button type="submit" className="acc-btn" disabled={busy}>{busy ? <><span className="acc-spin" />Logging in</> : "Log in"}</button>
        <p className="acc-bottom">New to Pixelgenix? <button type="button" className="acc-link" onClick={() => switchMode("signup")}>Create an account</button></p>
      </div>
    </form>;
  } else if (step === 0) {
    body = <form onSubmit={sendCode} noValidate className="acc-swap">
      <h1 className="acc-h1">Create your account</h1>
      <p className="acc-sub">Join Pixelgenix — it only takes a minute.</p>
      <Tabs mode={mode} onChange={switchMode} />
      <Stepper step={0} />
      <div className="acc-body">
        <label className="acc-field"><span>Full name</span><input placeholder="Your full name" autoComplete="name" maxLength={60} value={form.name} onChange={set("name")} autoFocus /></label>
        <label className="acc-field"><span>Email</span><input type="email" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={set("email")} /></label>
        {error && <p role="alert" className="acc-err">{error}</p>}
        <button type="submit" className="acc-btn" disabled={busy}>{busy ? <><span className="acc-spin" />Sending code</> : <>Continue<ArrowRight size={17} /></>}</button>
        <p className="acc-foot">We'll email you a 6-digit code right away to confirm it's you.</p>
        <p className="acc-bottom">Already have an account? <button type="button" className="acc-link" onClick={() => switchMode("login")}>Log in</button></p>
      </div>
    </form>;
  } else if (step === 1) {
    body = <div className="acc-swap"><Stepper step={1} /><div className="acc-body" style={{ marginTop: 20 }}>
      <LockOtp email={email} devCode={otp.dev} startWait={otp.wait} onChangeEmail={() => { setStep(0); setProof(""); }} onVerified={value => { setProof(value); setStep(2); }} />
    </div></div>;
  } else if (step === 2) {
    body = <div className="acc-swap"><Stepper step={2} /><div className="acc-body" style={{ marginTop: 18 }}>
      <PasswordStep value={form.password} onChange={value => setForm(v => ({ ...v, password: value }))} onDone={() => setStep(3)} />
    </div></div>;
  } else {
    body = <div className="acc-swap"><Stepper step={3} /><div className="acc-body" style={{ marginTop: 20 }}>
      <PhotoStep photo={photo} avatarId={avatarId} busy={busy} onPhoto={value => { setPhoto(value); if (value) setAvatarId(""); setError(""); }} onAvatar={id => { setAvatarId(id); setPhoto(""); setError(""); }} onSubmit={createAccount} />
      {error && <p role="alert" className="acc-err" style={{ marginTop: 14 }}>{error}</p>}
    </div></div>;
  }

  return <>
    <Navbar menu={menu} loading={false} />
    <main className="acc">
      <div className="acc-shell" data-mode={signup ? "signup" : "login"}>
        {step === "welcome" ? <section className="acc-welcome" aria-live="polite">
          <div className="acc-confetti" aria-hidden="true">{CONFETTI.map((style, i) => <span key={i} style={style} />)}</div>
          <div>
            <h2>Welcome to Pixelgenix, {(created?.name || form.name).trim().split(/\s+/)[0]} 👋</h2>
            <p>Your account is ready.</p>
            <ProfileCard name={created?.name || form.name} email={email} verified avatar={avatar} initials={form.name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase()} />
            <button type="button" className="acc-btn cta" onClick={() => window.location.assign(next)}>Continue<ArrowRight size={17} /></button>
          </div>
        </section> : <>
          <section className="acc-form"><div className="acc-form-inner">
            <div className="acc-top"><Brand compact /><span className="acc-step">{signup ? (step === 3 ? "Last step" : `Step ${stepNumber + 1} of ${STEPS.length}`) : ""}</span></div>
            {body}
          </div></section>
          <ArtPanel key={signup ? "signup" : "login"} variant={signup ? "signup" : "login"} profile={profile} />
        </>}
      </div>
    </main>
    <SiteFooter menu={menu} />
  </>;
}

function Tabs({ mode, onChange }) {
  return <div className="acc-tabs" role="tablist">
    {[["login", "Log in"], ["signup", "Sign up"]].map(([key, label]) => <button key={key} type="button" role="tab" className="acc-tab" aria-selected={mode === key} onClick={() => onChange(key)}>{label}</button>)}
  </div>;
}

