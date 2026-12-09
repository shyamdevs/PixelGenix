import CountUp from "./CountUp";
import { effectivePopup, triggerProps, usePopup } from "../popups/PopupContext";
import { cardHover } from "./cardHover";

const vars = (cols, tab, mob = 1) => ({ "--ds-cols": cols, "--ds-cols-tab": tab, "--ds-cols-mob": mob, "--ds-gap": "20px" });

function CardMedia({ item, p }) {
  const media = item.media;
  if (!media?.url) return null;
  const height = p.imgHeight ?? 176;
  const style = { display: "block", width: "100%", height: height ? `${height}px` : "auto", objectFit: item.fit || p.imgFit || "cover", objectPosition: p.imgPosition || "center" };
  return <div style={{ background: p.imgBg || "transparent", padding: p.imgPad ? `${p.imgPad}px` : 0 }}>
    {media.kind === "video" ? <video src={media.url} autoPlay muted loop playsInline style={style} /> : <img src={media.url} alt={item.title || ""} loading="lazy" style={style} />}
  </div>;
}

export function CardsBlock({ p, editing, popupId }) {
  const { open } = usePopup();
  const cols = Math.min(4, Math.max(1, p.cols || 3));
  return <div className="ds-grid" style={vars(cols, Math.min(cols, 2))}>
    {(p.items || []).map(item => <article key={item.id} {...cardHover(p)} {...triggerProps(open, effectivePopup(item, popupId), editing)} className={`ds-card ${effectivePopup(item, popupId) && !editing ? "cursor-pointer" : ""} overflow-hidden rounded-2xl border border-pg-primary/10 bg-white shadow-[0_12px_35px_rgba(11,61,145,.07)]`}>
      <CardMedia item={item} p={p} />
      <div className="p-5">
        <h3 className="font-display m-0 text-lg font-extrabold text-pg-primary">{item.title}</h3>
        {item.text && <p className="mb-0 mt-2 text-sm leading-7 text-pg-muted">{item.text}</p>}
        {item.href && <a href={item.href} className="mt-4 inline-flex text-xs font-bold text-pg-secondary-ink">Learn more ↗</a>}
      </div>
    </article>)}
  </div>;
}

export function StatsBlock({ p, editing }) {
  const items = p.items || [];
  const cols = Math.min(4, Math.max(1, items.length));
  return <div className="ds-grid" style={vars(cols, Math.min(cols, 2), 2)}>
    {items.map(item => <div key={item.id} className="text-center">
      <div className="font-display text-[clamp(30px,5cqw,56px)] font-extrabold leading-none tracking-[-0.03em]" style={{ color: "var(--ds-accent)" }}><CountUp value={item.value} duration={p.countDuration || 2000} enabled={p.countUp !== false} editing={editing} /></div>
      <div className="mt-2 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ds-muted)" }}>{item.label}</div>
    </div>)}
  </div>;
}
