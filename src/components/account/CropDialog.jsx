"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ImageIcon, Minus, Plus, X } from "lucide-react";

const OUT = 320; // saved photo size (px)

/** "Edit your photo": drag to reposition, zoom, and only the circle is saved. */
export default function CropDialog({ file, onCancel, onSave }) {
  const [img, setImg] = useState(null);
  const [src, setSrc] = useState("");
  const [zoom, setZoom] = useState(1.2); // a little extra room, so the photo moves in every direction
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [view, setView] = useState(300);
  const [preview, setPreview] = useState("");
  const box = useRef(null);
  const drag = useRef(null);
  const points = useRef(new Map());
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { setImg(image); setSrc(url); };
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useLayoutEffect(() => {
    const measure = () => box.current && setView(box.current.clientWidth);
    measure(); window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [img]);

  const D = view * 0.74;
  const base = img ? Math.max(D / img.width, D / img.height) : 1;
  const scale = base * zoom;
  const clamp = (p, z = zoom) => {
    if (!img) return p;
    const s = base * z, mx = Math.max(0, (img.width * s - D) / 2), my = Math.max(0, (img.height * s - D) / 2);
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  };
  const draw = size => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const sx = img.width / 2 - (D / 2 + pos.x) / scale, sy = img.height / 2 - (D / 2 + pos.y) / scale, side = D / scale;
    canvas.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", size === OUT ? 0.86 : 0.7);
  };
  useEffect(() => { if (img) setPreview(draw(128)); }, [img, pos, zoom, view]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeZoom = value => { const z = Math.max(1, Math.min(3, value)); setZoom(z); setPos(p => clamp(p, z)); };
  const spread = () => { const [a, b] = [...points.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const down = e => {
    e.currentTarget.setPointerCapture(e.pointerId); points.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); setDragging(true);
    drag.current = points.current.size === 2 ? { dist: spread(), zoom } : null;
  };
  const move = e => {
    const last = points.current.get(e.pointerId);
    if (!last) return;
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (points.current.size === 2 && drag.current) return changeZoom(drag.current.zoom * spread() / drag.current.dist); // pinch
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    setPos(p => clamp({ x: p.x + dx, y: p.y + dy }));
  };
  const up = e => { points.current.delete(e.pointerId); if (!points.current.size) setDragging(false); };
  const keys = e => {
    const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (step) { e.preventDefault(); setPos(p => clamp({ x: p.x + step[0], y: p.y + step[1] })); }
  };
  useEffect(() => { // mouse wheel zoom (needs a non-passive listener)
    const node = box.current;
    const wheel = e => { e.preventDefault(); changeZoom(zoom - e.deltaY * 0.0015); };
    node?.addEventListener("wheel", wheel, { passive: false });
    return () => node?.removeEventListener("wheel", wheel);
  });

  return <div className="cr-back" role="dialog" aria-modal="true" aria-label="Edit your photo" onMouseDown={event => event.target === event.currentTarget && onCancel()}>
    <div className="cr">
      <div className="cr-head"><div><h3>Edit your photo</h3><p>Drag to reposition, zoom to frame your face.</p></div><button type="button" className="cr-x" onClick={onCancel} aria-label="Close"><X size={20} /></button></div>
      <div className="cr-grid">
        <div>
          <div ref={box} className="cr-view" style={{ "--rad": `${D / 2}px` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} tabIndex={0} onKeyDown={keys}>
            {img && <img src={src} alt="" draggable={false} style={{ width: img.width * scale, height: img.height * scale, transition: dragging ? "none" : "transform .25s ease-out, width .25s ease-out, height .25s ease-out", transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }} />}
            <div className="cr-mask" /><div className="cr-ring" />
          </div>
          <div className="cr-zoom"><button type="button" className="cr-x" onClick={() => changeZoom(zoom - 0.2)} aria-label="Zoom out"><Minus size={16} /></button>
            <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={event => changeZoom(Number(event.target.value))} aria-label="Zoom" />
            <button type="button" className="cr-x" onClick={() => changeZoom(zoom + 0.2)} aria-label="Zoom in"><Plus size={16} /></button><small>{zoom.toFixed(1)}×</small></div>
        </div>
        <div className="cr-pv">
          <small>PREVIEW</small>
          {preview && [["Profile", 76], ["Small", 50], ["Comments", 34]].map(([label, size]) => <div key={label}><img src={preview} alt="" width={size} height={size} />{label}</div>)}
          <div style={{ marginTop: 18, padding: 10, borderRadius: 12, background: "var(--a-soft)", fontSize: 12, alignItems: "center" }}><ImageIcon size={18} /><span style={{ minWidth: 0 }}><b style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</b>{(file.size / 1048576).toFixed(1)} MB{img ? ` · ${img.width} × ${img.height}` : ""}</span></div>
        </div>
      </div>
      <div className="cr-foot"><span>Only the circle is saved.</span><div><button type="button" className="acc-btn-ghost" onClick={onCancel}>Cancel</button><button type="button" className="acc-btn" disabled={!img} onClick={() => onSave(draw(OUT))}>Save photo</button></div></div>
    </div>
  </div>;
}
