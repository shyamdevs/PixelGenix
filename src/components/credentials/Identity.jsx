"use client";
import { useRef, useState } from "react";
import { Camera } from "lucide-react";
const mark = "/pixelgenix-mark.png";
export function Portrait({ photo, name }) {
  const [failed, setFailed] = useState(false);
  const face = photo?.data && !failed;
  return (
    <div className={"id-portrait" + (face ? "" : " id-brand")}>
      <img
        alt={face ? name : "PixelGenix IT Solutions"}
        src={face ? "data:image/jpeg;base64," + photo.data : mark}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
export function PhotoField({ photo, change, wait, err }) {
  const ref = useRef();
  async function read(f) {
    if (!f) return;
    if (
      !["image/png", "image/webp", "image/jpeg"].includes(f.type) ||
      f.size > 5 * 1024 * 1024
    )
      return err("Choose a JPG, PNG or WebP photo up to 5 MB.");
    wait(true);
    err("");
    const url = URL.createObjectURL(f);
    try {
      const im = new Image();
      im.src = url;
      await im.decode();
      const w = im.naturalWidth,
        h = im.naturalHeight;
      if (!w || !h || w * h > 24000000) throw Error();
      const c = document.createElement("canvas"),
        ratio = Math.min(1, 600 / Math.max(w, h));
      c.width = Math.max(1, Math.round(w * ratio));
      c.height = Math.max(1, Math.round(h * ratio));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(im, 0, 0, c.width, c.height);
      for (const quality of [0.91, 0.78, 0.62, 0.46]) {
        const data = c.toDataURL("image/jpeg", quality).split(",")[1];
        if (data.length <= 180000) {
          change({ data });
          return;
        }
      }
      throw Error();
    } catch {
      err("Choose a readable photo under 24 megapixels.");
    } finally {
      URL.revokeObjectURL(url);
      wait(false);
    }
  }
  return (
    <div className="id-upload">
      <Portrait key={photo?.data?.length} photo={photo} name="Intern preview" />
      <div>
        <strong>
          Intern photo <span>(optional)</span>
        </strong>
        <p>
          JPG, PNG or WebP · Up to 5 MB. Use a photo the intern has approved.
          Without one, the verified record shows the PixelGenix logo.
        </p>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          ref={ref}
          style={{ display: "none" }}
          onChange={(e) => {
            read(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="pc-actions">
          <button type="button" onClick={() => ref.current.click()}>
            <Camera />
            {photo ? "Replace photo" : "Choose photo"}
          </button>
          {photo && (
            <button type="button" onClick={() => change(null)}>
              Remove photo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export function Scanner({ phase }) {
  const ok = phase === "accepted",
    bad = phase === "rejected",
    busy = phase === "checking";
  return (
    <div className={"id-stage " + phase}>
      <svg viewBox="0 0 440 390" aria-hidden="true" className="id-drawing">
        <defs>
          <linearGradient id="ice" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#d9f3ff" />
            <stop offset=".5" stopColor="#86caff" />
            <stop offset="1" stopColor="#5299f3" />
          </linearGradient>
          <linearGradient id="deep" x2=".9" y2="1">
            <stop stopColor="#2264a7" />
            <stop offset="1" stopColor="#081c46" />
          </linearGradient>
          <linearGradient id="lens" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".6" />
          </linearGradient>
          <pattern
            id="dots"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="1" fill="#b6ecff" opacity=".2" />
          </pattern>
        </defs>
        <path fill="url(#dots)" d="M15 20H425V367H15Z" />
        <g
          className="id-frame"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M48 100V78Q48 66 60 66H82 M358 66H380Q392 66 392 78V100 M48 285V307Q48 319 60 319H82 M358 319H380Q392 319 392 307V285" />
        </g>
        <g className="id-float">
          <g className="id-card">
            {[2, 1].map((n) => (
              <rect
                key={n}
                x="84"
                y="103"
                rx="20"
                width="272"
                height="176"
                fill="#2264a7"
                fillOpacity=".46"
                stroke="#78c7ff"
                opacity=".65"
                transform={"rotate(" + n * 7 + " 220 190)"}
              />
            ))}
            <g transform="rotate(-7 220 190)">
              <rect
                x="84"
                y="108"
                rx="20"
                width="272"
                height="176"
                fill="#436dba"
              />
              <rect
                x="84"
                y="103"
                rx="20"
                width="272"
                height="176"
                fill="url(#ice)"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <path
                fill="#fff"
                opacity=".19"
                d="M108 104H257L159 279H105Q85 279 85 259V124Q85 104 108 104"
              />
              <rect
                x="105"
                y="123"
                width="39"
                height="6"
                rx="3"
                fill="#fb802e"
              />
              <rect
                x="105"
                y="145"
                width="82"
                height="92"
                rx="13"
                fill="#fff"
                opacity=".7"
              />
              <circle cx="146" cy="178" r="17" fill="#3575be" />
              <path d="M117 224Q117 199 146 199T175 224Z" fill="#3575be" />
              {[105, 85, 52].map((w, i) => (
                <rect
                  key={i}
                  x="206"
                  y={150 + i * 21}
                  width={w}
                  height="8"
                  rx="4"
                  fill="#113d79"
                  opacity={1 - i * 0.23}
                />
              ))}
              {Array.from({ length: 31 }, (_, i) => (
                <rect
                  key={i}
                  x={106 + i * 4}
                  y="249"
                  width={(i % 3) + 1}
                  height="13"
                  fill="#1c4c87"
                />
              ))}
            </g>
          </g>
        </g>
        <g className="id-beam">
          <rect x="39" y="61" width="362" height="70" fill="url(#lens)" />
          <path d="M39 131H401" stroke="currentColor" strokeWidth="3" />
        </g>
        <g className="id-badge" transform="translate(321 252)">
          <path
            d="M0 -61L54 -41V-1Q54 45 0 68Q-54 45 -54 -1V-41Z"
            fill="url(#deep)"
            stroke="currentColor"
            strokeWidth="4"
          />
          <g
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeWidth="7"
          >
            {ok ? (
              <path
                className="id-tick"
                pathLength="1"
                d="M-24 2L-7 20L26 -17"
              />
            ) : bad ? (
              <path d="M-17 -15L17 19M17 -15L-17 19" />
            ) : busy ? (
              <g className="id-spin">
                <path d="M0 -22A22 22 0 1 1 -22 0" />
              </g>
            ) : (
              <>
                <path d="M-14 -6V-15A14 14 0 0 1 14 -15V-6" />
                <rect x="-21" y="-6" width="42" height="33" rx="6" />
                <path d="M0 8v5" />
              </>
            )}
          </g>
        </g>
      </svg>
      <div className="id-label" role="status">
        {ok
          ? "Certificate verified"
          : bad
            ? "No matching record"
            : busy
              ? "Checking record"
              : "Ready to verify"}
      </div>
    </div>
  );
}
