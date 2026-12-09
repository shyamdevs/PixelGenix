"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { request } from "../../../api";
import { FOOTER } from "../../footerConfig";
import { CONTACT_DEFAULTS, topicsOf } from "./contactConfig";
import "./contact.css";

/* Brio "Contact Desk" block, ported to React. Email / phone / address come from footerConfig.js, so they only need editing in one place.
   The "What is it about?" options come from the admin (pageContent.contactTopics); the texts can be edited in Design Studio.
   Submissions go to the existing public POST /api/messages route (channel "contact") and show up in the admin Messages panel. */
const FIELD_LABEL = { name: "Name", email: "Email", message: "Message" };

const errorFor = (name, value) => {
  const val = value.trim();
  if (!val) return name === "name" ? "Please enter your name." : name === "email" ? "Please enter your email address." : "Please write a brief message so we can help.";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "That email address looks incomplete.";
  return "";
};

function Words({ text, start = 0 }) {
  return text.split(" ").map((word, i) => <span key={i}><span className="hx-word" style={{ "--_wi": start + i }}>{word}</span>{" "}</span>);
}

export default function ContactDesk({ pageContent = {}, editing = false, preview = false, ...texts }) {
  const t = Object.fromEntries(Object.entries(CONTACT_DEFAULTS).map(([key, fallback]) => [key, String(texts[key] ?? "").trim() ? texts[key] : fallback]));
  const titleLines = String(t.title).split("\n").map(line => line.trim()).filter(Boolean).slice(0, 3);
  const topics = topicsOf(pageContent);
  const scope = useRef(null);
  const [values, setValues] = useState({ name: "", email: "", topic: "", message: "", website: "" });
  const topicId = topics.some(topic => topic.id === values.topic) ? values.topic : topics[0].id; // an option removed in admin falls back to the first
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | submitting | sent | error
  const [serverMessage, setServerMessage] = useState("");
  const [sentTopic, setSentTopic] = useState("");
  const sentRef = useRef(null);
  const touched = useRef(new Set());
  const { email, phone, address } = FOOTER.contact;

  // Entrance motion (skipped for reduced motion). Runs before first paint so nothing flashes.
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root || editing || preview || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return; // no entrance motion inside the Design Studio preview
    root.classList.add("hx-motion");
    const targets = [...root.querySelectorAll("[data-reveal]")];
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.setProperty("--_d", `${Number(el.dataset.revealDelay) || 0}ms`);
      el.classList.add("is-in");
      io.unobserve(el);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    targets.forEach(el => io.observe(el));
    return () => { io.disconnect(); root.classList.remove("hx-motion"); };
  }, [editing, preview]);

  const setField = (name, value) => {
    setValues(old => ({ ...old, [name]: value }));
    if (value.trim()) touched.current.add(name);
    if (errors[name]) setErrors(old => ({ ...old, [name]: errorFor(name, value) }));
  };
  const blur = name => { if (touched.current.has(name)) setErrors(old => ({ ...old, [name]: errorFor(name, values[name]) })); };

  const submit = async event => {
    event.preventDefault();
    if (editing || preview || state === "submitting") return; // nothing is sent from the Design Studio
    const found = {};
    for (const name of ["name", "email", "message"]) { touched.current.add(name); found[name] = errorFor(name, values[name]); }
    setErrors(found);
    const first = ["name", "email", "message"].find(name => found[name]);
    if (first) { scope.current?.querySelector(`#desk-${first}`)?.focus(); return; }
    setState("submitting"); setServerMessage("");
    const topicText = topics.find(topic => topic.id === topicId)?.label || "General";
    try {
      await request("/messages", {
        method: "POST",
        body: JSON.stringify({
          channel: "contact", formName: "Contact page", pagePath: window.location.pathname,
          name: values.name.trim(), email: values.email.trim(), website: values.website, // "website" is the spam honeypot
          answers: [
            { label: FIELD_LABEL.name, value: values.name, kind: "text" },
            { label: FIELD_LABEL.email, value: values.email, kind: "email" },
            { label: t.topicLabel, value: topicText, kind: "select" },
            { label: FIELD_LABEL.message, value: values.message, kind: "textarea" },
          ],
        }),
      });
      setSentTopic(topicText); setState("sent");
      setTimeout(() => sentRef.current?.focus(), 0);
    } catch (err) {
      setServerMessage(err instanceof TypeError ? "" : err.message || "");
      setState("error");
    }
  };

  const reset = () => {
    setValues({ name: "", email: "", topic: "", message: "", website: "" });
    setErrors({}); touched.current = new Set(); setState("idle");
    setTimeout(() => scope.current?.querySelector("#desk-name")?.focus(), 0);
  };

  const field = (name, label, props) => <div className="hx-field">
    <label className="hx-label" htmlFor={`desk-${name}`}>{label}</label>
    {props.as === "textarea"
      ? <textarea className="hx-input--line" id={`desk-${name}`} name={name} required value={values[name]} placeholder={props.placeholder} aria-invalid={errors[name] ? "true" : undefined} aria-describedby={`desk-${name}-err`} onChange={e => setField(name, e.target.value)} onBlur={() => blur(name)} />
      : <input className="hx-input--line" id={`desk-${name}`} name={name} type={props.type} autoComplete={props.autoComplete} required value={values[name]} placeholder={props.placeholder} aria-invalid={errors[name] ? "true" : undefined} aria-describedby={`desk-${name}-err`} onChange={e => setField(name, e.target.value)} onBlur={() => blur(name)} />}
    <p className="hx-field__error" id={`desk-${name}-err`} hidden={!errors[name]}>{errors[name]}</p>
  </div>;

  return <div ref={scope} className="hx-scope">
    <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><symbol id="i-arrow-right" viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" /></symbol></svg>
    <section id="contact" className="hx-section hx-desk" aria-labelledby="desk-title">
      <div className="hx-container hx-desk__inner">
        <div className="hx-desk__info">
          <div className="hx-desk__head">
            <span className="hx-sticker hx-sticker--coral hx-sticker--tilt-l" data-reveal="pop">{t.badge}</span>
            <h1 id="desk-title" className="hx-h2" data-reveal="words" data-split="">
              {titleLines.map((line, index) => <span key={index}>{index > 0 && <br />}<Words text={line} start={titleLines.slice(0, index).join(" ").split(" ").filter(Boolean).length} /></span>)}
            </h1>
            <p className="hx-lead" data-reveal="lift" data-reveal-delay="80">{t.lead}</p>
          </div>
          <dl className="hx-desk__details" data-reveal="lift" data-reveal-delay="140">
            {email && <div className="hx-desk__row"><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
            {phone && <div className="hx-desk__row"><dt>Phone</dt><dd><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></dd></div>}
            {address && <div className="hx-desk__row"><dt>Office</dt><dd>{address}</dd></div>}
          </dl>
        </div>

        <div className="hx-desk__panel">
          <form className="hx-desk__form" data-state={state} noValidate hidden={state === "sent"} onSubmit={submit}>
            {field("name", "Your name", { type: "text", autoComplete: "name", placeholder: "Your full name" })}
            {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
            <div className="hx-field">
              <label className="hx-label" htmlFor="desk-topic">{t.topicLabel}</label>
              <select className="hx-input--line" id="desk-topic" name="topic" value={topicId} onChange={e => setField("topic", e.target.value)}>
                {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
              </select>
            </div>
            {field("message", "Message", { as: "textarea", placeholder: "Tell us about your project, goals or question..." })}
            <input className="hx-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={e => setField("website", e.target.value)} />
            <div className="hx-desk__error-banner" role="alert" hidden={state !== "error"}>
              {serverMessage || "We could not send your message right now."} Your text is still here{email && <>, or email <a href={`mailto:${email}`}>{email}</a> directly</>}.
            </div>
            <div className="hx-desk__actions">
              <button className="hx-btn hx-btn--lg hx-desk__submit" type="submit" aria-disabled={state === "submitting" ? "true" : undefined} aria-busy={state === "submitting" ? "true" : undefined}>
                <span className="hx-desk__submit-label">{state === "submitting" ? "Sending..." : t.submitLabel}</span>
                <svg className="hx-icon hx-icon--arrow" aria-hidden="true"><use href="#i-arrow-right" /></svg>
              </button>
              <p className="hx-desk__note">{t.note}</p>
            </div>
          </form>
          <div className="hx-desk__sent" ref={sentRef} tabIndex={-1} role="status" aria-live="polite" hidden={state !== "sent"}>
            <span className="hx-sticker hx-sticker--mint hx-sticker--tilt-l">MESSAGE RECEIVED</span>
            <h2 className="hx-h3">{t.thanksTitle}</h2>
            <p className="hx-muted hx-desk__sent-body">Your note about <strong className="hx-desk__sent-topic">{sentTopic}</strong> has reached the Pixelgenix team. We will reply to you by email.</p>
            <button className="hx-btn hx-btn--ink hx-desk__reset" type="button" onClick={reset}>Send another message</button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
