"use client";
import { useState } from "react";
import { request } from "../../../api";
const lines = list => (list || []).filter(Boolean);
export default function CourseHero({ course }) {
  const p = course.page || {};
  const [phone, setPhone] = useState("");
  const [batch, setBatch] = useState(lines(p.batches)[0] || "");
  const [status, setStatus] = useState("");
  const enroll = event => {
    event.preventDefault();
    const answers = [{ label: "Mobile number", value: phone, kind: "tel" }, { label: "Course", value: course.name }, { label: "Batch", value: batch }];
    request("/messages", { method: "POST", body: JSON.stringify({ answers }) }).then(() => setStatus("Thank you, we will contact you soon.")).catch(e => setStatus(e.message));
  };
  return <section className="bg-blue-700 px-5 py-16 text-white">
    <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <div className="flex flex-wrap gap-3">{lines(p.tags).map((t, i) => <span key={i} className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">{t}</span>)}</div>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{course.name}<span className="block text-yellow-200">{p.highlight}</span></h1>
        <ul className="mt-8 space-y-4 rounded-xl bg-white/10 p-6">{p.steps?.map((s, i) => <li key={i}><b>{s.title} - </b>{s.text}</li>)}</ul>
        <div className="mt-6 rounded-xl bg-white/10 p-5">
          <p className="font-bold">{p.duration}</p>
          {p.fee && <p className="mt-3 text-sm">Course fee<b className="block text-2xl text-yellow-200">₹{p.fee}</b></p>}
          {p.certLogos?.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">Certifications from
            {p.certLogos.map((c, i) => c.logo && <img key={i} src={c.logo} alt="" className="h-11 rounded bg-white p-1" />)}</div>}
        </div>
      </div>
      <form onSubmit={enroll} className="space-y-3 rounded-xl bg-white p-6 text-pg-ink">
        <label className="block text-sm">Mobile number (+91)<input required type="tel" pattern="[6-9][0-9]{9}" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 w-full rounded border p-3" /></label>
        {lines(p.batches).length > 0 && <label className="block text-sm">Choose batch<select value={batch} onChange={e => setBatch(e.target.value)} className="mt-1 w-full rounded border p-3">{lines(p.batches).map(b => <option key={b}>{b}</option>)}</select></label>}
        {p.fee && <p className="text-xl">₹{p.fee}</p>}
        {p.refund && <p className="rounded bg-green-50 p-3 text-sm text-green-700">{p.refund}</p>}
        <button className="w-full rounded bg-sky-500 py-3 font-bold text-white">{p.button || "Enroll now"}</button>
        {status && <p role="status" className="text-sm">{status}</p>}
      </form>
    </div>
  </section>;
}
