"use client";
import { useState } from "react";
import MediaField from "./MediaField";
const valid = (u) =>
  /^(https?:\/\/[^\s/]+|\/uploads\/.+)/i.test(u || "") &&
  u.length <= 2000 &&
  !/(youtube\.com|youtu\.be|vimeo\.com)\//i.test(u);
export default function ComparisonEditor({ pair, token, onChange }) {
  const [clips, set] = useState(pair || {}),
    [pending, count] = useState(0),
    [message, say] = useState("");
  function submit(e) {
    e.preventDefault();
    const { before, after } = clips;
    if (!valid(before?.url) || !valid(after?.url) || before.url.trim() === after.url.trim())
      return say("Choose two different video files or direct media URLs.");
    onChange({ cutPair: clips });
    say("Pair applied. Click Save page to publish.");
  }
  return (
    <form
      onSubmit={submit}
      className="bg-white border border-pg-primary/10 p-5 rounded-xl space-y-5 text-pg-primary"
    >
      <h3 className="font-bold">Before & After · Video comparison</h3>
      <p className="text-xs">
        Use two web-ready exports of the same shot with matching start frames, aspect ratio and duration. Audio
        switches between the two files. Upload MP4 or WebM, or enter direct video URLs.
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        {["before", "after"].map((k) => (
          <MediaField
            key={k}
            token={token}
            videoOnly
            label={k === "before" ? "Original footage" : "Final edit"}
            media={clips[k]}
            onBusy={(v) => count((n) => n + (v ? 1 : -1))}
            onChange={(m) => {
              set((old) => ({ ...old, [k]: m }));
              say("");
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-4 text-xs font-bold">
        <button className="bg-pg-primary text-white px-4 py-3 rounded-lg" disabled={!!pending}>
          {pending ? "Uploading…" : "Apply comparison"}
        </button>
        <button
          type="button"
          disabled={!!pending}
          onClick={() => {
            set({});
            onChange({ cutPair: null });
            say("Demo restored. Click Save page to publish.");
          }}
        >
          Use 3D demo
        </button>
      </div>
      <p role="status" className="text-sm">
        {message}
      </p>
    </form>
  );
}
