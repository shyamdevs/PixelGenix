"use client";
import { useEffect, useRef, useState } from "react";
import { request } from "../../api";
import { getStudent } from "../../lib/studentAuth";
import InvoiceTypewriter, { InvoiceActions } from "./InvoiceTypewriter";

const TEXT = {
  classes: { title: "Classes bill", intro: "Select a class payment to see its bill.", empty: "No class payments yet." },
  templates: { title: "Template pack", intro: "Select a template pack to see its bill.", empty: "You have not bought a template pack yet." },
};

/** type "classes": bills of the classes bought. type "templates": the template packs (plans) bought on the Templates page. */
export default function Payments({ user, type = "classes" }) {
  const words = TEXT[type] || TEXT.classes;
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [typed, setTyped] = useState(false);
  const [error, setError] = useState("");
  const stage = useRef(null);
  useEffect(() => { setList(null); setOpen(null); request(`/learn/payments?type=${type}`, { token: getStudent()?.token }).then(setList).catch(e => setError(e.message)); }, [type]);
  const pick = p => {
    if (open?.id === p.id) return;
    setTyped(false); setOpen(p);
    setTimeout(() => stage.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  };

  return <section className="pf-card">
    <h2>{words.title}</h2><p>{words.intro}</p>
    {error && <p className="acc-err">{error}</p>}
    {list && !list.length && <p>{words.empty}</p>}
    {list?.map(p => <div key={p.id} className="pf-row"><button type="button" aria-current={open?.id === p.id ? "true" : undefined} onClick={() => pick(p)}><span>{p.title}</span><b>₹{p.amount}</b></button></div>)}
    {open && <div ref={stage} className="pf-bill">
      <div className="tw-stage"><InvoiceTypewriter key={open.id} payment={open} user={user} onDone={() => setTyped(true)} /></div>
      <InvoiceActions payment={open} user={user} show={typed} />
    </div>}
  </section>;
}
