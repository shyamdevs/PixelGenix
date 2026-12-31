"use client";
import { useEffect, useState, useRef } from "react";
import {
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  UserRound,
  Award,
  ClipboardCheck,
} from "lucide-react";
import { request } from "../../api";
import {
  details,
  notes,
  grades,
  signature,
  criteria,
  scale,
  recommendations,
  dates,
  optional,
  limit,
  validate,
  normalize,
  registration,
  registrationInput,
} from "./fields.mjs";
import { PhotoField } from "./Identity";
import { Upload } from "./Attachment";
import Paper, { address } from "./Paper";
import "./credential.css";
const endpoint = "/admin/intern-credentials";
const tabs = ["Details", "Performance Matrix", "Summary & Signatory"];
const icons = [UserRound, Award, ClipboardCheck];
const blank = () => ({
  ...Object.fromEntries(
    Object.keys({ ...details, ...notes, ...grades, ...signature }).map((k) => [
      k,
      "",
    ]),
  ),
  ratings: Array(8).fill(""),
  statement:
    "This is to certify that the above-mentioned intern has successfully completed the internship at PixelGenix IT Solutions.",
});
function Modal({ value, close, save, preview }) {
  const ref = useRef(null),
    [step, go] = useState(0),
    [v, set] = useState(value),
    [busy, wait] = useState(false),
    [error, err] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function jump(i) {
    go(i);
    err("");
    ref.current.scrollTop = 0;
  }
  function update(k, val) {
    set({ ...v, [k]: val });
    err("");
  }
  function inputs(fields) {
    return Object.entries(fields).map(([k, label]) => {
      const opts =
        k === "overall" ? scale : k === "recommend" ? recommendations : null;
      const props = {
        name: k,
        value: v[k],
        required: !optional.includes(k),
        onChange: (e) => update(k, e.target.value),
      };
      return (
        <label
          className={
            ["summary", "extra", "remarks", "statement", "domain"].includes(k)
              ? "pc-wide"
              : ""
          }
          key={k}
        >
          {label}
          {props.required && <b> *</b>}
          {opts ? (
            <select {...props}>
              <option value="">Select</option>
              {opts.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : k in notes || k === "statement" ? (
            <textarea {...props} rows={4} maxLength={limit(k)} />
          ) : (
            <input
              {...props}
              type={dates.includes(k) ? "date" : "text"}
              {...(k === "reg"
                ? {
                    onInput: registrationInput,
                    autoCapitalize: "none",
                    autoCorrect: "off",
                    spellCheck: false,
                    autoComplete: "off",
                  }
                : {})}
              readOnly={k === "reg" && !!v.revision}
              maxLength={limit(k)}
              list={k === "year" ? "pc-years" : undefined}
            />
          )}
        </label>
      );
    });
  }
  async function next(e) {
    e.preventDefault();
    for (let i = 0; i <= step; i++) {
      const msg = validate(v, i);
      if (msg) {
        jump(i);
        err(msg);
        return;
      }
    }
    if (step < 2) return jump(step + 1);
    wait(true);
    try {
      await save(
        v.attachment === value.attachment ? { ...v, attachment: undefined } : v,
      );
    } catch (e) {
      err(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <dialog
      ref={ref}
      className="pc-modal"
      data-lenis-prevent=""
      aria-label="Internship evaluation"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="pc-bar">
        <h2>
          {preview
            ? v.name
            : (v.revision ? "Edit" : "New") + " internship evaluation"}
        </h2>
        <button
          type="button"
          disabled={busy}
          aria-label="Close"
          onClick={close}
        >
          <X />
        </button>
      </div>
      {preview ? (
        <div className="pc-body">
          <Paper record={v} secret={v.key} />
          <p>QR destination · {address(v.key).split("#")[0]}</p>
          {/localhost|127\.0\.0\.1/.test(address(v.key)) && (
            <p role="alert">
              Local test only. Set NEXT_PUBLIC_CERTIFICATE_ORIGIN to your public
              website before distributing PDFs.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={next} className="pc-body" noValidate>
          <div className="pc-tabs">
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={step === i}
                  disabled={busy}
                  onClick={() => jump(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </div>
          <fieldset disabled={busy}>
            {step === 0 ? (
              <>
                <small>INTERN DETAILS</small>
                <PhotoField
                  photo={v.photo}
                  change={(x) => update("photo", x)}
                  wait={wait}
                  err={err}
                />
                <div className="pc-grid">{inputs(details)}</div>
                <datalist id="pc-years">
                  {Array.from(
                    { length: 12 },
                    (_, i) => new Date().getFullYear() + 1 - i,
                  ).map((y) => (
                    <option key={y} value={y + "-" + String(y + 1).slice(-2)} />
                  ))}
                </datalist>
                <p>
                  Registration numbers are case-sensitive, unique and permanent.
                  For a new number, use a separate record.
                </p>
              </>
            ) : step === 1 ? (
              <>
                <small>PERFORMANCE EVALUATION MATRIX</small>
                <p>Rate the intern across all eight criteria.</p>
                <div className="pc-matrix">
                  <div>
                    <strong>Criteria</strong>
                    {scale.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  {criteria.map((c, i) => (
                    <div key={c}>
                      <strong>{c}</strong>
                      {scale.map((s) => (
                        <label key={s}>
                          <input
                            type="radio"
                            name={"rating" + i}
                            aria-label={c + " · " + s}
                            checked={v.ratings[i] === s}
                            onChange={() =>
                              update(
                                "ratings",
                                v.ratings.map((x, j) => (i === j ? s : x)),
                              )
                            }
                          />
                          <span>{s}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                {[
                  ["WORK SUMMARY & FEEDBACK", notes],
                  ["OVERALL GRADES", grades],
                  ["CERTIFICATION & SIGNATORY", signature],
                ].map(([title, fields]) => (
                  <div key={title}>
                    <small>{title}</small>
                    <div className="pc-grid">{inputs(fields)}</div>
                  </div>
                ))}
                <Upload
                  file={v.attachment}
                  busy={wait}
                  error={err}
                  change={(f) => update("attachment", f)}
                />
                <p>
                  Anyone holding the certificate can access these details and
                  ratings. Confirm permission before issuing.
                </p>
              </>
            )}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="pc-actions">
            {step > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => jump(step - 1)}
              >
                <ArrowLeft />
                Back
              </button>
            )}
            <button type="submit" disabled={busy}>
              {busy
                ? "Saving…"
                : step === 2
                  ? v.revision
                    ? "Save changes"
                    : "Issue certificate"
                  : "Next"}
              <ArrowRight />
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
export default function Evaluations({ token }) {
  const [rows, list] = useState(null),
    [error, err] = useState(""),
    [modal, show] = useState(null),
    [query, search] = useState("");
  useEffect(() => {
    let live = true;
    request(endpoint, { token })
      .then((d) => live && list(d.records))
      .catch((e) => live && err(e.message));
    return () => {
      live = false;
    };
  }, [token]);
  async function openRecord(r, preview = false) {
    try {
      err("");
      if ((r.attachment && !r.attachment.data) || (r.photo && !r.photo.data)) {
        const { attachment, photo } = await request(endpoint + "/file", {
          token,
          method: "POST",
          body: JSON.stringify({ reg: r.reg, revision: r.revision }),
        });
        r = { ...r, attachment, photo };
      }
      show({ value: r, preview });
    } catch (e) {
      err(e.message);
    }
  }
  async function save(v, toggle = false) {
    const { record } = await request(endpoint, {
      token,
      method: "POST",
      body: JSON.stringify({
        ...v,
        photo: toggle ? undefined : v.photo,
        attachment: toggle ? undefined : v.attachment,
        reg: registration(v.reg),
      }),
    });
    list((old) => [
      {
        ...record,
        photo: record.photo ? { present: true } : null,
        attachment: record.attachment
          ? { name: record.attachment.name, type: record.attachment.type }
          : null,
      },
      ...old.filter((x) => x.reg !== record.reg),
    ]);
    show(toggle || !record.active ? null : { value: record, preview: true });
    err("");
    search("");
  }
  return (
    <div className="pc pc-admin">
      <div className="pc-bar">
        <h2>Internship evaluations</h2>
        <button disabled={!rows} onClick={() => show({ value: blank() })}>
          <Plus />
          New evaluation
        </button>
      </div>
      <input
        type="search"
        aria-label="Search records"
        placeholder="Search by name or registration number"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      {!rows && !error && "Loading…"}
      {rows?.length === 0 && (
        <p>No evaluations yet. Create one to issue a certificate.</p>
      )}
      {rows
        ?.filter((r) =>
          normalize(r.name + " " + r.reg).includes(normalize(query)),
        )
        .map((r) => (
          <div key={r.reg} className="pc-row">
            <div>
              <strong>{r.name}</strong>
              <p>
                {r.reg} · {r.active ? "Issued" : "Revoked"}
                {r.attachment ? " · Uploaded certificate" : ""}
              </p>
            </div>
            <div className="pc-actions">
              {r.active && (
                <button onClick={() => openRecord(r, true)}>Certificate</button>
              )}
              <button onClick={() => openRecord(r)}>Edit</button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      (r.active ? "Revoke" : "Restore") +
                        " verification for " +
                        r.name +
                        "?",
                    )
                  )
                    save({ ...r, active: !r.active }, true).catch((e) =>
                      err(e.message),
                    );
                }}
              >
                {r.active ? "Revoke" : "Restore"}
              </button>
            </div>
          </div>
        ))}
      {modal && (
        <Modal
          key={String(modal.preview)}
          {...modal}
          close={() => show(null)}
          save={save}
        />
      )}
    </div>
  );
}
