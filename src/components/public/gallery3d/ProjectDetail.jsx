"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { categoryLabel } from "../galleryConfig";
import "./gallery3d.css";

/**
 * Full-screen project page that opens when a panel is clicked (dark page, big image, title left, text right),
 * with prev / next / close and the keyboard (Esc, arrows). Scrolls on its own; the page behind is locked.
 */
export default function ProjectDetail({ items, index, onIndex, onClose }) {
  const n = items.length;
  const item = items[index];
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && n > 1) onIndex((index + 1) % n);
      else if (e.key === "ArrowLeft" && n > 1) onIndex((index - 1 + n) % n);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [index, n, onClose, onIndex]);
  if (!item || typeof document === "undefined") return null;
  const label = categoryLabel(item.category);
  const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
  return createPortal(
    <div className="g3d-detail" role="dialog" aria-modal="true" aria-label={`${item.title} details`} data-lenis-prevent>
      <div className="g3d-detail-bar">
        <span className="g3d-detail-count">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        <span className="g3d-detail-btns">
          {n > 1 && <button type="button" className="g3d-pill" onClick={() => onIndex((index - 1 + n) % n)} aria-label="Previous project"><ArrowLeft size={15} /></button>}
          {n > 1 && <button type="button" className="g3d-pill" onClick={() => onIndex((index + 1) % n)} aria-label="Next project"><ArrowRight size={15} /></button>}
          <button type="button" className="g3d-pill g3d-pill-solid" onClick={onClose} autoFocus>Close</button>
        </span>
      </div>
      <div className="g3d-detail-scroll" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
        <article key={item.id + index} className="g3d-detail-body">
          <figure className="g3d-detail-img"><img src={item.image?.url} alt={item.title} /></figure>
          <div className="g3d-detail-text">
            <div>
              <h3>{item.title}</h3>
              {label && <p className="g3d-detail-sub">{label}</p>}
              {tags.length > 0 && <p className="g3d-detail-sub">{tags.join(" · ")}</p>}
            </div>
            <div>
              {item.description ? <p className="g3d-detail-desc">{item.description}</p> : <p className="g3d-detail-desc">No extra details for this image yet.</p>}
              {item.liveUrl && <a className="g3d-detail-link" href={item.liveUrl} target="_blank" rel="noreferrer">Live preview <ArrowUpRight size={14} /></a>}
            </div>
          </div>
        </article>
      </div>
    </div>,
    document.body,
  );
}
