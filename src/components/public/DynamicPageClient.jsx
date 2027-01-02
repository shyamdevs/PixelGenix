"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "../Navbar";
import SiteFooter from "../SiteFooter";
import SectionMedia from "./SectionMedia";
import { hasDesign } from "../design/designModel";
import { request } from "../../api";
import { prefetchCourses } from "../../lib/learnCache";
import { isMobileAppKind, isEditingKind, isGraphicKind, isAutomationKind, courseCategoryOf, isAboutKind, isBlogKind, isContactKind, isFreelancerKind, isProjectsKind, isTemplateKind, isVideosKind, isWebDevKind } from "./pageKinds";
import FuseLoader from "./FuseLoader";
const LostAtSea = dynamic(() => import("../sea/LostAtSea"));
import { isGalleryPage } from "./galleryConfig";

/* Every page type lives in its own chunk and is downloaded only when that page is opened. Before, this one file imported all of them
   (3D gallery, contact scene, projects vortex, design renderer, ...), so even the Courses page had to download and parse all that code first.
   The loaders are plain functions so the matching chunk can also be started early (see the effect in DynamicPageClient). */
const lazy = loader => dynamic(loader, { ssr: false });
const loadCourses = () => import("./courses/CoursesShowcase");
const loadCategory = () => import("./courses/CategoryCourses");
const loadProjectsHero = () => import("./projects/ProjectsHero");
const loadProjectsShowcase = () => import("./projects/ProjectsShowcase");
const PublicPageSections = lazy(() => import("./PublicPageSections"));
const DesignRenderer = lazy(() => import("../design/DesignRenderer"));
const DigitalMarketingPage = lazy(() => import("./DigitalMarketingPage"));
const GalleryShowcase = lazy(() => import("./GalleryShowcase"));
const MobileApp = lazy(() => import("./mobileApp/MobileApp"));
const VideoEditing = lazy(() => import("./cut/VideoEditing"));
const GraphicDesign = lazy(() => import("./graphic/GraphicDesign"));
const Automation = lazy(() => import("./automation/Automation"));
const WebDevFeatured = lazy(() => import("./webdev/WebDevFeatured"));
const WebProjects = lazy(() => import("./webdev/WebProjects"));
const LetsWork = lazy(() => import("./webdev/LetsWork"));
const WebDevFaq = lazy(() => import("./webdev/WebDevFaq"));
const BlogBook = lazy(() => import("./BlogBook"));
const ProjectsHero = lazy(loadProjectsHero);
const ProjectsShowcase = lazy(loadProjectsShowcase);
const AboutPage = lazy(() => import("./AboutPage"));
const ContactPage = lazy(() => import("./contact/ContactPage"));
const ContactHero = lazy(() => import("./contact/ContactHero"));
const TemplateShowcase = lazy(() => import("./TemplateShowcase"));
const VideoShowcase = lazy(() => import("./VideoShowcase"));
const FreelancerShowcase = lazy(() => import("./FreelancerShowcase"));
const CoursesShowcase = lazy(loadCourses);
const CategoryCourses = lazy(loadCategory);
function LegacyCard({ card }) {
  return <article className="overflow-hidden rounded-2xl border border-pg-primary/10 bg-white shadow-lg">
    {card.media?.url && <div className="overflow-hidden bg-pg-night"><SectionMedia media={card.media} section={{ mediaHeight: "260px", objectFit: "cover" }} /></div>}
    <div className="p-5"><h3 className="text-lg font-bold text-pg-primary">{card.title}</h3>
      {card.shortInfo && <p className="mt-2 text-[10px] font-bold uppercase text-pg-secondary-ink">{card.shortInfo}</p>}
      {card.description && <p className="mt-3 text-sm leading-7 text-pg-muted">{card.description}</p>}
      {card.liveUrl && <a href={card.liveUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-xs font-bold text-pg-secondary-ink">Visit website ↗</a>}
    </div>
  </article>;
}
function LegacyPage({ page, content }) {
  return <><section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
    {content.heroMedia?.url && <SectionMedia media={content.heroMedia} section={{ mediaWidth: "100%", mediaHeight: "650px", objectFit: "contain" }} />}
    <h1 className="mt-8 text-[clamp(36px,6vw,72px)] font-extrabold leading-tight text-pg-primary">{content.title || page.label}</h1>
    {content.subtitle && <h2 className="mt-5 text-xl font-semibold text-pg-secondary-ink">{content.subtitle}</h2>}
    {content.description && <p className="mt-5 max-w-3xl text-base leading-8 text-pg-muted">{content.description}</p>}
    {content.body && <p className="mt-6 whitespace-pre-wrap text-sm leading-8 text-pg-muted">{content.body}</p>}
  </section>{content.cards?.length > 0 && <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">{content.cards.map(card => <LegacyCard key={card.id} card={card} />)}</section>}</>;
}
export default function DynamicPageClient({ slug }) {
  const [page, setPage] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [held, setHeld] = useState(true); // keeps the loader on screen while its fuse finishes burning
  const [error, setError] = useState("");
  // The slug already tells which page is coming: start its code and its data now, in parallel with the page request, instead of after it.
  useEffect(() => {
    if (String(slug || "").toLowerCase() === "courses") { prefetchCourses(); loadCourses(); }
    else if (courseCategoryOf(null, slug, null)) { prefetchCourses({ classes: false }); loadCategory(); }
    else if (isProjectsKind(null, slug, null)) { loadProjectsHero(); loadProjectsShowcase(); }
  }, [slug]);
  useEffect(() => {
    let active = true;
    setLoading(true); setHeld(true); setError("");
    Promise.all([request(`/pages/${encodeURIComponent(slug)}`), request("/menu")])
      .then(([pageData, menuData]) => { if (active) { setPage(pageData); setMenu(menuData); } })
      .catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  const analyticsContent = page?.pageContent;
  const programmingContent = page?.pageContent;
  const crmContent = page?.pageContent;
  const shieldContent = page?.pageContent;
  const relayContent = page?.pageContent;
  const altitudeContent = page?.pageContent;
  const apexContent = page?.pageContent;
  const forgeContent = page?.pageContent;
  const paradeContent = page?.pageContent;
 const paradeParent=page?.pageType==="menu" && menu.find(m=>m.slug===page.slug);
 const content = paradeContent?.paradeInitialized ? {...paradeContent,paradeItems:paradeParent?.items||[],paradeProjects:menu.find(m=>isProjectsKind(m.id,m.slug,m.label))?.href,paradeContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : forgeContent?.forgeInitialized ? {...forgeContent,forgeContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : apexContent?.apexInitialized ? {...apexContent,apexContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : altitudeContent?.altitudeInitialized ? {...altitudeContent,altitudeContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : relayContent?.relayInitialized ? {...relayContent,relayContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : shieldContent?.shieldInitialized ? {...shieldContent,shieldContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : crmContent?.crmInitialized ? {...crmContent,crmContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : programmingContent?.swInitialized ? {...programmingContent,swContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : analyticsContent?.dsInitialized ? {...analyticsContent,dsContact:menu.flatMap(m=>[m,...(m.items||[])]).find(m=>isContactKind(m.id,m.slug,m.label))?.href} : analyticsContent || {};
  const normalizedSlug = String(slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const courseCategory = courseCategoryOf(page?.id, slug, page?.label);
  const isDigitalMarketingPage = ["digital-market", "digital-marketing"].includes(normalizedSlug);
  const isGallery = !isDigitalMarketingPage && isGalleryPage(page?.id, slug, page?.label);
  const isBlog = !isDigitalMarketingPage && !isGallery && isBlogKind(page?.id, slug, page?.label);
  const isTemplate = !isDigitalMarketingPage && !isGallery && !isBlog && isTemplateKind(page?.id, slug, page?.label);
  const isVideos = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && isVideosKind(page?.id, slug, page?.label);
  const isFreelancers = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && !isVideos && isFreelancerKind(page?.id, slug, page?.label);
  const isAbout = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && !isVideos && !isFreelancers && isAboutKind(page?.id, slug, page?.label);
  const isContact = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && !isVideos && !isFreelancers && !isAbout && isContactKind(page?.id, slug, page?.label);
  const isProjects = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && !isVideos && !isFreelancers && isProjectsKind(page?.id, slug, page?.label);
  // Web Development page: the scroll showcase of featured projects (edited in the admin) goes right after the hero, followed by the Static / Dynamic / E-commerce project showcases.
  const isWebDev = !isDigitalMarketingPage && !isGallery && !isBlog && !isTemplate && !isVideos && !isFreelancers && !isAbout && !isContact && !isProjects && isWebDevKind(page?.id, slug, page?.label);
  const isAI = isAutomationKind(page?.id, slug, page?.label);
  const mobileApp = isMobileAppKind(page?.id,slug,page?.label);
  const editing = isEditingKind(page?.id,slug,page?.label);
  const isGraphic = isGraphicKind(page?.id, slug, page?.label);
  const contact = (mobileApp || editing || isAI || isGraphic) && menu.flatMap(m=>[m,...(m.items || [])]).find(m=>isContactKind(m.id,m.slug,m.label));
  const featured = isWebDev ? <><WebDevFeatured projects={content.featuredProjects || []} settings={content.featuredSettings || {}} /><WebProjects projects={content.webProjects || []} featured={content.featuredProjects || []} /><WebDevFaq faqs={content.webDevFaqs} /><LetsWork /></> : null;
  if (!loading && error === "Page not found.") return <LostAtSea />;
  return <><Navbar menu={menu} loading={false} /><main className="min-h-[70vh] bg-pg-bg-soft">
    {!loading && !held && !error && isProjects && <><ProjectsHero {...(content.projectsHero || {})} /><span id="projects-start" aria-hidden="true" /></>}
    {loading || held ? <FuseLoader done={!loading} onFinish={() => setHeld(false)} /> : error ? <div className="py-32 text-center"><h1 className="text-3xl font-extrabold text-pg-primary">Page unavailable</h1><p className="mt-3 text-sm text-pg-muted">{error}</p><a href="/" className="mt-6 inline-flex rounded-xl bg-pg-primary px-5 py-3 text-xs font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300">Back to home</a></div> : (mobileApp || editing || isAI || isGraphic) ? <>
      {hasDesign(content.design) ? <DesignRenderer design={content.design} pageContent={content}/> : content.sections?.length ? <PublicPageSections sections={content.sections}/> : !content.builderVersion && <LegacyPage page={page} content={content}/>}
      {mobileApp ? <MobileApp content={content} href={contact?.href || "/services/contact-us"}/> : editing ? <VideoEditing content={content} menu={menu} href={contact?.href || "/services/contact-us"}/> : isGraphic ? <GraphicDesign content={content} menu={menu} href={contact?.href || "/services/contact-us"}/> : <Automation content={content} href={contact?.href || "/services/contact-us"}/>}
    </> : page?.slug === "courses" ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<CoursesShowcase /></> : courseCategory ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<CategoryCourses category={courseCategory} /></> : isGallery ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<GalleryShowcase items={content.gallery || []} title={content.title || page?.label || "Gallery"} description={content.description || ""} showHeader={!hasDesign(content.design)} /></> : isBlog ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<BlogBook items={content.blogs || []} title={content.title || page?.label || "Blogs"} description={content.description || ""} showHeader={!hasDesign(content.design)} /></> : isTemplate ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<TemplateShowcase menus={content.templateMenus || []} templates={content.templates || []} plans={content.templatePlans || []} settings={content.templateSettings || {}} title={content.title || page?.label || "Templates"} description={content.description || ""} showHeader={false} /></> : isVideos ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<VideoShowcase menus={content.videoMenus || []} videos={content.videos || []} settings={content.videoSettings || {}} title={content.title || page?.label || "Videos"} showHeader={!hasDesign(content.design)} /></> : isFreelancers ? <>{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<FreelancerShowcase menus={content.freelancerMenus || []} freelancers={content.freelancers || []} settings={content.freelancerSettings || {}} title={content.title || page?.label || "Freelancers"} showHeader={!hasDesign(content.design)} /></> : isProjects ? <div id="projects-sheet" className="relative bg-pg-bg-soft">{hasDesign(content.design) && <DesignRenderer design={content.design} pageContent={content} />}<ProjectsShowcase menus={content.projectMenus || []} projects={content.projectItems || []} settings={content.projectSettings || {}} /></div> : isAbout ? hasDesign(content.design) ? <DesignRenderer design={content.design} pageContent={content} /> : <AboutPage team={content.team || []} story={content.story || []} whatWeDo={content.whatWeDo || []} reviews={content.reviews || []} founder={content.founder} founders={content.founders || []} founderSettings={content.founderSettings} /> : isContact ? hasDesign(content.design) ? <>{!JSON.stringify(content.design).includes("contact-hero") && <ContactHero />}<DesignRenderer design={content.design} pageContent={content} /></> : <ContactPage pageContent={content} /> : hasDesign(content.design) ? <DesignRenderer design={content.design} pageContent={content} insertAfter={featured} /> : isDigitalMarketingPage ? <DigitalMarketingPage page={page} content={content} /> : content.sections?.length ? <><PublicPageSections sections={content.sections} />{featured}</> : content.builderVersion ? featured : <><LegacyPage page={page} content={content} />{featured}</>}
  </main><SiteFooter menu={menu} /></>;
}
