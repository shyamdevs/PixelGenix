"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import LockOtp from "./LockOtp";
import NewPassword from "./NewPassword";
import { request } from "../../api";

/** Forgot password: email → OTP → new password + confirm → back to login. */
export default function ForgotPassword({ initialEmail = "", onBack }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState(initialEmail.trim().toLowerCase());
  const [otp, setOtp] = useState({ dev: "", wait: 30 });
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async event => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setBusy(true); setError("");
    try {
      const data = await request("/learn/auth/forgot/start", { method: "POST", body: JSON.stringify({ email }) });
      setOtp({ dev: data.devCode || "", wait: data.resendIn || 30 });
      setStep("code");
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  return <div key={step} className="acc-swap">
    {step === "email" && <form onSubmit={send} noValidate>
      <h1 className="acc-h1">Forgot password?</h1>
      <p className="acc-sub">We'll email you a 6-digit code.</p>
      <div className="acc-body" style={{ marginTop: 20 }}>
        <label className="acc-field"><span>Email</span><input type="email" autoComplete="email" placeholder="you@example.com" autoFocus value={email} onChange={e => { setEmail(e.target.value.trim().toLowerCase()); setError(""); }} /></label>
        {error && <p role="alert" className="acc-err">{error}</p>}
        <button type="submit" className="acc-btn" disabled={busy}>{busy ? <><span className="acc-spin" />Sending code</> : <>Send code<ArrowRight size={17} /></>}</button>
      </div>
    </form>}
    {step === "code" && <LockOtp base="/learn/auth/forgot" email={email} devCode={otp.dev} startWait={otp.wait} onChangeEmail={() => setStep("email")} onVerified={value => { setProof(value); setStep("password"); }} />}
    {step === "password" && <NewPassword email={email} proof={proof} onDone={() => setStep("done")} />}
    {step === "done" && <><h1 className="acc-h1"><Check size={24} /> Password changed</h1><p className="acc-sub">Log in with your new password.</p></>}
    <p className="acc-bottom"><button type="button" className="acc-link" onClick={() => onBack(email)}>Back to log in</button></p>
  </div>;
}
