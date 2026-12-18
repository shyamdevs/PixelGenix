"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Eye, Lock, X } from "lucide-react";
import { templatesOf } from "./templateConfig";

/* Colours use the site's own utility classes (bg-white, bg-pg-bg-soft, text-pg-primary, text-pg-muted, border-pg-primary/10 ...).
   app/theme.css remaps exactly these classes when <html data-theme="dark">, so every screen below is light by default
   and turns dark only when the visitor switches the website to its dark theme. */

/** The images of one template: its main image followed by the extra images added from the admin page. */
const imagesOf = item => [item?.image, ...(item?.gallery || [])].filter(media => media?.url);

/** Full-screen template page. The Download button is locked: it only opens the subscribe pop-up. */
export function TemplateDetail({ item, menus, templates, settings, onClose, onOpen, onDownload, owned = false, busy = false }) {
  const scroller = useRef(null);
  const [shot, setShot] = useState(0);
  const images = useMemo(() => imagesOf(item), [item]);
  const menu = menus.find(entry => entry.id === item.menuId);
  const siblings = templatesOf(templates, item.menuId).filter(entry => entry.id !== item.id);
  const inMenu = templatesOf(templates, item.menuId).length;
  useEffect(() => { setShot(0); scroller.current?.scrollTo?.({ top: 0 }); }, [item.id]);
  const copyLink = () => { try { navigator.clipboard?.writeText(`${window.location.origin}${window.location.pathname}#t-${item.id}`); } catch { /* clipboard may be blocked */ } };
  const current = images[Math.min(shot, images.length - 1)];
  return <div ref={scroller} className="fixed inset-0 z-[100] overflow-y-auto bg-pg-bg-soft text-pg-primary" role="dialog" aria-modal="true" aria-label={item.title}>
    <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-5 sm:px-8">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-full bg-white text-pg-primary shadow-sm ring-1 ring-pg-primary/10 transition hover:bg-pg-bg"><X size={18} /></button>
        <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-pg-primary shadow-sm ring-1 ring-pg-primary/10 transition hover:bg-pg-bg"><Copy size={14} />Copy link</button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-h-[260px] place-items-center overflow-hidden rounded-3xl border border-pg-primary/10 bg-pg-bg p-3 sm:p-6">
          {current ? <img key={current.url} src={current.url} alt={item.title} className="tpl-rise max-h-[78vh] w-full rounded-xl object-contain shadow-[0_18px_50px_rgba(11,61,145,.18)]" /> : <p className="text-xs text-pg-muted">No preview image</p>}
        </div>
        <aside className="self-start rounded-3xl border border-pg-primary/10 bg-white p-5 shadow-[0_14px_44px_rgba(11,61,145,.07)] sm:p-6">
          <h2 className="text-[22px] font-extrabold leading-snug tracking-[-.02em] text-pg-primary">{item.title}</h2>
          <div className="mt-4 rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-3">
            {images.length > 1 && <div className="grid grid-cols-3 gap-2">{images.map((media, index) => <button key={`${media.url}-${index}`} type="button" onClick={() => setShot(index)} aria-label={`Show image ${index + 1}`} aria-current={index === shot ? "true" : undefined} className={`aspect-[4/3] overflow-hidden rounded-lg bg-pg-bg ring-2 transition ${index === shot ? "ring-pg-secondary" : "ring-transparent opacity-80 hover:opacity-100 hover:ring-pg-secondary/50"}`}><img src={media.url} alt="" loading="lazy" className="h-full w-full object-cover" /></button>)}</div>}
            <p className={`${images.length > 1 ? "mt-3" : ""} text-sm font-bold text-pg-primary`}>From PIXELGenix</p>
            <p className="text-xs text-pg-muted">{inMenu} item{inMenu === 1 ? "" : "s"} in {menu?.label || "this menu"}</p>
          </div>
          {item.liveUrl ? <a href={item.liveUrl} target="_blank" rel="noreferrer" className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-pg-bg-soft px-5 py-4 text-sm font-bold text-pg-primary ring-1 ring-pg-primary/15 transition hover:bg-pg-bg"><Eye size={17} />Live Preview</a>
            : <span className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-pg-bg-soft px-5 py-4 text-sm font-bold text-pg-muted opacity-60 ring-1 ring-pg-primary/10"><Eye size={17} />Live Preview</span>}
          <button type="button" disabled={busy} onClick={() => onDownload(item)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-pg-secondary px-5 py-4 text-sm font-extrabold text-pg-night shadow-[0_8px_22px_rgba(59,167,242,.35)] transition hover:brightness-105 disabled:cursor-progress disabled:opacity-70">{owned ? <Download size={16} /> : <Lock size={16} />}{busy ? "Please wait…" : owned ? "Download again" : "Download"}</button>
          {owned && <p className="mt-2 text-center text-[11px] font-semibold text-pg-secondary-ink">In your Profile → Templates</p>}
          {item.tags?.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{item.tags.map(tag => <span key={tag} className="rounded-full border border-pg-primary/15 px-4 py-2 text-xs font-bold text-pg-primary">{tag}</span>)}</div>}
          {item.features?.length > 0 && <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3 text-[13px] font-semibold text-pg-ink">{item.features.map(feature => <li key={feature} className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-pg-secondary-ink" />{feature}</li>)}</ul>}
          {item.description && <p className="mt-5 whitespace-pre-wrap text-[13px] leading-6 text-pg-muted">{item.description}</p>}
        </aside>
      </div>
      <p className="mt-6 text-center text-sm font-semibold text-pg-muted lg:ml-auto lg:w-[380px]"><Lock size={13} className="mr-1.5 inline -translate-y-px" />{settings.licenseText}</p>
      {siblings.length > 0 && <section className="mt-12">
        <h3 className="text-xl font-extrabold text-pg-primary">More in {menu?.label || "this menu"}</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{siblings.slice(0, 4).map(entry => <button key={entry.id} type="button" onClick={() => onOpen(entry)} className="group overflow-hidden rounded-2xl bg-white text-left shadow-[0_8px_30px_rgba(11,61,145,.06)] ring-1 ring-pg-primary/10 transition hover:-translate-y-1 hover:ring-pg-secondary">
          <div className="aspect-[3/2] overflow-hidden bg-pg-bg"><img src={entry.image?.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
          <p className="line-clamp-1 p-3.5 text-sm font-bold text-pg-primary">{entry.title}</p>
        </button>)}</div>
      </section>}
    </div>
  </div>;
}

/** "Subscribe to download" pop-up. */
export function SubscribeModal({ item, settings, onClose, onChoosePlan }) {
  return <div className="fixed inset-0 z-[110] flex items-center justify-center bg-pg-night/70 p-3 backdrop-blur-md sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={settings.popupTitle} className="relative grid max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[28px] bg-white text-pg-primary shadow-2xl md:grid-cols-2">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-pg-primary shadow ring-1 ring-pg-primary/10 transition hover:bg-pg-bg"><X size={17} /></button>
      <div className="flex flex-col justify-center overflow-y-auto p-8 sm:p-12">
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-pg-secondary text-pg-night"><Lock size={22} /></span>
        <h3 className="text-3xl font-extrabold tracking-[-.03em] text-pg-primary">{settings.popupTitle}</h3>
        <p className="mt-5 text-sm font-semibold leading-6 text-pg-ink">{settings.popupIntro}</p>
        <ul className="mt-4 space-y-3">{settings.popupBullets.map(line => <li key={line} className="flex items-start gap-3 text-sm text-pg-ink"><Check size={16} className="mt-0.5 shrink-0 text-pg-secondary-ink" />{line}</li>)}</ul>
        <button type="button" onClick={onChoosePlan} className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-pg-secondary px-7 py-3.5 text-sm font-extrabold text-pg-night shadow-[0_8px_22px_rgba(59,167,242,.35)] transition hover:brightness-105">{settings.popupButton}</button>
      </div>
      <div className="relative hidden min-h-[420px] place-items-center bg-pg-bg p-8 md:grid">
        {item?.image?.url && <img src={item.image.url} alt={item.title} className="max-h-[420px] w-full rounded-2xl object-contain shadow-[0_18px_50px_rgba(11,61,145,.2)]" />}
      </div>
    </section>
  </div>;
}

/** Plans page: the plans are created by the admin. */
export function PlansOverlay({ plans, settings, onClose, onBuy, currentPlanId = "", busyPlan = "" }) {
  const grid = plans.length >= 4 ? "xl:grid-cols-4" : plans.length === 3 ? "lg:grid-cols-3" : plans.length === 2 ? "lg:grid-cols-2 max-w-4xl" : "max-w-md";
  return <div className="fixed inset-0 z-[120] overflow-y-auto bg-pg-bg-soft text-pg-primary" role="dialog" aria-modal="true" aria-label={settings.plansTitle}>
    <button type="button" onClick={onClose} aria-label="Close" className="fixed right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-pg-primary shadow-lg ring-1 ring-pg-primary/10 transition hover:bg-pg-bg"><X size={18} /></button>
    <div className="mx-auto max-w-[1400px] px-4 pb-20 pt-16 sm:px-8">
      <h2 className="mx-auto max-w-4xl text-center text-[clamp(30px,5vw,60px)] font-extrabold leading-[1.05] tracking-[-.04em] text-pg-primary">{settings.plansTitle}</h2>
      {settings.plansSubtitle && <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-7 text-pg-muted">{settings.plansSubtitle}</p>}
      {plans.length === 0 ? <p className="mx-auto mt-14 max-w-md rounded-2xl border border-dashed border-pg-primary/20 bg-white p-10 text-center text-sm text-pg-muted">Plans will be available soon.</p>
        : <div className={`mx-auto mt-14 grid gap-5 ${grid}`}>{plans.map(plan => <article key={plan.id} className={`relative flex flex-col rounded-3xl bg-white p-7 shadow-[0_14px_44px_rgba(11,61,145,.07)] ${plan.highlight ? "border-2 border-pg-secondary" : "border border-pg-primary/10"}`}>
          {plan.badge && <span className={`absolute -top-3.5 left-8 rounded-full px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ${plan.highlight ? "bg-pg-secondary text-pg-night" : "bg-pg-primary text-white"}`}>{plan.badge}</span>}
          <h3 className="text-3xl font-extrabold tracking-[-.03em] text-pg-primary">{plan.name}</h3>
          {plan.description && <p className="mt-3 min-h-[48px] text-[13px] leading-6 text-pg-muted">{plan.description}</p>}
          <div className="mt-6">{plan.priceLabel && <p className="text-sm text-pg-muted">{plan.priceLabel}</p>}<p className="mt-1 flex items-end gap-1.5"><span className="text-5xl font-extrabold tracking-[-.04em] text-pg-primary">{plan.price}</span>{plan.period && <span className="pb-1.5 text-sm text-pg-muted">{plan.period}</span>}</p></div>
          {plan.amount > 0 && onBuy ? <button type="button" disabled={Boolean(busyPlan) || plan.id === currentPlanId} onClick={() => onBuy(plan)} className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-extrabold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 ${plan.highlight ? "bg-pg-secondary text-pg-night" : "bg-pg-primary text-white"}`}>{plan.id === currentPlanId ? <><Check size={15} />Your current plan</> : busyPlan === plan.id ? "Opening payment…" : plan.buttonLabel || `Get ${plan.name}`}</button>
            : plan.buttonUrl ? <a href={plan.buttonUrl} target="_blank" rel="noreferrer" className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-extrabold transition hover:brightness-110 ${plan.highlight ? "bg-pg-secondary text-pg-night" : "bg-pg-primary text-white"}`}>{plan.buttonLabel || "Get started"}<ArrowUpRight size={15} /></a>
            : <span className="mt-6 inline-flex cursor-not-allowed items-center justify-center rounded-xl bg-pg-bg px-5 py-4 text-sm font-bold text-pg-muted">{plan.buttonLabel || "Coming soon"}</span>}
          {plan.features?.length > 0 && <ul className="mt-6 space-y-3 border-t border-pg-primary/10 pt-6">{plan.features.map(feature => <li key={feature} className="flex items-start gap-2.5 text-[13px] font-semibold leading-5 text-pg-ink"><Check size={15} className="mt-0.5 shrink-0 text-pg-secondary-ink" />{feature}</li>)}</ul>}
        </article>)}</div>}
    </div>
  </div>;
}
