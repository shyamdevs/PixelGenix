"use client";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_SIDEBAR_LOGO } from "./videoIcons";

/** Pixelgenix mark drawn in code: always visible underneath the <img>, so the round logo can never turn into an empty white circle. */
function Mark() {
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="gs-mark-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2fb8ff" /><stop offset="1" stopColor="#47529b" /></linearGradient></defs>
    <circle cx="50" cy="50" r="48" fill="#fff" />
    <circle cx="50" cy="50" r="44" fill="none" stroke="#3d4a7a" strokeWidth="5" />
    <path d="M30 24 H57 a17 17 0 0 1 0 34 H46 V47 H30 Z" fill="url(#gs-mark-g)" />
    <path d="M37 62 C37 62 29 70 29 76 a8 8 0 0 0 16 0 C45 70 37 62 37 62 Z" fill="#FF6428" />
  </svg>;
}

/** Round logo of the sidebar. Tries the admin's logo, then the default Pixelgenix file; if both fail the drawn mark stays visible.
 *  The "already failed before React attached onError" case (server-rendered <img>) is caught in the effect. */
export default function SidebarLogo({ src }) {
  const wanted = src || DEFAULT_SIDEBAR_LOGO;
  const [url, setUrl] = useState(wanted);
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  useEffect(() => { setUrl(wanted); setFailed(false); }, [wanted]);
  const fail = () => { if (url !== DEFAULT_SIDEBAR_LOGO) setUrl(DEFAULT_SIDEBAR_LOGO); else setFailed(true); };
  useEffect(() => { const img = ref.current; if (img && img.complete && img.naturalWidth === 0) fail(); }, [url]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="gs-logo">
    <Mark />
    {!failed && <img ref={ref} key={url} src={url} alt="Pixelgenix" width={48} height={48} loading="eager" decoding="async" onError={fail} />}
  </span>;
}