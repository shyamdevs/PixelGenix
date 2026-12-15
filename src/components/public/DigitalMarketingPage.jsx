"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePopup } from "../design/popups/PopupContext";
import { safeHref } from "../code-sections/safeHref";
import Fx from "../motion/Fx";
import Tilt from "../motion/Tilt";
import ServicesGrid from "./services/ServicesGrid";
import ProjectsStack from "./ProjectsStack";
import ExpandFaq from "./ExpandFaq";
import RichText from "../code-sections/service-pages/RichText";
import { Mark, MarkerText } from "../kokonutui/marker-text";
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Briefcase, Building2, Camera, Car, Check,
  ChevronLeft, ChevronRight, CircleDollarSign, Clapperboard, Code2, GraduationCap, HeartPulse,
  Dumbbell, Factory, Hotel, Instagram, Landmark, Laptop, Leaf, LineChart, MapPin, Megaphone, MousePointerClick, Plane, Play, Plus, Scale, Search,
  ShieldCheck, ShoppingBag, Sparkles, Star, Stethoscope, Store, Target, TrendingUp, Utensils, Users, Video, X,
} from "lucide-react";

const processSteps = [
  { number: "01", title: "Research & discovery", text: "Understand your business model, audience, competitors, current channels and the gaps worth fixing first.", icon: Search, color: "#0b3d91" },
  { number: "02", title: "Strategy & planning", text: "Build a practical channel plan with clear priorities, messaging, budgets and measurable objectives.", icon: BookOpen, color: "#ff692a" },
  { number: "03", title: "Campaign setup", text: "Prepare tracking, landing pages, creative assets, content workflows and campaign structures before launch.", icon: Target, color: "#3ba7f2" },
  { number: "04", title: "Monitor & optimize", text: "Review real performance signals, test ideas and improve targeting, content and conversion journeys.", icon: Activity, color: "#19166b" },
  { number: "05", title: "Report & grow", text: "Share clear learnings, next actions and a roadmap for scaling what is working.", icon: TrendingUp, color: "#1a6fc4" },
];

const industries = [
  ["E-commerce", ShoppingBag], ["Real estate", Building2], ["Healthcare", HeartPulse], ["Education", GraduationCap],
  ["Food & beverage", Utensils], ["IT & SaaS", Code2], ["Fashion & lifestyle", Sparkles], ["Travel & hospitality", MapPin],
  ["Manufacturing", Activity], ["Finance & legal", ShieldCheck],
];

const industryIconMap = {
  Activity, Briefcase, Building2, Camera, Car, Code2, Dumbbell, Factory, GraduationCap,
  HeartPulse, Hotel, Landmark, Laptop, Leaf, MapPin, Plane, Scale, ShieldCheck,
  ShoppingBag, Sparkles, Stethoscope, Store, Utensils, Users,
};
const defaultIndustryIconNames = ["ShoppingBag", "Building2", "HeartPulse", "GraduationCap", "Utensils", "Code2", "Sparkles", "MapPin", "Activity", "ShieldCheck"];

const plans = [
  { name: "Starter", audience: "For local businesses getting started", price: "₹7,999", note: "per month", features: ["Basic on-page SEO foundation", "8 social posts per month", "Google Ads account review / setup", "Monthly performance summary"], tone: "light" },
  { name: "Growth", audience: "For teams ready to build momentum", price: "₹14,999", note: "per month", features: ["Advanced SEO improvements", "15 social posts per month", "Google & Meta campaign management", "Lead funnel recommendations", "Fortnightly performance review"], tone: "light" },
  { name: "Professional", audience: "For brands scaling multiple channels", price: "₹24,999", note: "per month", features: ["SEO strategy & content support", "30 social posts + short-form content", "Google, Meta & remarketing campaigns", "Creative and video support", "Detailed reporting & account lead"], tone: "featured" },
  { name: "Enterprise", audience: "For complex or multi-location teams", price: "₹49,999", note: "per month", features: ["Custom omnichannel roadmap", "Multi-platform campaign execution", "Dedicated senior account lead", "Extended creative production support", "Executive reporting & consulting"], tone: "light" },
];

/* ---------- 3D tilt card + cursor bubble (Digital Marketing page only) ---------- */
const prefersReducedMotion = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
// Mouse events never fire for finger scrolling, so touch phones are safe without a media-query check.

// One shared bubble for the whole page. Every Digital Marketing section registers itself, so the bubble
// works even if the Hero section is removed; it is created once and removed when the last section unmounts.
// let bubbleUsers = 0;
// let stopBubble = null;
// function startBubble() {
//   const node = document.createElement("div");
//   node.setAttribute("aria-hidden", "true");
//   node.id = "dm-cursor-bubble";
//   Object.assign(node.style, {
//     position: "fixed", left: "0", top: "0", zIndex: "2147483000", width: "30px", height: "30px", borderRadius: "9999px", pointerEvents: "none",
//     opacity: "0", transition: "opacity .3s ease", willChange: "transform",
//     background: "radial-gradient(circle at 30% 26%, rgba(255,255,255,.95) 0, rgba(255,255,255,.55) 9%, rgba(255,255,255,0) 26%), radial-gradient(circle at 38% 34%, #8fcbf7 0%, #3ba7f2 38%, #0b3d91 100%)",
//     boxShadow: "0 10px 26px rgba(59,167,242,.38), inset -7px -9px 16px rgba(10,23,64,.5), inset 5px 6px 10px rgba(255,255,255,.28)",
//   });
//   document.body.appendChild(node);
//   const calm = prefersReducedMotion(); // reduced motion: bubble stays exactly on the cursor, no lag / stretch
//   const target = { x: 0, y: 0 };
//   const pos = { x: 0, y: 0 };
//   let frame = 0;
//   let visible = false;
//   let big = false;
//   const show = value => { visible = value; node.style.opacity = value ? "1" : "0"; };
//   const onMove = event => {
//     if (event.pointerType === "touch") return;
//     target.x = event.clientX; target.y = event.clientY;
//     if (!visible) { pos.x = target.x; pos.y = target.y; show(true); }
//     big = Boolean(event.target?.closest?.("a,button,[role='button'],input,select,textarea,summary"));
//   };
//   const onOut = event => { if (!event.relatedTarget) show(false); };
//   const onBlur = () => show(false);
//   const tick = () => {
//     const ease = calm ? 1 : 0.14;
//     pos.x += (target.x - pos.x) * ease;
//     pos.y += (target.y - pos.y) * ease;
//     const stretch = calm ? 0 : Math.min(0.25, Math.hypot(target.x - pos.x, target.y - pos.y) / 600);
//     const angle = Math.atan2(target.y - pos.y, target.x - pos.x) * 180 / Math.PI;
//     const base = big ? 1.35 : 1;
//     node.style.transform = `translate3d(${pos.x - 23}px, ${pos.y - 23}px, 0) rotate(${angle}deg) scale(${base + stretch}, ${base - stretch * 0.6})`;
//     frame = requestAnimationFrame(tick);
//   };
//   window.addEventListener("pointermove", onMove, { passive: true, capture: true });
//   document.addEventListener("mouseout", onOut);
//   window.addEventListener("blur", onBlur);
//   frame = requestAnimationFrame(tick);
//   return () => {
//     cancelAnimationFrame(frame);
//     window.removeEventListener("pointermove", onMove, { capture: true });
//     document.removeEventListener("mouseout", onOut);
//     window.removeEventListener("blur", onBlur);
//     node.remove();
//   };
// }
// function CursorBubble() {
//   useEffect(() => {
//     bubbleUsers += 1;
//     if (bubbleUsers === 1) stopBubble = startBubble();
//     return () => {
//       bubbleUsers -= 1;
//       if (bubbleUsers === 0 && stopBubble) { stopBubble(); stopBubble = null; }
//     };
//   }, []);
//   return null;
// }

function Reveal({ children, className = "", from = "up", delay = 0 }) {
  return <Fx from={from} delay={delay} className={className}>{children}</Fx>;
}

function SectionHeading({ eyebrow, title, accent, description, dark = false, centered = false }) {
  return <div className={`${centered ? "mx-auto text-center" : ""} max-w-3xl`}>
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.16em] ${dark ? "border-pg-secondary/25 bg-pg-secondary/10 text-pg-sky" : "border-pg-secondary/20 bg-pg-bg text-pg-secondary-ink"}`}><span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-pg-secondary" : "bg-pg-secondary"}`} />{eyebrow}</span>
    <h2 className={`mt-4 text-3xl font-black leading-[1.12] tracking-[-.04em] sm:text-4xl lg:text-[42px] ${dark ? "text-white" : "text-pg-ink"}`}>{title} <span className={dark ? "text-pg-sky" : "text-pg-primary"}><MarkerText as="span"><Mark type="underline">{accent}</Mark></MarkerText></span></h2>
    {description && <RichText as="p" text={description} className={`mt-4 text-sm leading-7 ${dark ? "text-white/65" : "text-pg-muted"}`} />}
  </div>;
}

function HeroDashboard() {
  const bars = [34, 46, 41, 58, 54, 72, 65, 84, 78, 96, 89, 112];
  return <div className="relative mx-auto w-full max-w-[570px]">
    <div className="absolute -left-12 top-8 h-36 w-36 rounded-full bg-pg-secondary/20 blur-3xl" />
    <div className="absolute -bottom-10 right-0 h-44 w-44 rounded-full bg-pg-accent/15 blur-3xl" />
    <div className="relative rounded-[28px] border border-white/15 bg-white/[.07] p-3 shadow-[0_35px_100px_rgba(0,0,0,.35)] backdrop-blur-xl sm:p-4">
      <div className="flex items-center justify-between border-b border-white/10 px-2 pb-3"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-pg-accent"/><span className="h-2 w-2 rounded-full bg-[#f3c64f]"/><span className="h-2 w-2 rounded-full bg-[#31d5a2]"/><span className="ml-2 text-[10px] font-semibold text-white/55">PIXELGenix / Growth overview</span></div><span className="rounded-full border border-pg-sky/25 bg-pg-sky/10 px-2.5 py-1 text-[9px] font-bold text-pg-sky">STRATEGY DASHBOARD PREVIEW</span></div>
      <div className="grid grid-cols-2 gap-3 p-2 pt-4">
        <div className="rounded-2xl border border-white/10 bg-pg-night/55 p-4"><p className="text-[9px] font-bold uppercase tracking-widest text-white/45">Growth channels</p><p className="mt-2 text-2xl font-black text-white">360°</p><p className="mt-1 text-[10px] text-pg-sky">One connected strategy</p></div>
        <div className="rounded-2xl border border-white/10 bg-pg-night/55 p-4"><p className="text-[9px] font-bold uppercase tracking-widest text-white/45">Optimization</p><p className="mt-2 text-2xl font-black text-white">Always on</p><p className="mt-1 text-[10px] text-pg-accent-soft">Test · learn · improve</p></div>
      </div>
      <div className="mt-1 rounded-2xl border border-white/10 bg-pg-night/65 p-4 sm:p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-bold text-white/50">Channel performance map</p><p className="mt-1 text-sm font-extrabold text-white">From attention to action</p></div><div className="grid h-9 w-9 place-items-center rounded-xl bg-pg-secondary/15 text-pg-sky"><LineChart size={18}/></div></div>
        <div className="mt-5 flex h-[150px] items-end gap-2 border-b border-l border-white/10 px-2 pb-0 sm:h-[176px]">{bars.map((height, index) => <div key={index} className="group relative flex h-full flex-1 items-end"><div className="w-full rounded-t-md bg-gradient-to-t from-pg-secondary to-pg-sky opacity-80 transition duration-500 group-hover:opacity-100" style={{ height: `${height / 120 * 100}%`, animation: `dm-bar-rise .8s ${index * 55}ms both` }}/></div>)}</div>
        <div className="mt-3 flex justify-between text-[9px] font-medium text-white/35"><span>Discover</span><span>Engage</span><span>Convert</span><span>Retain</span></div>
      </div>
      <div className="absolute -left-5 top-[42%] hidden -translate-y-1/2 items-center gap-2 rounded-2xl border border-white/15 bg-pg-primary/90 px-3 py-2.5 shadow-xl sm:flex"><span className="grid h-8 w-8 place-items-center rounded-xl bg-pg-accent/15 text-pg-accent-soft"><Target size={17}/></span><span><b className="block text-[10px] text-white">Better targeting</b><small className="text-[9px] text-white/50">Intent-led campaigns</small></span></div>
      <div className="absolute -right-4 bottom-10 hidden items-center gap-2 rounded-2xl border border-white/15 bg-pg-primary/90 px-3 py-2.5 shadow-xl sm:flex"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#31d5a2]/15 text-[#59e0b2]"><BarChart3 size={17}/></span><span><b className="block text-[10px] text-white">Clear reporting</b><small className="text-[9px] text-white/50">Decisions from data</small></span></div>
    </div>
  </div>;
}


function CountUpValue({ value }) {
  const [display, setDisplay] = useState("0");
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const raw = String(value || "");
    const match = raw.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
    if (!match) { setDisplay(raw); return; }
    const [, prefix, numberText, suffix] = match;
    const target = Number(numberText);
    const decimals = (numberText.split(".")[1] || "").length;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) { setDisplay(raw); return; }
    let frame = 0;
    let start = null;
    let observer;
    const animate = timestamp => {
      if (!start) start = timestamp;
      const progress = Math.min(1, (timestamp - start) / 1500);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    observer = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { frame = requestAnimationFrame(animate); observer.disconnect(); } });
    observer.observe(node);
    return () => { observer?.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref}>{display}</span>;
}

const GOOGLE_REVIEWS_URL = "https://www.google.com/maps/place/PixelGenix+IT+Solutions/@26.8891657,75.7453937,3515m/data=!3m1!1e3!4m12!1m2!2m1!1spixelgenix+it+solution!3m8!1s0x396db5c092d4e8b9:0x5199edbd85b5d1db!8m2!3d26.8891657!4d75.7644481!9m1!1b1!15sChZwaXhlbGdlbml4IGl0IHNvbHV0aW9uWhgiFnBpeGxlZ2VuaXggaXQgc29sdXRpb26SARBtYXJrZXRpbmdfYWdlbmN54AEA!16s%2Fg%2F11xn3n0xvl?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D";
const DIGITAL_MARKETING_REVIEW_CATEGORIES = new Set(["digital-marketing", "seo", "social-media", "ppc", "local-seo"]);
const DIGITAL_MARKETING_REVIEW_LABELS = { "digital-marketing": "Digital Marketing", seo: "SEO", "social-media": "Social Media", ppc: "PPC / Google Ads", "local-seo": "Local SEO" };

function ReviewCard({ review }) {
  const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
  return <article className="flex h-full min-h-[260px] w-[300px] shrink-0 flex-col rounded-2xl border border-pg-border bg-white p-6 shadow-[0_12px_32px_rgba(11,61,145,.045)] transition duration-300 hover:-translate-y-1 hover:border-pg-secondary/50 hover:shadow-xl sm:w-[360px]">
    <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 text-[10px] font-extrabold text-pg-muted"><span className="text-xl font-black leading-none" style={{ background: "conic-gradient(from -45deg,#4285f4 0 25%,#34a853 25% 50%,#fbbc05 50% 75%,#ea4335 75% 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span> Google</span><span className="rounded-full bg-pg-bg px-2.5 py-1 text-[8px] font-bold text-pg-secondary-ink">{DIGITAL_MARKETING_REVIEW_LABELS[review.serviceCategory] || "Digital Marketing"}</span></div>
    <div className="mt-5 flex gap-1 text-[#f5ad28]" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, star) => <Star key={star} size={14} fill={star < rating ? "currentColor" : "none"} />)}</div>
    <p className="mt-4 flex-1 whitespace-pre-line text-xs leading-7 text-pg-muted">“{review.reviewText}”</p>
    <div className="mt-6 flex items-center justify-between gap-3 border-t border-pg-border pt-4"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pg-bg text-[10px] font-black uppercase text-pg-primary">{String(review.author || "G").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("")}</span><span className="min-w-0"><strong className="block truncate text-[10px] font-extrabold text-pg-primary">{review.author}</strong>{review.date && <small className="mt-1 block text-[9px] text-pg-muted">{review.date}</small>}</span></div><a href={review.sourceUrl || GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[9px] font-extrabold text-pg-secondary-ink transition hover:text-pg-primary">Google source ↗</a></div>
  </article>;
}

function GoogleReviewsCarousel({ reviews = [] }) {
  const publishedReviews = useMemo(() => reviews
    .filter(review => review?.showOnWebsite !== false && DIGITAL_MARKETING_REVIEW_CATEGORIES.has(review?.serviceCategory || "digital-marketing"))
    .slice(0, 8), [reviews]);
  // 3 or fewer reviews fit on screen, so they stay still; more reviews scroll like the partner strip.
  const moving = publishedReviews.length > 3;
  const duration = Math.max(40, publishedReviews.length * 9);

  return <section id="google-reviews" className="border-t border-pg-border bg-pg-bg-soft py-20 sm:py-24 lg:py-28">
    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
      <Reveal className="mx-auto mb-10 max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-pg-primary/10 bg-white px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-pg-primary"><span className="text-lg font-black leading-none" style={{ background: "conic-gradient(from -45deg,#4285f4 0 25%,#34a853 25% 50%,#fbbc05 50% 75%,#ea4335 75% 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span> Google reviews · Digital marketing</span>
        <h2 className="mt-4 text-3xl font-black tracking-[-.04em] text-pg-ink sm:text-4xl">Experiences shared by <span className="text-pg-primary">our clients.</span></h2>
        <p className="mt-3 text-xs leading-6 text-pg-muted">Read original Google feedback about digital marketing, SEO, social media and paid advertising services.</p>
        <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-[10px] font-extrabold text-white shadow-lg shadow-pg-primary/15 transition hover:-translate-y-0.5 hover:bg-pg-secondary">Read all reviews on Google <ArrowUpRight size={14}/></a>
      </Reveal>

      {publishedReviews.length > 0 ? (moving
        ? <div className="dm-review-mask overflow-hidden py-3" onMouseEnter={event => event.currentTarget.querySelector(".dm-review-track")?.classList.add("is-paused")} onMouseLeave={event => event.currentTarget.querySelector(".dm-review-track")?.classList.remove("is-paused")}>
          <div className="dm-review-track flex w-max items-stretch" style={{ animationDuration: `${duration}s` }} aria-label="Google reviews">
            {[0, 1].map(copy => <div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-stretch gap-5 pr-5">
              {publishedReviews.map((review, index) => <ReviewCard key={`${copy}-${review.id || index}`} review={review} />)}
            </div>)}
          </div>
        </div>
        : <div className="flex flex-wrap items-stretch justify-center gap-5">{publishedReviews.map((review, index) => <ReviewCard key={review.id || index} review={review} />)}</div>
      ) : <div className="rounded-2xl border border-dashed border-pg-primary/20 bg-white px-6 py-12 text-center"><span className="text-3xl font-black" style={{ background: "conic-gradient(from -45deg,#4285f4 0 25%,#34a853 25% 50%,#fbbc05 50% 75%,#ea4335 75% 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span><h3 className="mt-3 text-sm font-extrabold text-pg-primary">Google reviews will appear here</h3><p className="mx-auto mt-2 max-w-xl text-[10px] leading-6 text-pg-muted">Add up to 8 genuine Google reviews about digital marketing in Admin → Digital Marketing → Projects Manager → Google reviews. Paste the reviewer name and review text exactly as shown on Google.</p></div>}
    </div>
    <style>{`@keyframes dm-reviews-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } } .dm-review-mask { -webkit-mask-image: linear-gradient(to right, transparent, #000 5%, #000 95%, transparent); mask-image: linear-gradient(to right, transparent, #000 5%, #000 95%, transparent); } .dm-review-track { animation: dm-reviews-marquee 60s linear infinite; will-change: transform; } .dm-review-track.is-paused { animation-play-state: paused; } @media (prefers-reduced-motion: reduce) { .dm-review-track { animation: none; } #google-reviews [data-dm-reveal] { transition: none !important; transform: none !important; opacity: 1 !important; } }`}</style>
  </section>;
}

const digitalMarketingFaqs = [
  ["What digital marketing services does PIXELGenix provide?", "We help businesses with SEO, local SEO, social media marketing and management, Google Ads, Meta Ads, campaign creative, video editing and content support. The right mix depends on your goals, audience and budget."],
  ["How long does it take to see results from digital marketing?", "Paid campaigns can begin generating measurable data soon after launch, while SEO usually takes longer because rankings and organic visibility build over time. Timelines vary by competition, website condition, budget and the quality of the offer."],
  ["Can I choose only SEO, social media or paid ads?", "Yes. You can start with an individual service or combine channels into a coordinated plan. We recommend the mix after understanding your business priorities."],
  ["Do you work with small and local businesses?", "Yes. Strategy can be tailored for local shops, clinics, restaurants, professional services, e-commerce brands and growing companies. Scope and deliverables should fit the business stage."],
  ["Do I need a website before running Google or Meta Ads?", "A website or focused landing page is useful for many campaigns, but the best destination depends on the objective. Some campaigns can use a lead form, call or messaging destination where appropriate."],
  ["What is included in an SEO engagement?", "An SEO engagement may include technical checks, keyword and search-intent research, on-page improvements, content recommendations, local visibility work and performance reporting. The exact scope is agreed before work starts."],
  ["How do you measure campaign performance?", "We agree on useful metrics before launch, such as qualified enquiries, conversion rate, cost per lead, return on ad spend or organic search visibility. Reporting should explain both what changed and what action comes next."],
  ["Can you help my business show up on Google Maps?", "Yes. Local SEO work can include Google Business Profile setup and optimisation, consistent business details, review-gathering guidance and local content. Results depend on your location, competition and how complete and accurate your listing is."],
  ["Will I get regular updates and a point of contact?", "Yes. We agree on a reporting rhythm and a main contact at the start, so you know what is being worked on, what the numbers show and what the next step is."],
  ["Can I change my package as my business grows?", "Yes. Package scope can be reviewed as your goals, channels and workload change. Any change to deliverables, pricing or advertising budget should be confirmed before it takes effect."],
];

function DigitalMarketingFAQ() {
  return <ExpandFaq faqs={digitalMarketingFaqs} />;
}

function PackageButton({ plan, openPopup }) {
  const label = (plan.buttonLabel ?? "").trim() || "Discuss this plan";
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-[10px] font-extrabold transition ${plan.featured ? "bg-pg-accent text-white hover:bg-pg-accent-dark" : "bg-pg-bg text-pg-primary hover:bg-pg-primary hover:text-white"}`;
  if (plan.popupId) return <button type="button" onClick={() => openPopup(plan.popupId)} className={cls}>{label} <ArrowRight size={13}/></button>;
  return <a href={safeHref(plan.buttonHref) === "#" ? "#growth-diagnostic" : safeHref(plan.buttonHref)} className={cls}>{label} <ArrowRight size={13}/></a>;
}

export default function DigitalMarketingPage({ page, content = {}, part = "all", editing = false }) {
  const { open: openPopup } = usePopup();
  const showPart = key => part === "all" || part === key;
  const industryItems = content.industriesManaged
    ? (content.industries || []).filter(item => item.showOnWebsite !== false)
    : content.industries?.length
      ? content.industries.filter(item => item.showOnWebsite !== false)
      : industries.map(([name], index) => ({ id: name, name, icon: defaultIndustryIconNames[index], showOnWebsite: true }));
  const packageItems = (content.packagesManaged
    ? (content.packages || [])
    : content.packages?.length ? content.packages : plans.map((plan, index) => ({ ...plan, id: plan.name.toLowerCase(), featured: plan.tone === "featured", order: index + 1 })))
    .slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const partnerItems = (content.partners || [])
    .filter(item => item?.name && item?.logo?.url)
    .slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  useEffect(() => {
    if (part !== "all" && part !== "hero") return undefined;
    const root = document.documentElement;
    root.classList.add("dm-motion-ready");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-dm-reveal]").forEach(node => node.classList.add("is-visible"));
      return () => root.classList.remove("dm-motion-ready");
    }

    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting); // replay when scrolling back up
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    const observeReveals = node => {
      if (!(node instanceof Element)) return;
      if (node.matches("[data-dm-reveal]")) observer.observe(node);
      node.querySelectorAll?.("[data-dm-reveal]").forEach(child => observer.observe(child));
    };
    document.querySelectorAll("[data-dm-reveal]").forEach(node => observer.observe(node));
    const mutationObserver = new MutationObserver(mutations => mutations.forEach(mutation => mutation.addedNodes.forEach(observeReveals)));
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
      root.classList.remove("dm-motion-ready");
    };
  }, [part]);

  return <div className="dm-page overflow-hidden bg-white text-pg-ink">
    {!editing }
    {showPart("hero") && (
      <>
            <section className="relative isolate overflow-hidden bg-pg-night text-white">
              <div className="dm-hero-grid pointer-events-none absolute inset-0 opacity-50"/><div className="pointer-events-none absolute -right-40 -top-36 h-[480px] w-[480px] rounded-full bg-pg-secondary/15 blur-[110px]"/><div className="pointer-events-none absolute -bottom-52 left-[-5%] h-[420px] w-[420px] rounded-full bg-pg-accent/10 blur-[110px]"/>
              <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.03fr_.97fr] lg:gap-8 lg:px-10 lg:py-24">
                <Reveal from="left"><div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-pg-secondary/25 bg-pg-secondary/10 px-3.5 py-2 text-[9px] font-extrabold uppercase tracking-[.2em] text-pg-sky"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pg-secondary"/>360° Digital growth system</span><h1 className="mt-6 text-[clamp(2.7rem,6vw,5.4rem)] font-black leading-[.98] tracking-[-.065em]">Make every <span className="dm-gradient-text">digital move</span> count.</h1><p className="mt-6 max-w-xl text-sm leading-8 text-white/65 sm:text-base">From search visibility and social storytelling to performance campaigns, we connect the channels that help your brand get discovered, earn attention and turn interest into action.</p><div className="mt-8 flex flex-wrap gap-3"><a href="#services" className="inline-flex items-center gap-2 rounded-xl bg-pg-accent px-5 py-3.5 text-xs font-extrabold text-white shadow-[0_12px_35px_rgba(255,105,42,.24)] transition hover:-translate-y-1 hover:bg-pg-accent-dark">Explore our services <ArrowRight size={15}/></a><a href="#featured-projects" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.06] px-5 py-3.5 text-xs font-bold text-white transition hover:border-pg-secondary/60 hover:bg-white/10">View selected work <ArrowDown size={14}/></a></div><div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[9px] font-bold uppercase tracking-[.14em] text-white/40"><span className="flex items-center gap-1.5"><Check size={12} className="text-pg-sky"/>Strategy first</span><span className="flex items-center gap-1.5"><Check size={12} className="text-pg-sky"/>Channel aligned</span><span className="flex items-center gap-1.5"><Check size={12} className="text-pg-sky"/>Measured continuously</span></div></div></Reveal>
                <Reveal from="right" delay={150} className="lg:pl-4"><HeroDashboard/></Reveal>
              </div>
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-pg-secondary/70 to-transparent"/>
            </section>
      </>
    )}
    {showPart("services") && (
      <>
            <ServicesGrid content={content}/>
      </>
    )}
    {showPart("process") && (
      <>
            <section id="framework" className="bg-white py-20 sm:py-24 lg:py-28"><div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10"><Reveal from="blur" className="mx-auto mb-14 max-w-3xl text-center"><SectionHeading centered eyebrow="From ideas to action" title="A clear process." accent="No guesswork." description="A five-stage framework keeps strategy, execution and learning connected from the first conversation to the next growth opportunity."/></Reveal><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{processSteps.map((step, index) => { const Icon = step.icon; return <Reveal key={step.number} from="pop" delay={index * 120} className="h-full"><Tilt className="h-full" radius={22}><article className="relative h-full rounded-[22px] border border-pg-primary/10 bg-pg-bg-soft p-5 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_40px_rgba(11,61,145,.08)]"><div className="flex items-center justify-between"><span className="text-[10px] font-black tracking-[.15em] text-pg-muted">PHASE {step.number}</span><span className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-lg" style={{ background: step.color }}><Icon size={18}/></span></div><h3 className="mt-6 text-sm font-extrabold text-pg-primary">{step.title}</h3><p className="mt-3 text-[10px] leading-6 text-pg-muted">{step.text}</p>{index < processSteps.length - 1 && <div className="absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-pg-border bg-white text-pg-secondary-ink shadow-sm lg:grid"><ArrowRight size={13}/></div>}</article></Tilt></Reveal>; })}</div><div className="mt-12 text-center"><a href="#growth-diagnostic" className="inline-flex items-center gap-2 text-xs font-extrabold text-pg-primary transition hover:text-pg-secondary-ink">Discuss your growth roadmap <ArrowRight size={14}/></a></div></div></section>
      </>
    )}
    {showPart("metrics") && (
      <>
            <section className="relative overflow-hidden border-y border-slate-800 bg-pg-night py-12 text-white sm:py-14">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,167,242,.13),transparent_58%)]"/>
              <div className="relative mx-auto grid max-w-[1320px] grid-cols-2 gap-6 px-5 sm:px-8 md:grid-cols-4 lg:px-10">
                {[[TrendingUp, "250% ↑", "Average traffic growth", "text-pg-sky"], [Target, "3X ↑", "More leads generated", "text-pg-accent-soft"], [Sparkles, "200+", "Brands promoted", "text-amber-400"], [Star, "98%", "Client satisfaction", "text-emerald-400"]].map(([Icon, value, label, tone]) => <Reveal key={label}><div className="flex items-center gap-3 border-white/10 md:border-r md:px-5 md:first:pl-0 last:border-0"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 ${tone}`}><Icon size={19}/></span><div><p className="text-2xl font-black tracking-[-.04em] sm:text-3xl"><CountUpValue value={value}/></p><p className="mt-1 text-[9px] font-semibold leading-4 text-white/50">{label}</p></div></div></Reveal>)}
              </div>
            </section>
      </>
    )}
    {showPart("industries") && (
      <>
            <section id="industries" className="bg-pg-bg-soft py-20 sm:py-24 lg:py-28"><div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:items-start lg:px-10"><div><Reveal from="left"><SectionHeading eyebrow="Tailored sector strategy" title="Growth that understands" accent="your industry." description="A campaign for a neighbourhood clinic should not look like a campaign for a national e-commerce brand. We shape the plan around how your customers choose."/></Reveal><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">{industryItems.map((item, index) => { const Icon = industryIconMap[item.icon] || industryIconMap[defaultIndustryIconNames[index % defaultIndustryIconNames.length]] || Activity; return <Reveal key={item.id || item.name} from="zoom" delay={(index % 6) * 60}><div className="group flex items-center gap-3 rounded-2xl border border-pg-primary/10 bg-white p-3.5 transition duration-300 hover:-translate-y-1 hover:border-pg-secondary/50 hover:shadow-lg"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink transition group-hover:bg-pg-primary group-hover:text-white"><Icon size={17}/></span><span className="text-[10px] font-extrabold text-pg-ink">{item.name}</span></div></Reveal>; })}</div></div><Reveal><aside className="relative overflow-hidden rounded-[28px] border border-pg-secondary/20 bg-gradient-to-br from-pg-primary to-pg-secondary p-7 text-white shadow-[0_24px_65px_rgba(10,23,64,.24)] sm:p-9"><div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-pg-secondary/20"/><div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-pg-secondary/20"/><div className="relative"><div className="flex items-center justify-between"><span className="text-[9px] font-extrabold uppercase tracking-[.18em] text-pg-sky">The PIXELGenix approach</span><span className="grid h-9 w-9 place-items-center rounded-full bg-pg-secondary/15 text-pg-sky"><Star size={16}/></span></div><h3 className="mt-7 text-3xl font-black leading-tight tracking-[-.04em]">Strategy over <span className="text-pg-sky">random activity.</span></h3><p className="mt-4 text-xs leading-7 text-white/65">A good marketing plan is more than a list of deliverables. It connects a clear audience, a useful message, a relevant channel and a measurable next step.</p><ul className="mt-7 space-y-4">{[["Data-informed decisions", "Review the signals that matter to your business."], ["Channel-specific execution", "Use each platform for the job it can do best."], ["Creative with a purpose", "Make every asset communicate one clear idea."], ["Transparent reporting", "Know what changed, what was learned and what comes next."], ["Continuous improvement", "Refine the system as audience behaviour evolves."]].map(([title, text]) => <li key={title} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pg-secondary/15 text-pg-sky"><Check size={12}/></span><span><strong className="block text-[11px] text-white">{title}</strong><small className="mt-1 block text-[10px] leading-5 text-white/55">{text}</small></span></li>)}</ul><div className="mt-8 border-t border-white/10 pt-5"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-white/40">Our working principle</p><p className="mt-1 text-sm font-extrabold text-white">Make the next decision clearer than the last.</p></div></div></aside></Reveal></div></section>
      </>
    )}
    {showPart("projects") && (
      <>
            <ProjectsStack projects={content.projects || []}/>
      </>
    )}
    {showPart("packages") && (
      <>
            <section id="packages" className="bg-white py-20 sm:py-24 lg:py-28"><div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10"><Reveal className="mx-auto mb-12 max-w-3xl text-center"><SectionHeading centered eyebrow="Flexible engagement · Clear scope" title="Choose the level of" accent="support you need." description="Start with the package that fits your current stage. We can refine the scope after understanding your goals, channels and resources."/></Reveal><div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">{packageItems.map((plan, index) => <Reveal key={plan.id || plan.name} from="pop" delay={index * 110} className="h-full"><Tilt className="h-full" radius={24}><article className={`relative flex h-full flex-col rounded-[24px] border p-6 transition duration-300 hover:-translate-y-2 ${plan.featured ? "border-pg-secondary bg-gradient-to-b from-pg-primary to-pg-night text-white shadow-[0_25px_60px_rgba(11,61,145,.2)]" : "border-pg-primary/10 bg-white text-pg-primary shadow-[0_12px_32px_rgba(11,61,145,.045)] hover:border-pg-secondary/45 hover:shadow-xl"}`}>{plan.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-pg-accent px-3 py-1 text-[8px] font-black uppercase tracking-[.12em] text-white hover:bg-pg-accent-dark transition-colors duration-300">Most chosen</span>}<div className="flex items-center justify-between"><span className={`grid h-9 w-9 place-items-center rounded-xl ${plan.featured ? "bg-pg-bg text-pg-secondary-ink" : "bg-pg-bg text-pg-secondary-ink"}`}><Sparkles size={17}/></span><span className={`text-[9px] font-extrabold uppercase tracking-[.15em] ${plan.featured ? "text-pg-sky" : "text-pg-muted"}`}>0{index + 1} / {plan.name}</span></div><h3 className={`mt-5 text-xl font-black ${plan.featured ? "text-white" : "text-pg-primary"}`}>{plan.name} pack</h3><p className={`mt-1 min-h-8 text-[10px] leading-5 ${plan.featured ? "text-white/55" : "text-pg-muted"}`}>{plan.audience}</p><div className={`my-6 border-b pb-6 ${plan.featured ? "border-white/10" : "border-pg-primary/10"}`}><span className="text-3xl font-black tracking-[-.05em]">{plan.price}</span><span className={`ml-1 text-[10px] ${plan.featured ? "text-white/50" : "text-pg-muted"}`}>/ {plan.note}</span></div><ul className="mb-8 flex-1 space-y-3">{plan.features.map(feature => <li key={feature} className={`flex gap-2.5 text-[10px] leading-5 ${plan.featured ? "text-white/75" : "text-pg-muted"}`}><Check size={13} className={`mt-0.5 shrink-0 ${plan.featured ? "text-pg-sky" : "text-pg-secondary-ink"}`}/>{feature}</li>)}</ul><PackageButton plan={plan} openPopup={openPopup} /></article></Tilt></Reveal>)}</div><p className="mt-6 text-center text-[9px] leading-5 text-pg-muted">Packages are starting scopes. Advertising spend, taxes and third-party platform fees are separate unless agreed in writing.</p></div></section>
      </>
    )}
    {showPart("platforms") && (
      <>
        {(partnerItems.length > 0 || part === "platforms") && <section aria-label="Partners and platforms" className="border-y border-pg-border bg-white py-8 sm:py-9">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <p className="mb-6 text-center text-[9px] font-extrabold uppercase tracking-[.18em] text-pg-muted">Trusted by <span className="font-black text-pg-primary">1,000+ fast-growing businesses</span> & certified industry partners worldwide</p>
            {partnerItems.length > 0 ? <div className="dm-partner-mask overflow-hidden" onMouseEnter={event => event.currentTarget.querySelector(".dm-partner-track")?.classList.add("is-paused")} onMouseLeave={event => event.currentTarget.querySelector(".dm-partner-track")?.classList.remove("is-paused")}>
              <div className="dm-partner-track flex w-max items-center" aria-label="Partner logos">
                {[0, 1].map(copy => <div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16">
                  {partnerItems.map(partner => <div key={`${copy}-${partner.id || partner.name}`} className="flex shrink-0 items-center gap-3 px-2" title={partner.name}>
                    <img src={partner.logo.url} alt="" loading="lazy" className="h-10 w-auto max-w-[120px] shrink-0 object-contain" />
                    <span className="whitespace-nowrap text-[13px] font-extrabold tracking-[-.01em] text-pg-primary">{partner.name}</span>
                  </div>)}
                </div>)}
              </div>
            </div> : <div className="rounded-xl border border-dashed border-pg-primary/15 bg-pg-bg-soft px-5 py-8 text-center text-xs text-pg-muted">Add partner logos in Admin → Digital Marketing → Projects Manager → Partners & Platforms.</div>}
          </div>
          <style>{`@keyframes dm-partners-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } } .dm-partner-mask { -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); } .dm-partner-track { animation: dm-partners-marquee 30s linear infinite; will-change: transform; } .dm-partner-track.is-paused { animation-play-state: paused; } @media (prefers-reduced-motion: reduce) { .dm-partner-track { animation: none; } }`}</style>
        </section>}
      </>
    )}
    {showPart("benefits") && (
      <>
            <section className="bg-pg-bg-soft py-16 sm:py-20"><div className="mx-auto grid max-w-[1320px] gap-5 px-5 sm:px-8 md:grid-cols-3 lg:px-10">{[[ShieldCheck, "Clarity at every step", "Know the objective, deliverables and priorities before work begins."], [BarChart3, "Reporting you can use", "Understand the activity, the signal behind it and the next recommended action."], [Sparkles, "Creative that fits the brand", "Keep messaging and visuals consistent across every customer touchpoint."]].map(([Icon, title, text]) => <Reveal key={title} from="zoom" className="h-full"><article className="flex h-full gap-4 rounded-2xl border border-pg-primary/10 bg-white p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink"><Icon size={20}/></span><div><h3 className="text-sm font-extrabold text-pg-primary">{title}</h3><p className="mt-2 text-[10px] leading-6 text-pg-muted">{text}</p></div></article></Reveal>)}</div></section>
      </>
    )}
    {showPart("reviews") && (
      <GoogleReviewsCarousel reviews={content.googleReviews || []} />
    )}
    {showPart("faq") && <DigitalMarketingFAQ />}
    {showPart("cta") && (
      <>
            <section id="growth-diagnostic" className="relative overflow-hidden bg-pg-night py-20 text-white sm:py-24"><div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-pg-secondary/15 blur-[100px]"/><div className="pointer-events-none absolute -bottom-32 left-[-5%] h-80 w-80 rounded-full bg-pg-accent/10 blur-[100px]"/><div className="relative mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center lg:px-10"><Reveal className="max-w-2xl"><span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-pg-sky">Your next growth chapter</span><h2 className="mt-4 text-3xl font-black leading-tight tracking-[-.04em] sm:text-4xl">Ready to make your marketing <span className="text-pg-sky">work together?</span></h2><p className="mt-4 max-w-xl text-sm leading-7 text-white/60">Start with your business goals. We’ll help map the channels, content and campaigns that deserve your attention first.</p></Reveal><Reveal><a href="#services" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-pg-accent px-6 py-4 text-xs font-extrabold text-white shadow-[0_12px_35px_rgba(255,105,42,.24)] transition hover:-translate-y-1 hover:bg-pg-accent-dark">Explore the growth suite <ArrowUpRight size={15}/></a></Reveal></div></section>
      </>
    )}
  </div>;
}