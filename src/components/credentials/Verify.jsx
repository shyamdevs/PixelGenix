"use client";
import { useEffect, useState, useRef } from "react";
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
import { watchRecord } from "./privacy.mjs";
import { useAttempts } from "./useAttempts";
import Brand from "../Brand";
import { Scanner, Portrait } from "./Identity";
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
  const guard = useAttempts();
  const blocked = !guard.device || guard.locked;
  const [phase, change] = useState("idle"),
    serial = useRef(0);
  const [key, setKey] = useState(null),
    [r, set] = useState(null),
    [error, err] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    function reset() {
      serial.current++;
      change("idle");
      wait(false);
      setKey(location.hash.slice(1));
      set(null);
      err("");
    }
    reset();
    window.addEventListener("pagehide", reset);
    window.addEventListener("hashchange", reset);
    return () => {
      serial.current++;
      window.removeEventListener("pagehide", reset);
      window.removeEventListener("hashchange", reset);
    };
  }, []);
  useEffect(() => {
    if (!r) return;
    return watchRecord(window, document, () => {
      serial.current++;
      set(null);
      change("idle");
      err("Record closed for privacy. Enter your registration number again.");
    });
  }, [r]);
  async function submit(e) {
    e.preventDefault();
    if (busy || blocked || key === null) return;
    const attempt = ++serial.current;
    wait(true);
    change("checking");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const delay = (ms) =>
      new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms));
    const scan = delay(500);
    if (window.innerWidth <= 740) {
      e.currentTarget.elements.reg.blur();
      e.currentTarget.closest(".pc-gate")?.scrollIntoView({
        block: "start",
        behavior: reduced ? "instant" : "smooth",
      });
    }

    err("");
    try {
      const data = await request("/intern-credentials/verify", {
        method: "POST",
        body: JSON.stringify({
          key,
          device: guard.device,
          reg: registration(e.currentTarget.elements.reg.value),
        }),
      });
      await scan;
      if (attempt !== serial.current) return;
      if (key === "" ? !data.verified : !data.record)
        throw Error("Verification could not be completed. Please try again.");
      change("accepted");
      await delay(1050);
      if (attempt === serial.current && location.hash.slice(1) === key) {
        set(key === "" ? { direct: true, reg: data.reg } : data.record);
        window.scrollTo(0, 0);
      }
    } catch (e) {
      await scan;
      if (attempt !== serial.current) return;
      change(
        e.data?.code === "NO_MATCH" ||
          e.message.startsWith("No active certificate")
          ? "rejected"
          : "idle",
      );
      guard.result(e.data);
      err(e.data?.code === "DEVICE_LOCKED" ? "" : e.message);
    } finally {
      if (attempt === serial.current) wait(false);
    }
  }
  return (
    <main className="pc pc-public">
      <div className="pc-nav">
        <div className="id-wordmark">
          <Brand />
        </div>
        {r ? (
          <button
            onClick={() => {
              set(null);
              change("idle");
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
      {r?.direct ? (
        <div className="pc-gate">
          <div className="pc-engraving">
            <Scanner phase="accepted" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              set(null);
              change("idle");
            }}
          >
            <small>INTERNSHIP RECORDS</small>
            <h1 role="status">
              Certificate <em>verified.</em>
            </h1>
            <p>
              PixelGenix has an active certificate for registration number{" "}
              <strong style={{ overflowWrap: "anywhere" }}>{r.reg}</strong>.
            </p>
            <p>
              To see the full evaluation or download the certificate, open the
              original QR link and enter this number again.
            </p>
            <button type="submit">
              Verify another certificate <ArrowRight />
            </button>
          </form>
        </div>
      ) : !r ? (
        <div className="pc-gate">
          <div className="pc-engraving">
            <Scanner phase={guard.locked ? "rejected" : phase} />
          </div>
          <form key={key} onSubmit={submit}>
            <small>INTERNSHIP RECORDS</small>
            <h1>
              Verify your <em>certificate.</em>
            </h1>
            {key === null ? (
              "Loading…"
            ) : key === "" || /^[a-f0-9]{48}$/.test(key) ? (
              <>
                <p>
                  Enter the student registration number on your certificate.
                  Match uppercase and lowercase letters exactly. Space inserts a
                  hyphen.
                </p>
                {key === "" && (
                  <p>
                    Use this form to check certificate status. Open the original
                    QR link for the full record.
                  </p>
                )}
                <label>
                  Student reg. no.
                  <input
                    name="reg"
                    disabled={blocked}
                    readOnly={busy}
                    onInput={(e) => {
                      registrationInput(e);
                      err("");
                      change("idle");
                    }}
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck="false"
                    maxLength={40}
                    required
                    placeholder="Enter registration number"
                  />
                </label>
                {guard.error ? (
                  <div role="alert">
                    {guard.error}
                    <button type="button" onClick={guard.refresh}>
                      Retry
                    </button>
                  </div>
                ) : guard.locked ? (
                  <div className="pg-lock">
                    Five incorrect attempts. Verification is locked on this
                    browser for 24 hours. Time remaining
                    <strong role="timer">{guard.timer}</strong>
                  </div>
                ) : (
                  <>
                    {error && <p role="alert">{error}</p>}
                    {guard.info && (
                      <p className="pg-remaining">
                        {guard.info.remaining} of {guard.info.limit} attempts
                        remaining. Five incorrect entries in 24 hours lock this
                        browser for 24 hours.
                      </p>
                    )}
                  </>
                )}
                <button disabled={busy || blocked}>
                  {guard.locked
                    ? "Verification locked"
                    : !guard.device
                      ? "Checking access…"
                      : phase === "accepted"
                        ? "Verified"
                        : busy
                          ? "Checking…"
                          : "Verify certificate"}{" "}
                  <ArrowRight />
                </button>
              </>
            ) : (
              <p>
                <ScanLine /> This certificate link is invalid.{" "}
                <a href="/verify-internship">Check by registration number</a>.
              </p>
            )}
          </form>
        </div>
      ) : (
        <article className="pc-record">
          <div className="pc-head">
            <Portrait photo={r.photo} name={r.name} />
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
