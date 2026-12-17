"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { analyse } from "./passwordStrength";
import { request } from "../../api";

export default function NewPassword({ email, proof, onDone }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (!analyse(password).canContinue) return setError("Use 8+ characters with at least one capital, number or symbol. Avoid common words.");
    if (password !== confirm) return setError("Both passwords must match.");
    setBusy(true); setError("");
    try {
      await request("/learn/auth/forgot/reset", { method: "POST", body: JSON.stringify({ email, password, proof }) });
      onDone();
    } catch (e) { setError(e.message); setBusy(false); }
  };
  const field = (label, value, set) => <label className="acc-field"><span>{label}</span>
    <input type={show ? "text" : "password"} autoComplete="new-password" maxLength={72} value={value} onChange={e => { set(e.target.value); setError(""); }} /></label>;

  return <form onSubmit={submit} noValidate>
    <h1 className="acc-h1">Set a new password</h1>
    <p className="acc-sub">At least 8 characters.</p>
    <div className="acc-body" style={{ marginTop: 20 }}>
      {field("New password", password, setPassword)}
      {field("Confirm password", confirm, setConfirm)}
      <button type="button" className="acc-link" onClick={() => setShow(v => !v)} style={{ display: "flex", gap: 6, marginBottom: 12 }}>{show ? <EyeOff size={16} /> : <Eye size={16} />}{show ? "Hide" : "Show"} passwords</button>
      {error && <p role="alert" className="acc-err">{error}</p>}
      <button type="submit" className="acc-btn" disabled={busy}>{busy ? <><span className="acc-spin" />Saving</> : "Change password"}</button>
    </div>
  </form>;
}
