"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  ScanLine,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import { request } from "../../api";
import { registrationInput, registration } from "./fields.mjs";
import Paper, { pretty } from "./Paper";
import { details, notes, signature, criteria, dates } from "./fields.mjs";
import "./credential.css";
function Seal() {
  return (
    <svg className="pc-seal" viewBox="-200 -200 400 400" aria-hidden="true">
      <g>
        {Array.from({ length: 54 }, (_, i) => (
          <ellipse
            key={i}
            rx="181"
            ry="113"
            transform={"rotate(" + i * 3.333 + ")"}
            fill="none"
            stroke="currentColor"
            strokeWidth=".85"
          />
        ))}
      </g>
      <circle
        r="103"
        stroke="currentColor"
        strokeDasharray="2 5"
        strokeWidth="7"
        fill="none"
      />
      <path
        d="M-41 0 L-10 31 49 -32"
        stroke="#ff914f"
        strokeWidth="13"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Data({ fields, r }) {
  return (
    <dl>
      {Object.entries(fields).map(
        ([k, label]) =>
          r[k] && (
            <div key={k}>
              <dt>{label}</dt>
              <dd>{dates.includes(k) ? pretty(r[k]) : r[k]}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
export default function Verify() {
  const [key, setKey] = useState(null),
    [r, set] = useState(null),
    [error, err] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    function reset() {
      setKey(location.hash.slice(1));
      set(null);
      err("");
    }
    reset();
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    err("");
    try {
      const data = await request("/intern-credentials/verify", {
        method: "POST",
        body: JSON.stringify({
          key,
          reg: registration(e.currentTarget.elements.reg.value),
        }),
      });
      if (location.hash.slice(1) === key) {
        set(data.record);
        window.scrollTo(0, 0);
      }
    } catch (e) {
      err(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="pc pc-public">
      <div className="pc-nav">
        <a href="/">
          PIXEL<span>Genix</span> <small>IT SOLUTIONS</small>
        </a>
        {r ? (
          <button
            onClick={() => {
              set(null);
              window.scrollTo(0, 0);
            }}
          >
            <ArrowLeft />
            Close record
          </button>
        ) : (
          <span>
            <LockKeyhole /> Certificate verification
          </span>
        )}
      </div>
      {!r ? (
        <div className="pc-gate">
          <div className="pc-engraving">
            <Seal />
            <i />
          </div>
          <form onSubmit={submit}>
            <small>INTERNSHIP RECORDS</small>
            <h1>
              Verify your <em>certificate.</em>
            </h1>
            {key === null ? (
              "Loading…"
            ) : /^[a-f0-9]{48}$/.test(key) ? (
              <>
                <p>
                  Enter the student registration number printed beside the QR
                  code on your certificate. Match uppercase and lowercase
                  letters exactly. Space inserts a hyphen.
                </p>
                <label>
                  Student reg. no.
                  <input
                    name="reg"
                    onInput={registrationInput}
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck="false"
                    maxLength={40}
                    required
                    placeholder="Enter registration number"
                  />
                </label>
                {error && <p role="alert">{error}</p>}
                <button disabled={busy}>
                  {busy ? "Checking…" : "Verify certificate"} <ArrowRight />
                </button>
              </>
            ) : (
              <p>
                <ScanLine /> Scan the QR code on your PixelGenix certificate to
                open the verification form.
              </p>
            )}
          </form>
        </div>
      ) : (
        <article className="pc-record">
          <div className="pc-head">
            <Seal />
            <small>
              <BadgeCheck /> VERIFIED INTERNSHIP
            </small>
            <h1>{r.name}</h1>
            <p>{r.domain}</p>
            <strong>
              {pretty(r.start)} — {pretty(r.end)}
            </strong>
          </div>
          <div className="pc-columns">
            <div>
              <section>
                <h2>Intern details</h2>
                <Data fields={details} r={r} />
              </section>
              <section>
                <h2>Performance matrix</h2>
                {criteria.map((c, i) => (
                  <div className="pc-rating" key={c}>
                    {c}
                    <strong>{r.ratings[i]}</strong>
                  </div>
                ))}
                <div className="pc-grade">
                  {r.overall} · {r.recommend}
                </div>
              </section>
              <section className="pc-feedback">
                <h2>Work & feedback</h2>
                <Data fields={notes} r={r} />
              </section>
              <section>
                <h2>Certification & signatory</h2>
                <Data fields={signature} r={r} />
              </section>
            </div>
            <aside>
              <section>
                <h2>Certificate</h2>
                <Paper record={r} secret={key} />
                <p>
                  Anyone with this QR and registration number can view the full
                  evaluation. Share it only with people you trust.
                </p>
              </section>
            </aside>
          </div>
        </article>
      )}
    </main>
  );
}
