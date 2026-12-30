"use client";
import { useEffect, useState } from "react";

import MediaField from "./MediaField";
import { request } from "../../api";
import "./internAdmin.css";

export default function InternManagement({ token, tab }) {
  const [data, load] = useState(null),
    
    [draft, edit] = useState(null),
    [notice, say] = useState(""),
    [saving, lock] = useState(false),
    [upload, busy] = useState(false),
    [query, search] = useState("");
  const api = "/admin/internships";
  useEffect(() => {
    request(api, { token })
      .then(load)
      .catch((e) => say(e.message));
  }, [token]);
  if (!data) return <p role="status">{notice || "Loading directory…"}</p>;
  const person = tab === "people",
    project = tab === "briefs",
    rows = data[tab] || [],
    roleName = (id) => data.roles.find((r) => r.id === id)?.title;
  function open(row) {
    edit({ ...row, skills: (row.skills || []).join(", ") });
    say("");
  }
  function set(key, value) {
    edit((old) => {
      const next = { ...old, [key]: value };
      if (person) {
        if (key === "feedback") next.shareFeedback = false;
        if (key === "linkedin") next.shareLinkedin = false;
        if (
          key === "name" ||
          key === "photo" ||
          (key === "consent" && !value)
        ) {
          Object.assign(next, {
            consent: false,
            approved: false,
            visible: false,
            shareFeedback: false,
            shareLinkedin: false,
          });
        }
      }
      return next;
    });
  }
  async function save(list) {
    lock(true);
    say("Saving…");
    try {
      const result = await request(api, {
        token,
        method: "PUT",
        body: JSON.stringify({ ...data, [tab]: list }),
      });
      load(result);
      edit(null);
      say("Saved successfully.");
    } catch (e) {
      say(e.message);
    } finally {
      lock(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    const next = {
      ...draft,
      skills: draft.skills
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    };
    save(
      rows.some((x) => x.id === next.id)
        ? rows.map((x) => (x.id === next.id ? next : x))
        : [next, ...rows],
    );
  }
  function input(k, label, type = "text", required = false, max = 160) {
    const Field = type === "area" ? "textarea" : "input";
    return (
      <label>
        {label}
        {required ? " *" : ""}
        <Field
          {...(Field === "input" ? { type } : { rows: 4 })}
          maxLength={max}
          value={draft[k] || ""}
          onChange={(e) => set(k, e.target.value)}
          required={required}
        />
      </label>
    );
  }
  function toggle(k, label) {
    return (
      <label className="im-check">
        <input
          type="checkbox"
          checked={!!draft[k]}
          onChange={(e) => set(k, e.target.checked)}
        />
        {label}
      </label>
    );
  }
  return (
    <fieldset className="im-panel" disabled={saving || upload}>
      <div className="im-tools">
        
        {!draft && (
          <button
            className="im-save"
            type="button"
            onClick={() =>
              open({
                id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
                ...(person
                  ? { status: "Current", role: data.roles[0]?.id || "" }
                  : {}),
              })
            }
          >
            {person
              ? "+ Add intern"
              : project
                ? "+ Add project"
                : "+ Add opportunity"}
          </button>
        )}
      </div>
      {draft ? (
        <form key={draft.id} onSubmit={submit}>
          {!person && (
            <MediaField
              label={project ? "Project image" : "Opportunity image"}
              token={token}
              imageOnly
              media={draft.image || {}}
              onBusy={busy}
              onChange={(m) => set("image", m)}
            />
          )}
          {person ? (
            <>
              <div className="im-pair">
                {input("name", "Full name", "text", true)}
                <label>
                  Internship role *
                  <select
                    required
                    value={draft.role}
                    onChange={(e) => set("role", e.target.value)}
                  >
                    <option value="">Choose a role</option>
                    {data.roles.map((r) => (
                      <option value={r.id} key={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Internship status
                  <select
                    value={draft.status}
                    onChange={(e) => set("status", e.target.value)}
                  >
                    <option>Current</option>
                    <option>Completed</option>
                  </select>
                </label>
                {input("duration", "Duration (e.g. 3 months)")}
                {input(
                  "start",
                  "Joining date",
                  "date",
                  draft.approved || draft.status === "Completed",
                )}
                {input("end", "End date", "date", draft.status === "Completed")}
              </div>
              <MediaField
                label="Profile photo"
                token={token}
                imageOnly
                media={draft.photo || {}}
                onBusy={busy}
                onChange={(m) => set("photo", m)}
              />
              {input(
                "journey",
                "Learning journey (public)",
                "area",
                false,
                2500,
              )}
              {input("project", "Project work (public)", "area", false, 2500)}
              {input("linkedin", "LinkedIn profile URL", "url", false, 1800)}
              {input(
                "feedback",
                "Feedback for Intern Success Stories",
                "area",
                false,
                1800,
              )}
            </>
          ) : project ? (
            <>
              {input("title", "Project title", "text", true)}
              {input("summary", "Project brief", "area", true, 3000)}
              {input("deliverable", "What to deliver", "area", false, 1800)}
              <label>
                Linked opportunity
                <select
                  value={draft.role || ""}
                  onChange={(e) => set("role", e.target.value)}
                >
                  <option value="">No link</option>
                  {data.roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </label>
              {toggle("visible", "Publish this project on the internship page")}
            </>
          ) : (
            <>
              {input("title", "Role title", "text", true)}
              {input("summary", "Short description", "area", true, 350)}
              {input(
                "learn",
                "What you will learn (one outcome per line)",
                "area",
                true,
                4000,
              )}
              {input("project", "Example project", "area", false, 1000)}
              {input(
                "details",
                "Eligibility, dates, location, duration and stipend terms",
                "area",
                false,
                1400,
              )}
              {toggle(
                "open",
                "Accept applications now (closed roles remain learning previews)",
              )}
            </>
          )}
          {input(
            "skills",
            "Skills (comma separated)",
            "text",
            (!project && !person) || draft.approved,
            1200,
          )}
          <div className="im-tools">
            {draft.skills
              .split(",")
              .filter((x) => x.trim())
              .map((x, i) => (
                <span key={i}>{x.trim()}</span>
              ))}
          </div>
          {person && (
            <>
              <p>
                Get permission before publishing. Clear the first box to
                withdraw a profile and reset its approvals.
              </p>
              {toggle(
                "consent",
                "The intern has permitted publication of their name, photo, internship details and project work. I verified the dates.",
              )}
              {toggle(
                "shareLinkedin",
                "The intern approved sharing this LinkedIn link.",
              )}
              {toggle(
                "shareFeedback",
                "The intern approved publishing this feedback.",
              )}
              <label>
                Profile approval
                <select
                  value={draft.approved ? "Approved" : "Draft"}
                  onChange={(e) =>
                    set("approved", e.target.value === "Approved")
                  }
                >
                  <option>Draft</option>
                  <option>Approved</option>
                </select>
              </label>
              {toggle("visible", "Display on website")}
            </>
          )}
          <div className="im-tools">
            <button className="im-save" type="submit">
              {upload
                ? "Uploading…"
                : person
                  ? "Save profile"
                  : project
                    ? "Save project"
                    : "Save opportunity"}
            </button>
            <button
              type="button"
              onClick={() => {
                edit(null);
                say("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <label>
          Search by name or role
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      )}
      {<p role="status">{notice}</p>}
      {!draft && (
        <div className="im-list">
          {!rows.length && (
            <p>
              {person
                ? "Add your first intern or manage the available roles."
                : project
                  ? "Add a project brief."
                  : "Add a role before creating profiles."}
            </p>
          )}
          {rows
            .filter((r) =>
              [r.name, r.title, roleName(r.role), r.status]
                .join(" ")
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((r) => (
              <article key={r.id}>
                {r.image?.url && <img src={r.image.url} alt="" />}
                {r.photo?.url && <img src={r.photo.url} alt="" />}
                <div>
                  <strong>{r.name || r.title}</strong>
                  <p>
                    {person
                      ? [
                          roleName(r.role),
                          r.status,
                          r.approved
                            ? r.visible && r.consent
                              ? "Published"
                              : "Hidden"
                            : "Draft",
                        ].join(" · ")
                      : project
                        ? r.visible
                          ? "Published"
                          : "Draft"
                        : r.open
                          ? "Accepting applications"
                          : "Learning preview"}
                  </p>
                </div>
                {project &&
                  [-1, 1].map((dir) => {
                    const i = rows.indexOf(r);
                    return (
                      <button
                        type="button"
                        key={dir}
                        disabled={!rows[i + dir]}
                        onClick={() => {
                          const list = [...rows];
                          list.splice(i, 1);
                          list.splice(i + dir, 0, r);
                          save(list);
                        }}
                      >
                        {dir === -1 ? "Up" : "Down"}
                      </button>
                    );
                  })}
                <button type="button" onClick={() => open(r)}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Delete " + (r.name || r.title) + "?"))
                      save(rows.filter((x) => x.id !== r.id));
                  }}
                >
                  Delete
                </button>
              </article>
            ))}
        </div>
      )}
    </fieldset>
  );
}
