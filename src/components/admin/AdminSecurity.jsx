"use client";
import { useEffect, useState, useRef } from "react";
import { request } from "../../api";
import { post } from "./adminAccess";
import {
  Eye,
  EyeOff,
  MapPin,
  Mail,
  KeyRound,
  ScanLine,
  Ticket,
  ArrowUpRight,
  Monitor,
  Smartphone,
  LogOut,
  X,
  Check,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import "./securityPanel.css";
const options = [
  ["email", Mail, "Update where you sign in and receive codes."],
  ["password", KeyRound, "Set a new password for this account."],
  ["authenticator", ScanLine, "Pair a new device using a QR code."],
  ["recovery", Ticket, "Create ten single-use backup codes."],
];
function Secret({ label, name, ...rest }) {
  const [show, toggle] = useState(false);
  return (
    <div className="vx-field">
      <label htmlFor={"vx-" + name}>{label}</label>
      <div>
        <input
          {...rest}
          id={"vx-" + name}
          name={name}
          type={show ? "text" : "password"}
        />
        <button
          type="button"
          aria-label={(show ? "Hide " : "Show ") + label.split(" ·")[0]}
          aria-pressed={show}
          onClick={() => toggle(!show)}
        >
          {show ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}
function Device({ session: s, revoke, busy, token }) {
  const [lookup, setLookup] = useState(null);
  const [checking, setChecking] = useState(false);
  async function checkNetwork() {
    setChecking(true);
    try {
      const result = await request("/auth/security?localNetwork=1", { token });
      if (!result.ip) throw Error("Update the backend to check the public IP.");
      setLookup(result);
    } catch (error) {
      setLookup({ error: error.message });
    } finally {
      setChecking(false);
    }
  }
  const d = s.details || {};
  const loopback = ["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(d.ip);
  const now = s.current && s.currentNetwork;
  const changed = now?.ip && now.ip !== d.ip;
  const sameArea = !changed && now?.location;
  const area = d.location || sameArea;
  const stamp = (t) =>
    t
      ? new Date(t).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Unavailable";
  const ua = s.agent || "";
  const os = /android/i.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Macintosh/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  const browser = /Edg/.test(ua)
    ? "Edge"
    : /OPR/.test(ua)
      ? "Opera"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome|CriOS/.test(ua)
          ? "Chrome"
          : /Safari/.test(ua)
            ? "Safari"
            : "Browser";
  const Icon = /iOS|Android/.test(os) ? Smartphone : Monitor;
  return (
    <article>
      <Icon size={21} />
      <div className="vx-device">
        <strong>
          {d.deviceName || [browser, os].filter(Boolean).join(" on ")}
        </strong>
        {d.deviceName && <p>{[browser, os].filter(Boolean).join(" on ")}</p>}
        <p>
          {d.model ||
            (/iPad/.test(ua)
              ? "iPad"
              : /iPhone/.test(ua)
                ? "iPhone"
                : Icon === Smartphone
                  ? "Mobile device"
                  : "Computer")}{" "}
          · {s.method}
        </p>
        <p>
          <MapPin size={14} />{" "}
          {area
            ? area + (d.location ? " (approx.)" : " (current, approx.)")
            : loopback
              ? "Localhost · same computer"
              : "Sign-in location not recorded"}
        </p>
        <p>
          Sign-in IP{" "}
          <b style={{ overflowWrap: "anywhere" }}>{d.ip || "Not recorded"}</b>
        </p>
        {changed && (
          <p style={{ overflowWrap: "anywhere" }}>
            Current IP <b>{now.ip}</b>
            {now.location && " · " + now.location + " (approx.)"}
          </p>
        )}
        {s.current && s.localCheck && (
          <div style={{ margin: "10px 0", overflowWrap: "anywhere" }}>
            {lookup?.ip && (
              <div role="status">
                <p>
                  Current public IP <b>{lookup.ip}</b>
                </p>
                <p>
                  {lookup.location
                    ? lookup.location + " (approx.)"
                    : "No area returned"}
                </p>
              </div>
            )}
            {lookup?.error && <p role="alert">{lookup.error}</p>}
            <button
              type="button"
              disabled={checking}
              style={{
                fontWeight: 700,
                fontSize: 13,
                color: "var(--pg-secondary-ink)",
              }}
              onClick={checkNetwork}
            >
              {checking
                ? "Checking…"
                : lookup?.ip
                  ? "Refresh public IP"
                  : "Check public IP"}
            </button>
            <p>
              Checks this local server’s current network with IPinfo. Sign-in
              details stay unchanged.
            </p>
          </div>
        )}
        <details>
          <summary>Device details</summary>
          <dl>
            {[
              ["Signed in", stamp(s.created)],
              ["Last activity", stamp(s.lastSeen)],
              ["Session ends by", stamp(s.expires)],
              ["Time zone", d.zone],
              ["Language", d.language],
              ["Screen", d.screenSize],
              ["User agent", ua],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v || "Unavailable"}</dd>
              </div>
            ))}
          </dl>
        </details>
        {!s.current && (
          <button
            type="button"
            className="vx-end"
            disabled={busy}
            onClick={() => revoke(s.publicId)}
          >
            Sign out this session
          </button>
        )}
        {s.current && (
          <small>
            <i /> Current session
          </small>
        )}
      </div>
    </article>
  );
}
function Emblem() {
  return (
    <svg className="vx-art" viewBox="0 0 600 200" aria-hidden="true">
      <defs>
        <linearGradient id="vxGlass" x2="0.8" y2="1">
          <stop stopColor="#d4fbff" />
          <stop offset=".45" stopColor="#55b9ff" />
          <stop offset="1" stopColor="#1164d9" />
        </linearGradient>
        <linearGradient id="vxFace" x2=".4" y2="1">
          <stop stopColor="#338bff" />
          <stop offset="1" stopColor="#052168" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#b7edff" strokeWidth=".7" opacity=".36">
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${185 + i * 3} C 190 ${160 - i * 7} 287 ${-100 + i * 14} 610 ${52 + i * 5}`}
          />
        ))}
      </g>
      <g transform="translate(414 100)">
        <circle
          r="91"
          stroke="#8addff"
          opacity=".38"
          fill="none"
          strokeDasharray="1 6"
        />
        <g className="vx-orbit">
          <circle r="79" stroke="#91e3ff" fill="none" opacity=".42" />
          <circle cy="-79" r="4" fill="#ff9550" />
          <circle cy="79" r="2.8" fill="white" />
        </g>
        <g className="vx-shield">
          <path
            d="M0 -59 Q22 -43 51 -40 C51 10 45 40 0 62 C-45 40 -51 10 -51 -40 Q-22 -43 0 -59Z"
            fill="url(#vxGlass)"
            stroke="#cbf1ff"
            strokeWidth="2"
          />
          <path
            d="M0 -47 Q22 -34 41 -32 Q41 29 0 50 Q-41 29 -41 -32 Q-22 -34 0 -47Z"
            fill="url(#vxFace)"
            stroke="#a7e9ff"
          />
          <path
            d="M0 -45 Q22 -33 40 -31 Q40 28 0 49Z"
            fill="#9beaff"
            opacity=".15"
          />
          <path
            className="vx-check"
            d="M-19 0 L-6 13 L21 -15"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </g>
    </svg>
  );
}
function Sheet({ children, close, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="vx-dialog"
      aria-labelledby="vx-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <button
        type="button"
        className="vx-close"
        aria-label="Close"
        disabled={busy}
        onClick={close}
      >
        <X size={18} />
      </button>
      {children}
    </dialog>
  );
}

const actions = {
  email: "Change email",
  password: "Change password",
  authenticator: "Replace authenticator",
  recovery: "Generate recovery codes",
  logoutAll: "Sign out everywhere",
};
export default function AdminSecurity({ token, onLogout, onCodes }) {
  const [info, setInfo] = useState(null),
    [action, select] = useState(""),
    [message, say] = useState(""),
    [busy, setBusy] = useState(false),
    [pending, setPending] = useState(null);
  const [retry, refresh] = useState(0);
  useEffect(() => {
    request("/auth/security", { token })
      .then(setInfo)
      .catch((e) => say(e.message));
  }, [token, retry]);
  function reset(a) {
    select(a);
    say("");
    setPending(null);
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (action === "password" && f.value !== f.repeat)
      return say("Passwords do not match.");
    if (action === "password" && Array.from(f.value).length < 8)
      return say("Use at least 8 characters.");
    delete f.repeat;
    setBusy(true);
    say("");
    try {
      const data = pending
        ? await post(
            "confirm",
            { pending: pending.pending, code: f.code },
            token,
          )
        : await post("security", { action, ...f }, token);
      if (data.pending) {
        const qr = data.uri
          ? await (
              await import("qrcode")
            ).default.toDataURL(data.uri, { width: 220 })
          : null;
        setPending({ pending: data.pending, qr });
      } else if (data.codes) onCodes(data.codes);
      else if (data.signOut) await onLogout();
    } catch (err) {
      say(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function revoke(publicId) {
    if (
      !window.confirm(
        "Sign out this session? The device will need to sign in again.",
      )
    )
      return;
    setBusy(true);
    say("");
    try {
      await post("revoke", { publicId }, token);
      refresh((n) => n + 1);
    } catch (err) {
      say(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!info)
    return (
      <div className="vx-box" role="status">
        {message || "Loading account…"}
        {message && (
          <button
            onClick={() => {
              say("");
              refresh((n) => n + 1);
            }}
          >
            Try again
          </button>
        )}
      </div>
    );
  return (
    <section className="vx-root">
      <div className="vx-banner">
        <Emblem />
        <div>
          <span>
            <ShieldCheck size={16} /> ADMINISTRATOR
          </span>
          <h2>{info.email}</h2>
          <div className="vx-meta">
            <span>
              <Check size={15} /> Authenticator enabled
            </span>
            <span>
              <Ticket size={15} /> {info.remaining} recovery codes left
            </span>
          </div>
        </div>
      </div>
      <div className="vx-guard">
        <ShieldCheck size={21} />
        <div>
          <strong>Theft protection is on</strong>
          <p>
            Automatic sign-out after 15 minutes idle or 10 minutes in the
            background. Save your edits before leaving.
          </p>
          {info.remaining <= 2 && (
            <p>
              {info.remaining === 0
                ? "No recovery codes left."
                : "Running low on recovery codes."}{" "}
              <button type="button" onClick={() => reset("recovery")}>
                Generate a new set
              </button>{" "}
              with your authenticator. Each code works once.
            </p>
          )}
        </div>
      </div>
      <div className="vx-grid">
        <div className="vx-box">
          <h3>Sign-in & recovery</h3>
          {options.map(([a, Icon, note], i) => (
            <button
              key={a}
              type="button"
              className="vx-row"
              style={{ "--order": i }}
              onClick={() => reset(a)}
            >
              <span>
                <Icon size={20} />
              </span>
              <div>
                <strong>{actions[a]}</strong>
                <p>{note}</p>
              </div>
              <ArrowUpRight size={18} />
            </button>
          ))}
        </div>
        <div className="vx-box vx-sessions">
          <h3>
            Active sessions <span>{info.sessions.length}</span>
            <button
              type="button"
              aria-label="Refresh sessions"
              onClick={() => {
                say("");
                refresh((n) => n + 1);
              }}
            >
              <RefreshCw size={16} />
            </button>
          </h3>
          <div>
            {[...info.sessions]
              .sort((a, b) => Number(b.current) - Number(a.current))
              .map((s, i) => (
                <Device
                  key={s.publicId || i}
                  session={s}
                  token={token}
                  busy={busy}
                  revoke={revoke}
                />
              ))}
          </div>
          <button
            type="button"
            className="vx-end"
            onClick={() => reset("logoutAll")}
          >
            <LogOut size={16} />
            Sign out everywhere
          </button>
          {!action && message && <p role="alert">{message}</p>}
        </div>
      </div>
      {info.activity !== undefined && (
        <section className="vx-box vx-history">
          <h3>
            Security activity <span>Last 30 days</span>
          </h3>
          <p>Up to 30 recent events. Locations are approximate.</p>
          {info.activity === null ? (
            <p role="alert">Activity is temporarily unavailable.</p>
          ) : !info.activity.length ? (
            <p>No events recorded yet.</p>
          ) : (
            <ol>
              {info.activity.map((e, i) => (
                <li key={e.at + i} data-warning={e.warning}>
                  <div>
                    <strong>{e.label}</strong>
                    <small>
                      {[e.ip, e.location].filter(Boolean).join(" · ") ||
                        "Network unavailable"}
                    </small>
                  </div>
                  <time dateTime={e.at}>{new Date(e.at).toLocaleString()}</time>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
      {action && (
        <Sheet close={() => reset("")} busy={busy}>
          <form
            key={action + (pending ? "confirm" : "start")}
            onSubmit={submit}
          >
            <h2 id="vx-title">{actions[action]}</h2>
            {pending ? (
              <>
                {pending.qr ? (
                  <>
                    <p>
                      Scan with your new authenticator. The old one stays active
                      until you confirm.
                    </p>
                    <img
                      src={pending.qr}
                      width="220"
                      height="220"
                      alt="Private authenticator setup QR"
                    />
                  </>
                ) : (
                  <p>
                    Check your new email for a code. It expires in ten minutes.
                  </p>
                )}
                <label>
                  New six-digit code
                  <input
                    name="code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    required
                    autoComplete="one-time-code"
                  />
                </label>
              </>
            ) : (
              <>
                <p>
                  Completing this action signs you out everywhere.{" "}
                  {action === "authenticator"
                    ? "Generate fresh recovery codes after signing in again."
                    : action === "recovery"
                      ? "This replaces all existing recovery codes."
                      : ""}
                </p>
                <Secret
                  name="password"
                  label="Current password"
                  required
                  autoComplete="current-password"
                />
                {action === "password" &&
                  ["value", "repeat"].map((n, i) => (
                    <Secret
                      key={n}
                      label={
                        i
                          ? "Confirm password"
                          : "New password · 8 characters minimum"
                      }
                      name={n}
                      minLength={8}
                      maxLength={256}
                      required
                      autoComplete="new-password"
                    />
                  ))}
                {action === "email" && (
                  <label>
                    New email address
                    <input type="email" name="value" required />
                  </label>
                )}
                <label>
                  Fresh authenticator code or unused recovery code
                  <input
                    name="otp"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}|[a-fA-F0-9]{24}"
                    required
                  />
                </label>
              </>
            )}
            <button className="vx-primary" disabled={busy}>
              {busy
                ? "Working…"
                : pending
                  ? "Confirm change"
                  : action === "email"
                    ? "Send verification code"
                    : action === "authenticator"
                      ? "Create new QR"
                      : actions[action]}
            </button>
            <button type="button" disabled={busy} onClick={() => reset("")}>
              Cancel
            </button>
            <p role="alert">{message}</p>
          </form>
        </Sheet>
      )}
    </section>
  );
}
export function RecoverySheet({ codes, onLogout }) {
  return (
    <section className="vx-box vx-codes">
      <h2>Save your recovery codes now</h2>
      <p>
        Each code works once. Store them privately. Your previous codes and
        sessions have expired.
      </p>
      <pre>{codes.join("\n")}</pre>
      <a
        download="PixelGenix-recovery.txt"
        href={
          "data:text/plain;charset=utf-8," +
          encodeURIComponent(codes.join("\n"))
        }
      >
        Download codes
      </a>
      <button onClick={onLogout}>Done · Sign in again</button>
    </section>
  );
}
