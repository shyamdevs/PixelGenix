"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Folder, LayoutGrid, Menu as MenuIcon, TrendingUp } from "lucide-react";
import { TEMPLATE_PREVIEW_COUNT, templateSettings, templatesOf } from "./templateConfig";
import { PlansOverlay, SubscribeModal, TemplateDetail } from "./TemplateViews";
import useScrollSpy from "./useScrollSpy";
import { getStudent, onStudentChange } from "../../lib/studentAuth";
import { myTemplates, claimTemplate, buyPlan, openFile } from "../../lib/templateStore";
import { showNotice } from "../../lib/accountAlerts";

/* Sidebar animation is modelled on the Otika admin template:
   - the whole layout animates with "transition: all .5s" (width 250px <-> 65px "mini" mode, off-canvas slide on mobile),
   - the active item is a coloured pill with a soft coloured shadow, hovered items get a light background,
   - in mini mode every item shows a fly-out label on hover. */
const EXPANDED = 250;
const MINI = 68;

function TemplateCard({ item, index, menuLabel, onOpen }) {
  return <button type="button" data-motion-card onClick={() => onOpen(item)} className="group block text-left">
    <div className="aspect-[3/2] overflow-hidden rounded-2xl bg-pg-night shadow-[0_10px_34px_rgba(11,61,145,.1)] ring-1 ring-pg-primary/10 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_56px_rgba(11,61,145,.2)] group-hover:ring-pg-secondary/50">
      {item.image?.url ? <img src={item.image.url} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" /> : <div className="grid h-full place-items-center text-xs text-white/50">No image</div>}
    </div>
    <div className="flex items-center justify-between gap-3 px-1 pt-3">
      <h4 className="line-clamp-1 text-sm font-extrabold text-pg-primary">{item.title}</h4>
      {menuLabel && <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-pg-secondary-ink ring-1 ring-pg-primary/10">{menuLabel}</span>}
    </div>
  </button>;
}

export default function TemplateShowcase({ menus = [], templates = [], plans = [], settings: savedSettings = {}, title = "Templates", description = "", showHeader = true, preview = false }) {
  const [active, setActive] = useState("all");
  const [mini, setMini] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [open, setOpen] = useState(null);
  const [subscribeFor, setSubscribeFor] = useState(null);
  const [plansOpen, setPlansOpen] = useState(false);
  const chipRow = useRef(null);
  const [user, setUser] = useState(null);
  const [mine, setMine] = useState({ subscription: null, owned: [] });
  const [busy, setBusy] = useState(""); // id of the template being downloaded, or "plan:<id>" while a plan is being paid
  const pending = useRef(null);         // the template the visitor wanted when they were sent to buy a plan
  useEffect(() => { if (preview) return undefined; const sync = () => setUser(getStudent()); sync(); return onStudentChange(sync); }, [preview]);
  const refresh = token => myTemplates(token).then(setMine).catch(() => {});
  useEffect(() => { if (!user?.token || preview) { setMine({ subscription: null, owned: [] }); return; } refresh(user.token); }, [user?.token, preview]);
  const ownedIds = useMemo(() => new Set(mine.owned.map(entry => entry.templateId)), [mine]);
  const settings = useMemo(() => templateSettings(savedSettings), [savedSettings]);
  const menuList = useMemo(() => menus.filter(menu => menu.label), [menus]);
  const activeMenu = menuList.find(menu => menu.id === active);
  useEffect(() => { if (active !== "all" && !activeMenu) setActive("all"); }, [active, activeMenu]);
  const pick = id => { setActive(id); setDrawer(false); };
  const openTemplate = item => {
    setOpen(item);
    try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#t-${item.id}`); } catch { /* ignore */ }
  };
  const closeTemplate = () => {
    setOpen(null); setSubscribeFor(null); setPlansOpen(false);
    try { window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`); } catch { /* ignore */ }
  };
  // Opening a shared link like /menu/templates#t-<id> shows that template straight away.
  useEffect(() => {
    if (preview || typeof window === "undefined") return;
    const id = window.location.hash.startsWith("#t-") ? window.location.hash.slice(3) : "";
    const found = id && templates.find(item => item.id === id);
    if (found) setOpen(found);
  }, [preview, templates]);
  // Escape closes the top-most layer first: plans -> subscribe pop-up -> template page.
  useEffect(() => {
    if (!open && !subscribeFor && !plansOpen) return undefined;
    const onKey = event => {
      if (event.key !== "Escape" || document.querySelector(".swal2-container")) return;
      if (plansOpen) setPlansOpen(false); else if (subscribeFor) setSubscribeFor(null); else closeTemplate();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, subscribeFor, plansOpen]);
  const toLogin = itemId => window.location.assign(`/account?next=${encodeURIComponent(`${window.location.pathname}${itemId ? `#t-${itemId}` : ""}`)}`);
  const askLogin = async (itemId, what) => {
    const answer = await showNotice({ icon: "info", title: "Log in first", text: `Please log in or create an account to ${what}.`, confirmButtonText: "Log in", showCancelButton: true, cancelButtonText: "Not now" });
    if (answer.isConfirmed) toLogin(itemId);
  };
  // Download = take the template with my plan: it is saved in Profile > Templates and its source files start downloading.
  const download = async item => {
    if (preview) return;
    if (!user) return askLogin(item.id, "download this template");
    setBusy(item.id);
    try {
      const result = await claimTemplate(item.id, user.token);
      openFile(result.url);
      refresh(user.token);
      if (result.added) showNotice({ icon: "success", title: "Added to your Templates", text: `“${item.title}” is saved in Profile → Templates and your download has started.`, timer: 4500, timerProgressBar: true });
    } catch (e) {
      if (e.data?.code === "NO_PLAN") { pending.current = item; setSubscribeFor(item); }
      else showNotice({ icon: e.data?.code === "LIMIT" ? "info" : "error", title: e.data?.code === "LIMIT" ? "Download limit reached" : "Could not download", text: e.message });
    } finally { setBusy(""); }
  };
  const buy = async plan => {
    if (preview) return;
    if (!user) return askLogin(open?.id, "buy a plan");
    setBusy(`plan:${plan.id}`);
    try {
      const result = await buyPlan(plan, user.token);
      refresh(user.token);
      setPlansOpen(false);
      await showNotice({ icon: "success", title: `${plan.name} plan is active`, text: `Valid till ${new Date(result.subscription.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. You can download templates now.` });
      const wanted = pending.current; pending.current = null;
      if (wanted) download(wanted);
    } catch (e) {
      if (!e.cancelled) showNotice({ icon: "error", title: "Payment not completed", text: e.message });
    } finally { setBusy(""); }
  };
  const scrollChips = step => chipRow.current?.scrollBy({ left: step * 320, behavior: "smooth" });
  const total = menuList.reduce((sum, menu) => sum + templatesOf(templates, menu.id).length, 0);
  const width = mini ? MINI : EXPANDED;
  const spy = useScrollSpy(menuList.map(menu => `tpl-sec-${menu.id}`), active === "all" && !preview);

  const itemClass = on => `group/item relative flex h-[46px] w-full items-center rounded-lg text-[13px] font-semibold transition-all duration-300 ${mini ? "justify-center px-0" : "gap-3 px-4"} ${on ? "bg-pg-secondary text-white shadow-[0_4px_10px_rgba(59,167,242,.45)]" : "text-pg-ink hover:bg-pg-bg"}`;
  const entry = (id, label, count, Icon) => {
    // In the "All" view the pill follows the section being scrolled (like the Jellyfish "Our Expertise" list).
    const spied = active === "all" && spy;
    const on = id === "all" ? active === "all" && !spied : spied ? spy === `tpl-sec-${id}` : active === id;
    return <li key={id}>
      <button type="button" onClick={() => pick(id)} aria-current={on ? "true" : undefined} className={itemClass(on)}>
        <Icon size={mini ? 19 : 16} className="shrink-0 transition-transform duration-300 group-hover/item:scale-110" />
        <span className={`truncate text-left transition-all duration-300 ${mini ? "w-0 opacity-0" : "flex-1 opacity-100"}`}>{label}</span>
        {!mini && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${on ? "bg-white/25 text-white" : "bg-pg-bg text-pg-muted"}`}>{count}</span>}
        {mini && <span className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-pg-night px-3 py-2 text-[11px] font-bold text-white opacity-0 shadow-xl transition-all duration-200 group-hover/item:translate-x-1 group-hover/item:opacity-100 max-lg:hidden">{label} · {count}</span>}
      </button>
    </li>;
  };

  const grid = list => <div data-pgx-stagger className="grid gap-x-6 gap-y-9 sm:grid-cols-2">{list.map((item, index) => <TemplateCard key={item.id} item={item} index={index} menuLabel={menuList.find(menu => menu.id === item.menuId)?.label} onOpen={openTemplate} />)}</div>;

  return <section className={preview ? "relative" : "relative min-h-[70vh]"}>
    <style>{`@keyframes tplRise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}.tpl-rise{animation:tplRise .6s cubic-bezier(.22,1,.36,1) both}@media (prefers-reduced-motion:reduce){.tpl-rise{animation:none}}`}</style>
    {showHeader && <header className="mx-auto max-w-7xl px-5 pb-2 pt-12 sm:px-8"><h1 className="text-[clamp(32px,5vw,56px)] font-extrabold tracking-[-2px] text-pg-primary">{title}</h1>{description && <p className="mt-3 max-w-3xl text-sm leading-7 text-pg-muted">{description}</p>}</header>}
    <div className="border-b border-pg-primary/10 bg-pg-bg-soft">
      <div className="mx-auto max-w-[1500px] px-4 pb-1 pt-9 sm:px-8">
        <h1 className="text-[clamp(30px,4.6vw,54px)] font-extrabold leading-[1.05] tracking-[-.04em] text-pg-primary">{settings.heroTitle}</h1>
        {settings.heroText && <p className="mt-3 max-w-3xl text-[15px] leading-7 text-pg-muted">{settings.heroText}</p>}
      </div>
      <div className="mx-auto flex max-w-[1500px] items-center gap-2 px-4 py-5 sm:px-8">
        <button type="button" onClick={() => scrollChips(-1)} aria-label="Scroll menus left" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-pg-primary shadow-sm ring-1 ring-pg-primary/15 transition hover:ring-pg-secondary"><ChevronLeft size={17} /></button>
        <div ref={chipRow} className="flex min-w-0 flex-1 gap-3 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: "all", label: "All templates" }, ...menuList].map(menu => {
            const on = active === menu.id;
            return <button key={menu.id} type="button" onClick={() => pick(menu.id)} aria-pressed={on} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-[15px] font-semibold transition-all duration-300 ${on ? "border-pg-primary bg-pg-primary text-white shadow-[0_8px_20px_rgba(11,61,145,.25)]" : "border-pg-primary/20 bg-white text-pg-ink hover:-translate-y-0.5 hover:border-pg-secondary"}`}><TrendingUp size={15} />{menu.label}</button>;
          })}
        </div>
        <button type="button" onClick={() => scrollChips(1)} aria-label="Scroll menus right" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-pg-primary shadow-sm ring-1 ring-pg-primary/15 transition hover:ring-pg-secondary"><ChevronRight size={17} /></button>
      </div>
    </div>
    <div className="relative flex">
      {drawer && <button aria-label="Close menu" onClick={() => setDrawer(false)} className="fixed inset-0 z-30 bg-pg-navy/40 backdrop-blur-[2px] lg:hidden" />}
      <aside style={{ width: width }} aria-label="Template menu"
        className={`${preview ? "" : "lg:sticky lg:top-[88px] lg:h-[calc(100vh-88px)]"} max-lg:fixed max-lg:bottom-0 max-lg:top-[75px] max-lg:z-40 max-lg:!w-[250px] ${drawer ? "max-lg:left-0" : "max-lg:-left-[250px]"} shrink-0 self-start overflow-visible border-r border-pg-primary/10 bg-white shadow-[0_4px_25px_rgba(0,0,0,.06)] transition-all duration-500`}>
        <div className={`flex h-full flex-col py-4 ${mini ? "max-lg:overflow-y-auto lg:overflow-visible" : "overflow-y-auto overflow-x-hidden"}`}>
          <div className={`mb-2 flex items-center ${mini ? "justify-center px-0" : "justify-between px-5"}`}>
            {!mini && <p className="font-mono text-[10px] font-bold uppercase tracking-[1.3px] text-pg-muted">Browse</p>}
            <button type="button" onClick={() => (window.matchMedia?.("(min-width:1024px)").matches ? setMini(value => !value) : setDrawer(false))} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"} className="grid h-8 w-8 place-items-center rounded-lg text-pg-muted transition hover:bg-pg-bg hover:text-pg-primary">{mini ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
          </div>
          <ul className={`space-y-1 ${mini ? "px-2.5" : "px-3"}`}>
            {entry("all", "All Templates", total, LayoutGrid)}
            {menuList.map(menu => entry(menu.id, menu.label, templatesOf(templates, menu.id).length, Folder))}
          </ul>
          {menuList.length === 0 && !mini && <p className="mx-4 mt-4 rounded-xl border border-dashed border-pg-primary/20 p-4 text-[11px] leading-5 text-pg-muted">No sidebar menu yet. Add one from the admin page.</p>}
        </div>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">
        <div className="mb-6 flex items-center gap-3 lg:hidden"><button type="button" onClick={() => setDrawer(true)} className="inline-flex items-center gap-2 rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-primary"><MenuIcon size={16} />Menu</button><span className="text-xs font-semibold text-pg-muted">{activeMenu ? activeMenu.label : "All Templates"}</span></div>
        <div key={active}>
          {active === "all" ? (menuList.length === 0 || total === 0
            ? <p className="rounded-2xl border border-dashed border-pg-primary/20 bg-white p-12 text-center text-sm text-pg-muted">No templates added yet.</p>
            : <div className="space-y-12">{menuList.map(menu => {
              const list = templatesOf(templates, menu.id);
              if (!list.length) return null;
              return <section key={menu.id} id={`tpl-sec-${menu.id}`} className="scroll-mt-28">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{menu.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{list.length} template{list.length === 1 ? "" : "s"}</p></div>
                  {list.length > TEMPLATE_PREVIEW_COUNT && <button type="button" onClick={() => pick(menu.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[11px] font-bold text-pg-secondary-ink ring-1 ring-pg-primary/10 transition hover:bg-pg-bg hover:ring-pg-secondary">View all {list.length}<ArrowRight size={13} /></button>}
                </div>
                {grid(list.slice(0, TEMPLATE_PREVIEW_COUNT))}
              </section>;
            })}</div>)
            : <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-2xl font-extrabold tracking-[-.04em] text-pg-primary">{activeMenu?.label}</h2><p className="mt-1 text-[11px] text-pg-muted">{templatesOf(templates, active).length} template{templatesOf(templates, active).length === 1 ? "" : "s"}</p></div>
                <button type="button" onClick={() => pick("all")} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[11px] font-bold text-pg-primary ring-1 ring-pg-primary/10 transition hover:ring-pg-secondary"><ChevronLeft size={13} />All templates</button>
              </div>
              {templatesOf(templates, active).length ? grid(templatesOf(templates, active)) : <p className="rounded-2xl border border-dashed border-pg-primary/20 bg-white p-12 text-center text-sm text-pg-muted">No templates in this menu yet.</p>}
            </section>}
        </div>
      </div>
    </div>
    {open && <TemplateDetail item={open} menus={menuList} templates={templates} settings={settings} onClose={closeTemplate} onOpen={openTemplate} onDownload={download} owned={ownedIds.has(open.id)} busy={busy === open.id} />}
    {open && subscribeFor && <SubscribeModal item={subscribeFor} settings={settings} onClose={() => { setSubscribeFor(null); pending.current = null; }} onChoosePlan={() => { setSubscribeFor(null); setPlansOpen(true); }} />}
    {plansOpen && <PlansOverlay plans={plans} settings={settings} onClose={() => { setPlansOpen(false); pending.current = null; }} onBuy={buy} currentPlanId={mine.subscription?.planId || ""} busyPlan={busy.startsWith("plan:") ? busy.slice(5) : ""} />}
  </section>;
}
