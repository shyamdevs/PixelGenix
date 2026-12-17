"use client";
import { useEffect, useState } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export default function Player({ ticket, email, onClose }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const hide = () => setHidden(true), show = () => setHidden(false);
    addEventListener("blur", hide); addEventListener("focus", show);
    return () => { removeEventListener("blur", hide); removeEventListener("focus", show); };
  }, []);
  return <div className="fixed inset-0 z-[150] grid place-items-center overflow-hidden bg-black/90 p-4 pt-16" onContextMenu={e => e.preventDefault()}>
    <button onClick={onClose} className="absolute right-4 top-4 rounded-lg bg-white px-4 py-2 text-sm">Close</button>
    <div className="relative flex max-h-full w-full max-w-4xl select-none justify-center">
      <video src={`${API}/learn/stream?t=${ticket}`} controls autoPlay playsInline disablePictureInPicture disableRemotePlayback
        controlsList="nodownload nofullscreen noremoteplayback" className={`max-h-[calc(100dvh-5rem)] w-full rounded-lg bg-black object-contain ${hidden ? "blur-2xl" : ""}`} />
      <span className="pointer-events-none absolute left-1/4 top-1/3 animate-pulse text-sm text-white/50">{email || "PIXELGenix"}</span>
    </div>
  </div>;
}
