"use client";

import { useState } from "react";

export function Section({ title, hint, button, onSubmit, children }) {
  const [state, setState] = useState({ busy: false, error: "", ok: "" });
  const submit = async event => {
    event.preventDefault(); setState({ busy: true, error: "", ok: "" });
    try { const ok = await onSubmit(); setState({ busy: false, error: "", ok: ok || "Saved" }); }
    catch (e) { setState({ busy: false, error: e.message, ok: "" }); }
  };
  return <form className="pf-card" onSubmit={submit} noValidate>
    <h2>{title}</h2>{hint && <p>{hint}</p>}
    {children}
    {state.error && <p role="alert" className="acc-err">{state.error}</p>}
    {state.ok && <p role="status" className="pf-ok">{state.ok}</p>}
    <button className="acc-btn" disabled={state.busy}>{state.busy ? "Please wait" : button}</button>
  </form>;
}

export function Field({ label, value, onChange, area, ...rest }) {
  const Tag = area ? "textarea" : "input";
  return <label className="acc-field"><span>{label}</span><Tag {...rest} value={value} onChange={event => onChange(event.target.value)} /></label>;
}
