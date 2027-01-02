"use client";
import { useEffect, useRef, useState } from "react";
import "./vault.css";

// Only the number of occupied slots reaches the renderer.
function Mechanism({ count, phase }) {
  const canvas = useRef(null),
    engine = useRef(null),
    state = useRef({ count, phase });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const el = canvas.current;
    function fallback() {
      if (live) setReady(false);
    }
    el.addEventListener("webglcontextlost", fallback);
    import("./lockScene")
      .then(({ mountLock }) => {
        if (!live) return;
        engine.current = mountLock(el, state.current);
        setReady(true);
      })
      .catch(fallback);
    return () => {
      live = false;
      el.removeEventListener("webglcontextlost", fallback);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    state.current = { count, phase };
    engine.current?.update(state.current);
  }, [count, phase]);
  return (
    <div className="vault-art" aria-hidden="true">
      <canvas
        ref={canvas}
        width="320"
        height="454"
        style={{ display: ready ? "block" : "none" }}
      />
      {!ready && (
        <svg className="vault-fallback" viewBox="0 0 320 454">
          <path
            d="M100 188v-48a60 60 0 0 1 120 0v48"
            stroke="#879999"
            strokeWidth="32"
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x="31"
            y="155"
            width="258"
            height="250"
            rx="55"
            fill="#edf5f3"
          />
          {[-135, 106, -60, 158, -102, 62].map((angle, i) => (
            <g
              key={i}
              style={{
                transformOrigin: "160px 280px",
                transform:
                  "rotate(" +
                  (i < count && phase !== "wrong" ? 0 : angle) +
                  "deg)",
              }}
            >
              <circle
                cx="160"
                cy="280"
                r={38 + i * 12}
                fill="none"
                stroke="#98aaa7"
                strokeWidth="2"
              />
              <rect
                x="155"
                y={237 - i * 12}
                width="10"
                height="10"
                fill={phase === "success" ? "#098964" : "#ed6041"}
              />
            </g>
          ))}
          <text
            x="160"
            y="290"
            fontSize="32"
            textAnchor="middle"
            fill="#0b755d"
          >
            {phase === "success" ? "✓" : "●"}
          </text>
        </svg>
      )}
      <div>
        <i />
        {phase === "success" ? "Open" : "Locked"}
      </div>
    </div>
  );
}
export default function Vault({
  input,
  code,
  phase,
  error,
  fill,
  unlock,
  recover,
  back,
}) {
  const [visible, setVisible] = useState(-1);
  const [notice, say] = useState("");
  const busy = phase !== "ready",
    success = phase === "success",
    full = code.length === 6;
  useEffect(() => {
    say("");
    const timer = setTimeout(() => setVisible(-1), 340);
    return () => clearTimeout(timer);
  }, [code]);
  return (
    <main className="vault-page">
      <div className="vault-wrap">
        <section className={"vault " + phase}>
          <Mechanism count={code.length} phase={phase} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (full && !busy) unlock();
              else {
                say("Enter all six digits to unlock.");
                input.current?.focus();
              }
            }}
          >
            <h1>Open the studio</h1>
            <p>Every character turns one ring. Line up all six and it opens.</p>
            <div className="vault-label">Workspace</div>
            <div className="vault-name">PixelGenix</div>
            <label className="vault-label" htmlFor="vault-otp">
              Passcode
            </label>
            <div className="vault-code">
              <div aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <span
                    key={i}
                    className={
                      code[i] ? "entered" : i === code.length ? "cursor" : ""
                    }
                  >
                    {code[i] ? (visible === i ? code[i] : "•") : ""}
                  </span>
                ))}
              </div>
              <input
                id="vault-otp"
                aria-label="Six digit authenticator code"
                aria-describedby="vault-status vault-note"
                ref={input}
                value={code}
                autoComplete="one-time-code"
                inputMode="numeric"
                readOnly={busy}
                onChange={(e) => {
                  const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setVisible(
                    next.length === code.length + 1 ? next.length - 1 : -1,
                  );
                  fill(next);
                }}
              />
            </div>
            <button
              type="submit"
              className="vault-unlock"
              disabled={busy}
              data-full={full}
            >
              {success
                ? "Welcome in"
                : phase === "checking"
                  ? "Checking…"
                  : "Unlock"}
            </button>
            <div id="vault-status" role="status">
              {error ||
                notice ||
                (success
                  ? "Studio is open"
                  : code.length + " of 6 rings in line")}
            </div>
          </form>
        </section>
        <div className="vault-nav">
          <button type="button" disabled={busy} onClick={back}>
            ← Back to sign-in
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              try {
                fill(await navigator.clipboard.readText());
              } catch {
                say("Paste with your keyboard instead.");
                input.current?.focus();
              }
            }}
          >
            Paste code
          </button>
          <button type="button" disabled={busy} onClick={recover}>
            Use recovery code
          </button>
        </div>
        <p id="vault-note">
          Enter your authenticator code. Five failed attempts across sign-in and
          2FA lock this browser for 24 hours.
        </p>
      </div>
    </main>
  );
}
