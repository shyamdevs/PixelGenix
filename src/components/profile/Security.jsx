"use client";

import { useState } from "react";
import { Field, Section } from "./ProfileForms";

export default function Security({ email, api, onEmail }) {
  const [mail, setMail] = useState({ email: "", current: "", code: "" });
  const [sent, setSent] = useState(null);
  const [pw, setPw] = useState({ current: "", password: "", confirm: "" });
  const m = key => value => setMail(v => ({ ...v, [key]: value }));
  const p = key => value => setPw(v => ({ ...v, [key]: value }));

  const changeEmail = async () => {
    if (!sent) {
      const data = await api("/email/start", "POST", mail);
      setSent({ dev: data.devCode });
      return "We sent a code to your new email.";
    }
    onEmail(await api("/email/verify", "POST", mail));
    setSent(null); setMail({ email: "", current: "", code: "" });
    return "Email changed.";
  };
  const changePassword = async () => {
    if (pw.password.length < 8) throw new Error("Use at least 8 characters.");
    if (pw.password !== pw.confirm) throw new Error("Both passwords must match.");
    await api("/password", "POST", pw);
    setPw({ current: "", password: "", confirm: "" });
    return "Password changed.";
  };

  return <>
    <Section title="Email address" hint={`Current: ${email}`} button={sent ? "Confirm new email" : "Send code"} onSubmit={changeEmail}>
      <Field label="New email" type="email" value={mail.email} onChange={m("email")} disabled={Boolean(sent)} />
      {!sent ? <Field label="Current password" type="password" autoComplete="current-password" value={mail.current} onChange={m("current")} />
        : <><Field label="6-digit code" inputMode="numeric" maxLength={6} value={mail.code} onChange={m("code")} />
          {sent.dev && <p>Dev mode code: <b>{sent.dev}</b></p>}
          <button type="button" className="acc-link" onClick={() => setSent(null)}>Use a different email</button></>}
    </Section>
    <Section title="Password" hint="At least 8 characters." button="Change password" onSubmit={changePassword}>
      <Field label="Current password" type="password" autoComplete="current-password" value={pw.current} onChange={p("current")} />
      <Field label="New password" type="password" autoComplete="new-password" value={pw.password} onChange={p("password")} />
      <Field label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm} onChange={p("confirm")} />
    </Section>
  </>;
}
