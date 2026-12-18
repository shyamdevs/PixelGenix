"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import InvoiceTypewriter, { InvoiceActions } from "../../profile/InvoiceTypewriter";

/** Shown right after a payment succeeds: the bill is typed out on the typewriter. It is also saved under Profile > Payments. */
export default function PurchaseBill({ payment, user, onClose }) {
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    const esc = e => { if (e.key === "Escape") onClose(); };
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden"; addEventListener("keydown", esc);
    return () => { document.body.style.overflow = old; removeEventListener("keydown", esc); };
  }, [onClose]);
  return <div className="tw-modal" role="dialog" aria-modal="true" aria-label="Payment receipt" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="tw-modal-card">
      <button type="button" className="tw-x" onClick={onClose} aria-label="Close"><X size={17} /></button>
      <p className="tw-ok"><CheckCircle2 size={22} />Payment successful</p>
      <p className="tw-sub">{typed ? "Here is your bill. You can print or download it." : "Typing out your bill…"}</p>
      <div className="tw-stage"><InvoiceTypewriter payment={payment} user={user} onDone={() => setTyped(true)} /></div>
      <InvoiceActions payment={payment} user={user} show={typed} />
      <a className="tw-link" href="/profile?tab=payments">You can see this bill anytime in Profile → Classes bill</a>
    </div>
  </div>;
}
