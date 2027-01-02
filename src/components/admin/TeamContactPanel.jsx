"use client";
import { useState, useEffect } from "react";
import { Phone, MessageCircle, Save, Headset } from "lucide-react";
import { request } from "../../api";
import "./TeamContactPanel.css";

export default function TeamContactPanel({ token }) {
  const [form, setForm] = useState(null),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    request("/team-contact", { cache: "no-store", signal: controller.signal })
      .then((data) => {
        if (!data?.phone || !data?.whatsapp || !data?.message)
          throw Error("Contact settings unavailable.");
        if (!controller.signal.aborted) setForm(data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [retry]);
  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSaved(false);
  }
  async function save(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const result = await request("/admin/team-contact", {
        token,
        method: "PUT",
        body: JSON.stringify(form),
      });
      setForm(result);
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!form)
    return (
      <div className="pg-care-edit" role="status">
        {error ? (
          <>
            <p>{error}</p>
            <button
              onClick={() => {
                setError("");
                setRetry((v) => v + 1);
              }}
            >
              Try again
            </button>
          </>
        ) : (
          "Loading contact settings…"
        )}
      </div>
    );
  return (
    <form className="pg-care-edit" onSubmit={save}>
      <section>
        <h2>
          <Headset size={22} />
          Team contact
        </h2>
        <p>
          Use a country code such as +91. A 10-digit local number defaults to
          India.
        </p>
        <fieldset disabled={busy}>
          <label>
            <span>
              <Phone size={16} />
              Call number
            </span>
            <input
              name="phone"
              type="tel"
              required
              maxLength={40}
              value={form.phone}
              onChange={change}
            />
          </label>
          <label>
            <span>
              <MessageCircle size={16} />
              WhatsApp number
            </span>
            <input
              name="whatsapp"
              type="tel"
              required
              maxLength={40}
              value={form.whatsapp}
              onChange={change}
            />
          </label>
          <label>
            <span>Prefilled WhatsApp message</span>
            <textarea
              name="message"
              rows={4}
              maxLength={1000}
              required
              value={form.message}
              onChange={change}
            />
          </label>
        </fieldset>
        <footer>
          <button type="submit" disabled={busy}>
            <Save size={16} />
            {busy ? "Saving…" : "Save changes"}
          </button>
          {error && <span role="alert">{error}</span>}
          {saved && (
            <span role="status">
              Saved. Reopen the chat to see your changes.
            </span>
          )}
        </footer>
      </section>
      <aside>
        <strong>WhatsApp preview</strong>
        <p>{form.whatsapp}</p>
        <blockquote>
          {form.message || "Your message will appear here."}
        </blockquote>
        <p>Visitors can edit this message before they send it.</p>
      </aside>
    </form>
  );
}
