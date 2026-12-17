"use client";
import { useEffect, useRef, useState } from "react";
import { request } from "../../api";
import { getStudent } from "../../lib/studentAuth";
import InvoiceTypewriter, { InvoiceActions } from "./InvoiceTypewriter";

export default function Payments({ user }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [typed, setTyped] = useState(false);
  const [error, setError] = useState("");
  const stage = useRef(null);
  useEffect(() => { request("/learn/payments", { token: getStudent()?.token }).then(setList).catch(e => setError(e.message)); }, []);
  const pick = p => {
    if (open?.id === p.id) return;
    setTyped(false); setOpen(p);
    setTimeout(() => stage.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  };

  return <section className="pf-card">
    <h2>Payments</h2><p>Select a payment to see its invoice.</p>
    {error && <p className="acc-err">{error}</p>}
    {list && !list.length && <p>No payments yet.</p>}
    {list?.map(p => <div key={p.id} className="pf-row"><button type="button" aria-current={open?.id === p.id ? "true" : undefined} onClick={() => pick(p)}><span>{p.title}</span><b>₹{p.amount}</b></button></div>)}
    {open && <div ref={stage} className="pf-bill">
      <div className="tw-stage"><InvoiceTypewriter key={open.id} payment={open} user={user} onDone={() => setTyped(true)} /></div>
      <InvoiceActions payment={open} user={user} show={typed} />
    </div>}
  </section>;
}
