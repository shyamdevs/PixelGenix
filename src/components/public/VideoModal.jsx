"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { embedOf } from "./videoConfig";
import { VIDEO_MODAL_CSS } from "./videoModalCss";
import { NEUMORPH_EYEBROW_CSS, NeumorphEyebrow } from "./NeumorphEyebrow";

/** Full-screen video page, same look as the Gallery popup: counter on the left, prev / next / Close on the right,
 *  the player centred and fixed, title + menu name on the left and the description on the right.
 *  Only the description scrolls - the video never moves. Keys: Esc closes, arrow keys switch video. */
export default function VideoModal({ items, index, onIndex, onClose, labelOf }) {
  const n = items.length;
  const item = items[index];
  const player = useRef(null);
  // The click that opened this popup lets the video start WITH sound; if a browser still refuses, fall back to muted so it at least plays.
  useEffect(() => {
    const node = player.current;
    if (!node) return;
    node.muted = false; node.loop = true;
    node.play().catch(() => { node.muted = true; node.play().catch(() => {}); });
  }, [item?.id]);
  useEffect(() => {
    const onKey = event => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight" && n > 1) onIndex((index + 1) % n);
      else if (event.key === "ArrowLeft" && n > 1) onIndex((index - 1 + n) % n);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [index, n, onClose, onIndex]);
  if (!item || typeof document === "undefined") return null;
  const embed = embedOf(item.video?.url);
  const label = labelOf?.(item.menuId) || "";
  const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
  const step = delta => onIndex((index + delta + n) % n);
  return createPortal(
    <div className="vm" role="dialog" aria-modal="true" aria-label={`${item.title} video`} data-lenis-prevent onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <style>{VIDEO_MODAL_CSS}{NEUMORPH_EYEBROW_CSS}</style>
      <div className="vm-bar">
        <span className="vm-count">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        <span className="vm-btns">
          {n > 1 && <button type="button" className="vm-pill" onClick={() => step(-1)} aria-label="Previous video"><ArrowLeft size={15} /></button>}
          {n > 1 && <button type="button" className="vm-pill" onClick={() => step(1)} aria-label="Next video"><ArrowRight size={15} /></button>}
          <button type="button" className="vm-pill vm-pill-solid" onClick={onClose} autoFocus>Close</button>
        </span>
      </div>
      <article key={item.id} className="vm-stage" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
        <div className="vm-video" onContextMenu={event => event.preventDefault()}>
          {embed.kind === "iframe"
            ? <iframe src={embed.src} title={item.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
            : <video ref={player} src={embed.src} poster={item.poster?.url || undefined} controls autoPlay loop playsInline
              controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback
              onContextMenu={event => event.preventDefault()} onDragStart={event => event.preventDefault()} />}
        </div>
        <div className="vm-text">
          <div>
            <h3>{item.title}</h3>
            {(label || tags.length > 0) && <div className="vm-chips">
              {label && <div className="vm-chip-row"><NeumorphEyebrow intent="primary" dot>{label}</NeumorphEyebrow></div>}
              {tags.length > 0 && <div className="vm-chip-row">{tags.map(tag => <NeumorphEyebrow key={tag} intent="secondary">{tag}</NeumorphEyebrow>)}</div>}
            </div>}
          </div>
          <div className="vm-desc" data-lenis-prevent tabIndex={0} aria-label="Video description">
            <p>{item.description || "No extra details for this video yet."}</p>
          </div>
        </div>
      </article>
    </div>,
    document.body,
  );
}