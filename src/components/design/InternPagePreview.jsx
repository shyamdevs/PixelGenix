"use client";
import { useEffect, useRef, useState } from "react";

const sections = [
  ["Hero", ".ix-hero"],
  ["Studio sections", ".ds-root"],
  ["Why intern", "#why"],
  ["Internship opportunities", "#roles"],
  ["Intern profiles", "#interns"],
  ["What you will learn", ".ix-learn"],
  ["Internship journey", ".ix-path"],
  ["Project briefs", "#briefs"],
  ["Success stories", ".pg-stories"],
  ["Eligibility & FAQs", ".ix-faq"],
  ["Application form", "#apply"],
];
export function useInternPreview(active, st, leftTab) {
  const [live, show] = useState(true);
  const [target, jump] = useState(null);
  useEffect(() => {
    if (active && st.sel.sid) show(false);
  }, [active, st.sel.sid, st.sel.bid]);
  useEffect(() => {
    if (active && leftTab === "add") show(false);
  }, [active, leftTab]);
  return {
    live,
    show,
    target,
    go(selector) {
      st.select("");
      show(true);
      jump({ selector });
    },
  };
}
export function PageLinks({ control }) {
  return (
    <div className="border-b border-pg-primary/10 p-3">
      <div className="px-2 py-2 text-[10px] font-bold uppercase tracking-widest text-pg-muted">
        Page preview
      </div>
      {sections.map(([label, selector]) => (
        <button
          key={selector}
          type="button"
          className="block w-full rounded-lg px-2 py-2 text-left text-[11px] font-semibold text-pg-primary hover:bg-pg-bg"
          onClick={() => control.go(selector)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export default function InternPagePreview({ control, device, st, children }) {
  const host = useRef(null),
    frame = useRef(null);
  const [bounds, measure] = useState([0, 0]),
    [note, status] = useState("");
  const width = { desktop: 1440, tablet: 820, mobile: 390 }[device] || 1440;
  const scale = Math.min(1, Math.max(0.1, (bounds[0] - 20) / width));
  const height = Math.min(
    Math.max(350, bounds[1] - 26),
    scale * (device === "desktop" ? 900 : device === "tablet" ? 1100 : 844),
  );
  const preview = control.live;
  useEffect(() => {
    if (!preview) return;
    const observer = new ResizeObserver(([e]) =>
      measure([e.contentRect.width, e.contentRect.height]),
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [preview]);
  useEffect(() => {
    if (!preview) return;
    const el = frame.current;
    const send = () =>
      el.contentWindow?.postMessage(
        { type: "pg-intern-layout", design: st.design },
        location.origin,
      );
    function ready(e) {
      if (
        e.origin === location.origin &&
        e.source === el.contentWindow &&
        e.data?.type === "pg-intern-mounted"
      )
        send();
    }
    window.addEventListener("message", ready);
    el.addEventListener("load", send);
    send();
    return () => {
      window.removeEventListener("message", ready);
      el.removeEventListener("load", send);
    };
  }, [preview, st.design, st.replayKey]);
  useEffect(() => {
    status("");
    if (!preview || !control.target) return;
    const el = frame.current;
    let tries = 0;
    const timer = setInterval(() => {
      const doc = el.contentDocument;
      const node = doc?.querySelector(control.target.selector);
      if (node) {
        clearInterval(timer);
        const y = node.getBoundingClientRect().top + el.contentWindow.scrollY;
        el.contentWindow.scrollTo({
          top: Math.max(0, y - 84),
          behavior: "instant",
        });
      } else if (++tries === 45) {
        clearInterval(timer);
        status("This section has no visible content yet.");
      }
    }, 100);
    return () => clearInterval(timer);
  }, [preview, control.target, st.replayKey, device]);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-pg-primary/10 bg-white p-2">
        {["Full page", "Edit sections"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={preview === (i === 0)}
            onClick={() => control.show(i === 0)}
            className={
              "rounded-lg px-3 py-2 text-[11px] font-bold " +
              (preview === (i === 0)
                ? "bg-pg-primary text-white"
                : "bg-pg-bg text-pg-primary")
            }
          >
            {label}
          </button>
        ))}
        <span role="status" className="text-[10px] text-pg-muted">
          {note ||
            (preview
              ? width + "px · Scroll to explore"
              : "Edit custom sections below the hero")}
        </span>
      </div>
      {preview ? (
        <div
          ref={host}
          data-lenis-prevent=""
          className="min-w-0 flex-1 overflow-hidden bg-pg-bg"
          style={{ minHeight: 380, contain: "size" }}
        >
          <div
            style={{
              margin: "12px auto",
              height,
              width: width * scale,
              overflow: "hidden",
              borderRadius: 10,
              background: "white",
            }}
          >
            <iframe
              key={st.replayKey}
              ref={frame}
              title="Internship full page"
              src="/services/internship?studioPreview=1"
              style={{
                display: "block",
                border: 0,
                width,
                maxWidth: "none",
                height: Math.floor(height / scale),
                transform: "scale(" + scale + ")",
                transformOrigin: "top left",
              }}
            />
          </div>
        </div>
      ) : (
        children
      )}
    </>
  );
}
