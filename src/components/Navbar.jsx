"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import Brand from "./Brand";
import PullCord from "./theme/PullCord";
import ProfileButton, { MobileProfileLink } from "./ProfileButton";
import { MarkerText, Mark } from "@/components/kokonutui/marker-text";

// Tailwind ko poori class strings chahiye, isliye inhe dynamically mat jodna.
// Har glass class min-[1280px]: ke andar hai, to mobile/tablet par kuch nahi badalta.
const GLASS_HEADER =
  "min-[1280px]:border-transparent min-[1280px]:bg-transparent min-[1280px]:px-6 min-[1280px]:py-[10px] min-[1280px]:shadow-none min-[1280px]:[backdrop-filter:none] min-[1280px]:[-webkit-backdrop-filter:none]";

// Liquid glass pill: koi blur nahi, sirf gradient, tint, border aur inner highlights
const GLASS_PILL = [
  "min-[1280px]:h-[68px] min-[1280px]:max-w-[1280px] min-[1280px]:border-white/40",
  "min-[1280px]:bg-[rgba(8,16,40,0.28)]",
  "min-[1280px]:bg-[linear-gradient(135deg,rgba(255,255,255,0.22),rgba(255,255,255,0.04)_55%,rgba(255,255,255,0.14))]",
  "min-[1280px]:shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_1px_rgba(255,255,255,0.18),inset_0_0_22px_rgba(255,255,255,0.1),0_10px_34px_rgba(0,0,0,0.28)]",
  "min-[1280px]:[&>a]:!text-white min-[1280px]:[&>a_*:not(.text-pg-cyan)]:!text-white",
  "min-[1280px]:[&>a]:[text-shadow:0_1px_8px_rgba(0,0,0,0.35)] min-[1280px]:[&>a_img]:rounded-full",
].join(" ");

const GLASS_LINK =
  "min-[1280px]:text-white min-[1280px]:hover:text-white min-[1280px]:hover:opacity-80 min-[1280px]:[text-shadow:0_1px_8px_rgba(0,0,0,0.35)]";

// Sirf "Digital Marketing" menu aur uske submenu par Kokonut marker-text.
const isDigital = item => /digital/i.test(item?.label || "");

// wait = 0: turant (scroll me dikhte hi draw hota hai). wait > 0: dropdown ki pullDown animation (scaleY) khatam hone ke
// baad mount hota hai, kyunki marker text ki position mount par naapta hai.
function MenuMark({ children, wait = 0, color = "#f97316" }) {
  const [ready, setReady] = useState(wait === 0);
  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setReady(true), wait);
    return () => clearTimeout(timer);
  }, [wait]);
  if (!ready) return children;
  return <MarkerText as="span" show={wait > 0 ? true : undefined}><Mark type="underline" color={color}>{children}</Mark></MarkerText>;
}

const HERO_MEDIA = '[data-nav-hero], video, iframe[src*="youtube"], iframe[src*="vimeo"]';

// Video se uska hero section nikalo
function getHero(node) {
  const marked = node.closest("[data-nav-hero], section");
  if (marked) return marked;
  let el = node.parentElement;
  while (el?.parentElement && getComputedStyle(el).position === "absolute") el = el.parentElement;
  return el;
}

export default function Navbar({ menu, loading }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [glass, setGlass] = useState(false);
  const navRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const onKey = event => { if (event.key === "Escape") { setOpenId(null); setMobileOpen(false); } };
    const onOutside = event => { if (navRef.current && !navRef.current.contains(event.target)) setOpenId(null); };
    document.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onOutside);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onOutside); };
  }, []);

  // Har route par hero video dhundo; agar woh navbar ke theek neeche se shuru hota hai to use navbar ke peeche kheench lo
  useEffect(() => {
    const header = navRef.current;
    if (!header) return;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const pulled = new Map(); // hero -> purana inline margin
    let frame = 0;

    const restore = () => {
      pulled.forEach((margin, el) => { el.style.marginTop = margin; });
      pulled.clear();
    };

    const check = () => {
      frame = 0;
      if (!desktop.matches) { restore(); setGlass(false); return; }

      const height = header.offsetHeight;
      const mid = header.getBoundingClientRect().top + height / 2;
      let over = false;

      new Set([...document.querySelectorAll(HERO_MEDIA)].map(getHero)).forEach(hero => {
        if (!hero || header.contains(hero)) return;
        let rect = hero.getBoundingClientRect();
        const pageTop = rect.top + window.scrollY;
        // sirf bada, page ke top wala section hi hero maana jayega
        if (pageTop > height + 4 || rect.width < window.innerWidth * 0.8 || rect.height < 300) return;

        if (!pulled.has(hero) && Math.abs(pageTop - height) <= 4) {
          pulled.set(hero, hero.style.marginTop);
          const current = parseFloat(getComputedStyle(hero).marginTop) || 0;
          hero.style.marginTop = `${current - height}px`;
          rect = hero.getBoundingClientRect();
        }
        if (rect.top < mid && rect.bottom > mid) over = true;
      });

      setGlass(over);
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };

    schedule();
    // API se data aane ke baad hero render ho to bhi pakad lega
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    const lenis = window.lenis;
    lenis?.on("scroll", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const late = setTimeout(schedule, 400);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(late);
      observer.disconnect();
      lenis?.off?.("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      restore();
    };
  }, [pathname]);

  const close = () => { setMobileOpen(false); setOpenId(null); };

  return <header ref={navRef} data-glass={glass ? "true" : undefined} className={`pg-nav sticky top-0 z-50 min-[1280px]:max-[1599px]:!pr-[140px] border-b border-pg-primary/10 bg-white/95 shadow-[0_5px_24px_rgba(11,61,145,.04)] backdrop-blur transition-all duration-500 ${glass ? GLASS_HEADER : ""}`}>
    <div className={`mx-auto flex h-[88px] max-w-[1400px] items-center justify-between gap-5 px-8 transition-all duration-500 max-[1279px]:h-[75px] max-[560px]:px-4 min-[1280px]:rounded-full min-[1280px]:border min-[1280px]:border-transparent ${glass ? GLASS_PILL : ""}`}><Brand /><button onClick={() => setMobileOpen(value => !value)} aria-label="Toggle navigation" className="hidden rounded-lg border border-pg-primary/15 p-2 text-pg-primary max-[1279px]:grid">{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      <nav aria-label="Main navigation" className={`${mobileOpen ? "flex animate-[mobileReveal_.24s_ease-out_both]" : "hidden"} min-[1280px]:flex min-[1280px]:items-center min-[1280px]:gap-[clamp(12px,calc(2.2vw-13px),32px)] max-[1279px]:absolute max-[1279px]:left-4 max-[1279px]:right-4 max-[1279px]:top-[calc(100%+8px)] max-[1279px]:z-50 max-[1279px]:max-h-[calc(100vh-100px)] max-[1279px]:flex-col max-[1279px]:overflow-auto max-[1279px]:rounded-xl max-[1279px]:border max-[1279px]:border-pg-primary/10 max-[1279px]:bg-white max-[1279px]:p-3 max-[1279px]:shadow-xl motion-reduce:animate-none`}>
        <MobileProfileLink onNavigate={close} />
        {loading && <span className="px-3 py-2 text-xs text-pg-muted">Loading menu…</span>}
        {!loading && menu.map(item => {
          const opened = openId === item.id;
          if (item.type === "link") return <a key={item.id} href={item.href} onClick={close} className={`whitespace-nowrap py-3 text-[13px] font-semibold text-pg-ink transition-colors hover:text-pg-secondary max-[1279px]:w-full max-[1279px]:px-2 ${glass ? GLASS_LINK : ""}`}>{item.label}</a>;
          return <div key={item.id} className="relative flex h-full items-center max-[1279px]:block max-[1279px]:w-full">
            <button onClick={() => setOpenId(value => value === item.id ? null : item.id)} aria-expanded={opened} className={`inline-flex items-center gap-2 whitespace-nowrap py-3 text-[13px] font-semibold text-pg-ink transition-colors hover:text-pg-secondary max-[1279px]:w-full max-[1279px]:justify-between max-[1279px]:px-2 ${glass ? GLASS_LINK : ""}`}>{isDigital(item) ? <MenuMark>{item.label}</MenuMark> : item.label}<ChevronDown size={14} className={`transition-transform duration-300 ${opened ? "rotate-180" : ""}`} /></button>
            {opened && <div className="absolute left-[-22px] top-[calc(100%-7px)] z-30 mt-1 w-[270px] origin-top animate-[pullDown_1.1s_ease-out_both] rounded-xl border border-pg-primary/10 bg-white p-3 shadow-[0_22px_55px_rgba(11,61,145,.15)] max-[1279px]:static max-[1279px]:mb-2 max-[1279px]:w-full max-[1279px]:shadow-none motion-reduce:animate-none">
              <a href={item.href} onClick={close} className="flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-bold text-pg-secondary-ink hover:bg-pg-bg">Overview — {isDigital(item) ? <MenuMark wait={1150}>{item.label}</MenuMark> : item.label}<ArrowUpRight size={14} /></a>
              {(item.items || []).map(child => <a key={child.id} href={child.href} onClick={close} className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs text-pg-ink transition-colors hover:bg-pg-bg hover:text-pg-primary">{isDigital(item) ? <MenuMark wait={1150}>{child.label}</MenuMark> : child.label}<ArrowUpRight size={14} className="translate-x-[-4px] opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" /></a>)}
            </div>}
          </div>;
        })}
      </nav>
    </div>
    <ProfileButton glass={glass} />
    <PullCord />
  </header>;
}