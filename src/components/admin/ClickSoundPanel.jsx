"use client";

import { useEffect, useRef, useState } from "react";
import {
  Link2,
  Play,
  RotateCcw,
  Save,
  UploadCloud,
  Volume2,
} from "lucide-react";
import { request, uploadFile } from "../../api";
import { createClickPlayer, defaultSound } from "../ClickSound";
import UploadPill from "./UploadPill";

const button =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-pg-primary/15 px-4 py-3 text-xs font-bold disabled:opacity-50";
function audioUrl(value) {
  try {
    const url = new URL(value);
    if (url.username || url.password || url.href.length > 2048) return "";
    if (
      url.protocol === "https:" ||
      (url.protocol === "http:" && location.protocol === "http:")
    )
      return url.href;
  } catch {
    /* incomplete URL */
  }
  return "";
}

// Check playback in the browser without requiring a cross-origin fetch.
function checkFile(url) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    const timer = setTimeout(
      () => finish("Audio took too long to load."),
      12000,
    );
    function finish(message) {
      clearTimeout(timer);
      audio.oncanplay = audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      if (message) reject(new Error(message));
      else resolve();
    }
    audio.oncanplay = () => finish();
    audio.onerror = () =>
      finish(
        "Cannot play this audio. Check the file or use a direct public audio link.",
      );
    audio.preload = "auto";
    audio.src = url;
  });
}

export default function ClickSoundPanel({ token }) {
  const [draft, setDraft] = useState(null);
  const [mode, setMode] = useState("upload");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploadKey, setUploadKey] = useState(0);
  const [retry, setRetry] = useState(0);
  const preview = useRef(null);

  useEffect(() => {
    let active = true;
    preview.current = createClickPlayer();
    setError("");
    request("/click-sound", { cache: "no-store" })
      .then((data) => {
        if (!active) return;
        setDraft(data);
        setMode(data.source === "url" ? "url" : "upload");
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
      preview.current.dispose();
    };
  }, [retry]);

  function edit(patch) {
    setError("");
    setNotice("");
    setDraft((old) => ({ ...old, ...patch }));
  }

  function switchMode(next) {
    if (next === mode) return;
    setMode(next);
    edit({ source: next, url: "" });
  }

  function value() {
    if (draft.source === "default") return { ...draft, url: "" };
    const url = audioUrl(draft.url);
    if (!url)
      throw new Error(
        mode === "upload"
          ? "Upload a sound or select Reset to default."
          : "Enter a direct HTTPS audio link.",
      );
    return { ...draft, url };
  }

  async function upload(file, onProgress) {
    setBusy("upload");
    setError("");
    setNotice("");
    try {
      const type =
        {
          "audio/x-wav": "audio/wav",
          "audio/wave": "audio/wav",
          "audio/mp3": "audio/mpeg",
        }[file.type] || file.type;
      if (
        !["audio/mpeg", "audio/wav", "audio/ogg"].includes(type) ||
        !file.size ||
        file.size > 3 * 1024 * 1024
      )
        throw new Error("Choose an MP3, WAV or OGG file up to 3 MB.");
      const local = URL.createObjectURL(file);
      try {
        await checkFile(local);
      } finally {
        URL.revokeObjectURL(local);
      }
      const result = await uploadFile(file, { token, type, onProgress });
      edit({ source: "upload", url: result.url });
      setNotice("Uploaded. Preview the sound and save to publish.");
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setBusy("");
    }
  }

  async function test() {
    setError("");
    setNotice("");
    try {
      preview.current.configure({ ...value(), enabled: true });
      await preview.current.play();
    } catch (err) {
      setError(err.message);
    }
  }

  async function save() {
    setBusy("save");
    setError("");
    setNotice("");
    try {
      const next = value();
      if (next.enabled && next.url) await checkFile(next.url);
      const data = await request("/admin/click-sound", {
        token,
        method: "PUT",
        body: JSON.stringify(next),
      });
      window.dispatchEvent(new CustomEvent("pg-sound-saved", { detail: data }));
      setDraft(data);
      setNotice("Saved. The new sound setting is live.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  if (!draft)
    return error ? (
      <div role="alert">
        {error}{" "}
        <button className={button} onClick={() => setRetry((n) => n + 1)}>
          Retry
        </button>
      </div>
    ) : (
      <p>Loading sound…</p>
    );

  return (
    <section
      data-own-sound
      className="max-w-2xl rounded-3xl border border-pg-border bg-white p-5 text-pg-ink shadow-sm sm:p-7"
    >
      <fieldset disabled={!!busy} className="min-w-0 space-y-5">
        <label className="flex items-center gap-3 font-bold text-pg-primary">
          <Volume2 size={20} />
          Website click sound
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => edit({ enabled: e.target.checked })}
            className="ml-auto h-5 w-5 accent-pg-primary"
          />
          {draft.enabled ? "On" : "Off"}
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            ["upload", "Local upload", UploadCloud],
            ["url", "Use URL", Link2],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => switchMode(id)}
              className={
                button +
                (mode === id ? " bg-pg-primary text-white" : " text-pg-primary")
              }
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        {mode === "upload" ? (
          <UploadPill
            key={uploadKey}
            disabled={!!busy}
            accept="audio/mpeg,audio/wav,audio/ogg,.mp3,.wav,.ogg"
            idleText="Upload click sound"
            onUpload={upload}
          />
        ) : (
          <label className="block text-sm font-semibold">
            Direct audio URL
            <input
              type="url"
              maxLength={2048}
              value={draft.url}
              placeholder="https://example.com/click.mp3"
              onChange={(e) => edit({ source: "url", url: e.target.value })}
              className="mt-2 w-full rounded-xl border border-pg-border p-3 font-normal"
            />
          </label>
        )}
        <div className="rounded-xl bg-pg-bg-soft p-4 text-xs leading-5">
          <strong>
            {draft.source === "default"
              ? "Default click"
              : draft.source === "upload"
                ? "Local upload"
                : "Audio link"}
          </strong>
          {draft.url && <p className="break-all">{draft.url}</p>}
          <p className="text-pg-muted">
            MP3, WAV or OGG. Upload limit 3 MB. Each click plays up to 2
            seconds.
          </p>
        </div>
        <label className="block text-sm font-bold">
          Volume · {Math.round(draft.volume * 100)}%
          <input
            className="mt-3 block w-full accent-pg-primary"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={draft.volume}
            onChange={(e) => edit({ volume: Number(e.target.value) })}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={test}
            disabled={!draft.volume}
            className={button}
          >
            <Play size={15} />
            Preview
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              setUploadKey((n) => n + 1);
              edit(defaultSound);
            }}
            className={button}
          >
            <RotateCcw size={15} />
            Reset to default
          </button>
          <button
            type="button"
            onClick={save}
            className={button + " bg-pg-primary text-white sm:ml-auto"}
          >
            <Save size={15} />
            {busy === "save" ? "Saving…" : "Save sound"}
          </button>
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm text-pg-primary">
          {notice}
        </p>
      )}
    </section>
  );
}
