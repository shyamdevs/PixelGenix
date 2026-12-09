import { ImageIcon } from "lucide-react";
import { margin } from "./TextBlocks";

function frame(p) {
  return { width: `${p.width || 100}%`, height: !p.height || p.height === "auto" ? "auto" : `${p.height}px`, objectFit: p.fit || "cover", borderRadius: p.radius ?? 20, display: "block", ...margin(p.align || "center") };
}
const Empty = ({ p }) => <div style={{ ...frame({ ...p, height: p.height === "auto" ? 220 : p.height }), maxWidth: "100%" }} className="grid place-items-center border-2 border-dashed border-pg-secondary/50 bg-pg-secondary/5 text-center text-xs font-semibold text-pg-secondary-ink"><span><ImageIcon className="mx-auto mb-2" size={22} />Add an image or video from the right panel</span></div>;

/** Shared by the Image and Video blocks: what is shown follows the Image / Video choice in the panel. */
export function MediaBlock({ p, editing }) {
  if (!p.media?.url) return editing ? <Empty p={p} /> : null;
  const shadow = p.shadow !== false ? "shadow-[0_18px_55px_rgba(17,16,82,.14)]" : "";
  return p.media.kind === "video"
    ? <video src={p.media.url} autoPlay muted loop playsInline className={shadow} style={frame(p)} />
    : <img src={p.media.url} alt={p.alt || ""} loading="lazy" className={shadow} style={frame(p)} />;
}
export const ImageBlock = MediaBlock;
export const VideoBlock = MediaBlock;
