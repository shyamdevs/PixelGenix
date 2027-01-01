"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Clipboard,
  Eye,
  EyeOff,
  LockKeyhole,
  Check,
} from "lucide-react";
import Brand from "../Brand";
import { post, deviceDetails } from "./adminAccess";
import "./adminAccess.css";
const wait = (n) => new Promise((resolve) => setTimeout(resolve, n));
export default function AdminLogin({ onLogin }) {
  const [challenge, setChallenge] = useState(""),
    [otp, setOtp] = useState(""),
    [recovery, setRecovery] = useState(false);
  const [phase, setPhase] = useState("ready"),
    [error, setError] = useState(""),
    [field, setField] = useState(""),
    [show, setShow] = useState(false);
  const [deviceName, setName] = useState("");
  const [until, setUntil] = useState(0),
    [left, setLeft] = useState(0);
  const input = useRef(),
    pending = useRef(false);
  const busy = phase !== "ready";
  const lock = (seconds) => {
    setLeft(seconds);
    setUntil(Date.now() + seconds * 1000);
    setChallenge("");
    setOtp("");
    setRecovery(false);
    setError("");
  };
  useEffect(() => {
    let live = true;
    post("status").catch((e) => {
      if (live && e.data?.seconds) lock(e.data.seconds);
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => {
      const n = Math.ceil((until - Date.now()) / 1000);
      if (n <= 0) {
        setUntil(0);
        setLeft(0);
      } else setLeft(n);
    }, 500);
    return () => clearInterval(timer);
  }, [until]);
  useEffect(() => {
    if (challenge && !busy) input.current?.focus();
  }, [challenge, recovery, busy]);
  function back() {
    if (pending.current) return;
    setChallenge("");
    setRecovery(false);
    setOtp("");
    setError("");
    setPhase("ready");
  }
  useEffect(() => {
    const pop = () => {
      if (location.hash !== "#verify") back();
    };
    window.addEventListener("hashchange", pop);
    return () => window.removeEventListener("hashchange", pop);
  }, []);
  async function run(body) {
    if (pending.current || until) return;
    pending.current = true;
    setPhase("checking");
    setError("");
    setField("");
    try {
      if (!challenge) {
        const result = await post("login", body);
        if (!result.challenge)
          throw Error("Update the admin server before signing in.");
        setShow(false);
        setChallenge(result.challenge);
        location.hash = "verify";
      } else {
        const data = await post("verify", {
          challenge,
          otp: body,
          details: { ...(await deviceDetails()), deviceName },
        });
        if (!data.token) throw Error("Unable to verify. Try again.");
        setPhase("success");
        await wait(1550);
        history.replaceState(null, "", location.pathname + location.search);
        onLogin(data);
        return;
      }
    } catch (e) {
      const d = e.data || {};
      setField(d.field || "");
      setError(
        d.remaining != null
          ? e.message +
              " " +
              d.remaining +
              " " +
              (d.remaining === 1 ? "attempt" : "attempts") +
              " left."
          : e.message,
      );
      if (challenge) {
        setPhase("wrong");
        await wait(1150);
        setOtp("");
        if (d.expired) {
          setChallenge("");
          setRecovery(false);
        }
      }
      if (d.seconds) lock(d.seconds);
    } finally {
      pending.current = false;
      setPhase("ready");
    }
  }
  function fill(value) {
    if (pending.current) return;
    const v = recovery
      ? value.replace(/[\s-]/g, "").slice(0, 24)
      : value.replace(/\D/g, "").slice(0, 6);
    setOtp(v);
    setError("");
    if (!recovery && v.length === 6) {
      input.current?.blur();
      run(v);
    }
  }
  const success = phase === "success";
  return (
    <main className="pg-access">
      <section className={"pg-gate " + (challenge ? "pg-verify " : "") + phase}>
        <div className="pg-brand">
          <Brand />
        </div>
        {until ? (
          <div role="alert">
            <LockKeyhole size={38} />
            <h1>Sign-in locked</h1>
            <p>Five failed attempts. Try again in this browser after</p>
            <strong className="pg-clock">
              {[Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
                .map((v) => String(v).padStart(2, "0"))
                .join(" : ")}
            </strong>
          </div>
        ) : !challenge ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            <small>ADMINISTRATOR ACCESS</small>
            <h1>
              Welcome <em>back.</em>
            </h1>
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                aria-invalid={field === "email"}
              />
            </label>
            <label htmlFor="pg-pass">Password</label>
            <div className="pg-pass">
              <input
                id="pg-pass"
                name="password"
                required
                maxLength={256}
                autoComplete="current-password"
                type={show ? "text" : "password"}
                aria-invalid={field === "password"}
              />
              <button
                type="button"
                aria-pressed={show}
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
            <details className="pg-device-label">
              <summary>Name this device (optional)</summary>
              <input
                value={deviceName}
                maxLength={48}
                autoComplete="off"
                aria-label="Device name"
                placeholder="Office laptop"
                onChange={(e) => setName(e.target.value)}
              />
            </details>
            <LockNotice />
            <p role="alert">{error}</p>
            <button className="pg-go" disabled={busy}>
              {busy ? "Checking…" : "Continue"} <ArrowRight size={18} />
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (otp.length === (recovery ? 24 : 6)) run(otp);
            }}
          >
            <div aria-live="polite">
              <h1>
                {success
                  ? "You’re in"
                  : phase === "wrong"
                    ? "Check your code"
                    : recovery
                      ? "Recovery code"
                      : "Enter the 6-digit code"}
              </h1>
              <p className={error ? "pg-error" : ""}>
                {error ||
                  (success
                    ? "Opening your workspace…"
                    : busy
                      ? "Checking your code…"
                      : recovery
                        ? "Use one of your saved single-use codes."
                        : "Open your authenticator app to continue.")}
              </p>
            </div>
            {!success && <LockNotice />}
            {recovery ? (
              <input
                ref={input}
                aria-label="Recovery code"
                value={otp}
                onChange={(e) => fill(e.target.value)}
                readOnly={busy}
                autoComplete="off"
              />
            ) : (
              <div className="pg-scene">
                <div className="pg-track" aria-hidden="true">
                  <i className="pg-swing">
                    <b />
                  </i>
                  {Array.from({ length: 6 }, (_, i) => (
                    <span
                      key={i}
                      style={{ "--i": i }}
                      className={otp[i] ? "filled" : ""}
                    >
                      <b>{otp[i]}</b>
                    </span>
                  ))}
                </div>
                <input
                  ref={input}
                  aria-label="Six digit authenticator code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => fill(e.target.value)}
                  readOnly={busy}
                />
                <div className="pg-done">
                  <Check /> Verified
                </div>
              </div>
            )}
            {!success && (
              <>
                <div className="pg-options">
                  {recovery ? (
                    <button
                      className="pg-go"
                      disabled={busy || otp.length !== 24}
                    >
                      Verify recovery code
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          fill(await navigator.clipboard.readText());
                        } catch {
                          setError("Paste with your keyboard instead.");
                          input.current?.focus();
                        }
                      }}
                    >
                      <Clipboard size={15} /> Paste code
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setRecovery(!recovery);
                      setOtp("");
                      setError("");
                    }}
                  >
                    {recovery ? "Use authenticator" : "Use recovery code"}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    back();
                    history.replaceState(
                      null,
                      "",
                      location.pathname + location.search,
                    );
                  }}
                >
                  <ArrowLeft size={14} /> Back to sign-in
                </button>
              </>
            )}
          </form>
        )}
      </section>
    </main>
  );
}

function LockNotice() {
  return (
    <div className="pg-lock-note">
      <LockKeyhole size={16} />
      <span>
        5 failed attempts across sign-in and 2FA lock this browser for{" "}
        <b>24 hours</b>.
      </span>
    </div>
  );
}
