"use client";
import { useRef, useState, useEffect } from "react";
const layers = [
  ["hero", "Hero", "Level up"],
  ["accent", "Hero emphasis", "your skills."],
  [
    "intro",
    "Introduction",
    "Build real projects with PixelGenix mentors. Turn your first brief into work you can show.",
  ],
  [
    "why",
    "Why intern",
    "More than an internship. A foundation for your future.",
  ],
  ["roles", "Internship opportunities", "Choose your track."],
  ["people", "Intern directory", "Meet our interns."],
  ["learn", "Learning", "Skills you can show."],
  ["path", "Internship journey", "From first brief to final demo."],
  ["briefs", "Projects", "Try a project brief."],
  ["stories", "Intern success stories", "In their words."],
  ["faq", "Eligibility & FAQ", "Before you apply."],
  ["apply", "Application form", "What would you like to build?"],
];
export default function InternStudio({ value, save, notice }) {
  const [content, change] = useState(value || {}),
    [layer, select] = useState("hero"),
    [phone, resize] = useState(false);
  const ref = useRef(null),
    [scale, setScale] = useState(0.55);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setScale(Math.max(0.15, Math.min(1, entry.contentRect.width / 1280))),
    );
    observer.observe(ref.current.parentElement);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    function ready(e) {
      if (
        e.origin === location.origin &&
        e.source === ref.current?.contentWindow &&
        e.data?.kind === "pg-intern-ready"
      )
        send();
    }
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [content, layer]);
  const send = () =>
    ref.current?.contentWindow?.postMessage(
      { kind: "pg-intern-preview", content, layer },
      location.origin,
    );
  useEffect(() => {
    send();
  }, [content, layer, phone]);
  return (
    <div className="space-y-4">
      <div className="im-tools">
        <button
          type="button"
          aria-pressed={!phone}
          onClick={() => resize(false)}
        >
          Desktop
        </button>
        <button type="button" aria-pressed={phone} onClick={() => resize(true)}>
          Mobile
        </button>
        <button className="im-save" type="button" onClick={() => save(content)}>
          Save design
        </button>
        <a
          href="/services/internship"
          target="_blank"
          rel="noopener noreferrer"
        >
          View live ↗
        </a>
      </div>
      <p role="status">{notice}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <h3>Page layers</h3>
          {layers.map(([id, name, placeholder]) => (
            <div key={id} style={{ marginTop: 6 }}>
              <button
                type="button"
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: id === layer ? "#d8edff" : "white",
                  padding: 10,
                  color: "#083572",
                  borderRadius: 8,
                }}
                onClick={() => select(id)}
              >
                {name}
              </button>
              {id === layer && (
                <label>
                  Display text
                  <textarea
                    rows={3}
                    maxLength={id==="hero"||id==="accent"?24:id==="intro"?180:95}
                    placeholder={placeholder} value={content[id] ?? ""}
                    onChange={(e) =>
                      change({ ...content, [id]: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => change({ ...content, [id]: "" })}
                  >
                    Use original heading
                  </button>
                </label>
              )}
            </div>
          ))}
        </div>
        <div
          style={{
            flex: "4 1 480px",
            minWidth: 0,
            position: "sticky",
            top: 12,
            alignSelf: "start",
            overflow: "hidden",
            background: "#d9ecfa",
            borderRadius: 16,
          }}
        >
          <iframe
            ref={ref}
            title="Internship design preview"
            onLoad={send}
            src="/services/internship?internPreview=1"
            style={{
              display: "block",
              margin: "auto",
              width: phone ? 390 : 1280,
              maxWidth: phone ? "100%" : "none",
              height: phone ? 720 : 850,
              border: 0,
              zoom: phone ? 1 : scale,
            }}
          />
        </div>
      </div>
    </div>
  );
}
