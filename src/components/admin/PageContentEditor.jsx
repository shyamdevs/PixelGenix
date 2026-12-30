"use client";
import InternManagement from "./InternManagement";
import { useState } from "react";
import { Save } from "lucide-react";
import AnalyticsManager from "./AnalyticsManager";
import {tabs as analyticsTabs} from "../public/analytics/catalog";
import { missingSoftware, restoreSoftware } from "./softwareLayers";
import SoftwareManager from "./SoftwareManager";
import {tabs as programmingTabs} from "../public/programming/catalog";
import { missingCrm, restoreCrm } from "./crmLayers";
import CrmManager from "./CrmManager";
import {tabs as crmTabs} from "../public/crm/catalog";
import { missingShield, restoreShield } from "./shieldLayers";
import ShieldManager from "./ShieldManager";
import {tabs as shieldTabs} from "../public/shield/catalog";
import { missingRelay, restoreRelay } from "./relayLayers";
import RelayManager from "./RelayManager";
import {tabs as relayTabs} from "../public/relay/catalog";
import { missingAltitude, restoreAltitude } from "./altitudeLayers";
import AltitudeManager from "./AltitudeManager";
import {tabs as altitudeTabs} from "../public/altitude/catalog";
import { missingApex, restoreApex } from "./apexLayers";
import ApexManager from "./ApexManager";
import {tabs as apexTabs} from "../public/apex/catalog";
import { missingForge, restoreForge } from "./forgeLayers";
import ForgeManager from "./ForgeManager";
import {tabs as forgeTabs} from "../public/forge/catalog";
import { missingParade, restoreParade } from "./paradeLayers";
import ServiceDesk,{deskTabs} from "./ServiceDesk";
import DesignStudio from "../design/DesignStudio";
import ImportPanel from "../design/importer/ImportPanel";
import PageSectionsEditor from "./PageSectionsEditor";
import DigitalMarketingProjectsEditor from "./DigitalMarketingProjectsEditor";
import CodePageBanner from "./CodePageBanner";
import GalleryManager from "./GalleryManager";
import BlogManager from "./BlogManager";
import TemplateManager from "./TemplateManager";
import TemplatePlansManager from "./TemplatePlansManager";
import VideoManager from "./VideoManager";
import FreelancerManager from "./FreelancerManager";
import ProjectsManager from "./ProjectsManager";
import FeaturedProjectsManager from "./FeaturedProjectsManager";
import WebProjectsManager from "./WebProjectsManager";
import TeamManager from "./TeamManager";
import FounderManager from "./FounderManager";
import StoryManager from "./StoryManager";
import ServicesManager from "./ServicesManager";
import ClassAdmin from "./ClassAdmin";
import AutomationManager from "./AutomationManager";
import { lists } from "../public/automation/automationData";
import CourseManager from "./CourseManager";
import ReviewsManager from "./ReviewsManager";
import ContactTopicsManager from "./ContactTopicsManager";
import { graphicTabs } from "../public/graphic/data";
import ComparisonEditor from "./ComparisonEditor";
import MobileManager from "./MobileManager";
import { appTabs } from "../public/mobileApp/catalog";
import CutManager from "./CutManager";
import {cutTabs} from "../public/cut/data";
import { isMobileAppKind, isEditingKind, isGraphicKind, isAutomationKind, courseCategoryOf, isAboutKind, isBlogKind, isContactKind, isFreelancerKind, isProjectsKind, isTemplateKind, isVideosKind, isWebDevKind } from "../public/pageKinds";
import { isGalleryPage as detectGallery } from "../public/galleryConfig";
import DigitalMarketingServicesEditor from "./DigitalMarketingServicesEditor";
const field = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3.5 py-3 text-xs text-pg-primary outline-none transition duration-200 focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
export default function PageContentEditor({ item, isSubmenu, parentLabel, pageRef, token, saving, onMetaChange, onContentChange, onSave }) {
  const pageUrl = isSubmenu ? `/services/${item.slug}` : `/menu/${item.slug}`;
  const sections = item.pageContent?.sections || [];
  const identity = `${item.id || ""} ${item.slug || ""} ${item.label || ""}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  const isAnalytics = Boolean(item.pageContent?.dsInitialized)||[item.id,item.slug,item.label].some(s=>/^datascience(?:and)?analytics?(?:services?|page)?$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isSoftware = Boolean(item.pageContent?.swInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:software(?:and)?programming|softwaredevelopment(?:and)?programming|programming)(?:services?|page)?$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isCrm = Boolean(item.pageContent?.crmInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:crm(?:software|solutions?|development|services)?|customerrelationshipmanagement)(?:services?|page)?$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isShield = Boolean(item.pageContent?.shieldInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:cybersecurity(?:and)?(?:networks?|networking)?|networking(?:and)?cybersecurity)(?:services?|solutions?|page)?$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isRelay = Boolean(item.pageContent?.relayInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:ivr[a-z0-9]*|interactivevoiceresponse[a-z0-9]*|whats(?:app|up)bulk[a-z0-9]*voice[a-z0-9]*)$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isAltitude = Boolean(item.pageContent?.altitudeInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:cloud(?:and)?(?:domain(?:and)?)?(?:web)?hosting(?:services?)?|clouddomain|cloudservices|domainhosting|cloud|hosting)$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isApex = Boolean(item.pageContent?.apexInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:games?development(?:services?)?|gamedev|gamedevelopmentanddesign|gamedesignanddevelopment)$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isForge = Boolean(item.pageContent?.forgeInitialized)||[item.id,item.slug,item.label].some(s=>/^(?:erp(?:software|system|development)?(?:solution|service)?s?|enterpriseresourceplanning(?:solutions?)?)$/.test(String(s).toLowerCase().replace(/[^a-z0-9]/g,"")));
  const isDigitalMarketingPage = identity.includes("digitalmarket") || identity.includes("digitalmarketing");
  const isGalleryPage = !isDigitalMarketingPage && detectGallery(item.id, item.slug, item.label);
  const isBlogPage = !isDigitalMarketingPage && !isGalleryPage && isBlogKind(item.id, item.slug, item.label);
  const isTemplatePage = !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && isTemplateKind(item.id, item.slug, item.label);
  const isVideosPage = !isSubmenu && !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && isVideosKind(item.id, item.slug, item.label);
  const isFreelancerPage = !isSubmenu && !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && !isVideosPage && isFreelancerKind(item.id, item.slug, item.label);
  const isProjectsPage = !isSubmenu && !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && !isVideosPage && !isFreelancerPage && isProjectsKind(item.id, item.slug, item.label);
  const isAboutPage = !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && !isVideosPage && !isFreelancerPage && !isProjectsPage && isAboutKind(item.id, item.slug, item.label);
  const isContactPage = !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && !isVideosPage && !isFreelancerPage && !isProjectsPage && !isAboutPage && isContactKind(item.id, item.slug, item.label);
  const isWebDevPage = !isDigitalMarketingPage && !isGalleryPage && !isBlogPage && !isTemplatePage && !isVideosPage && !isFreelancerPage && !isProjectsPage && !isAboutPage && !isContactPage && isWebDevKind(item.id, item.slug, item.label);
  const courseCategory = courseCategoryOf(item.id, item.slug, item.label);
  const isAI = isAutomationKind(item.id, item.slug, item.label);
  const isGraphic = isGraphicKind(item.id,item.slug,item.label);
  const editing = isEditingKind(item.id,item.slug,item.label);
  const isApp = isMobileAppKind(item.id,item.slug,item.label);
  const tabs = isApp ? appTabs : editing ? cutTabs : isGraphic ? graphicTabs : lists;
  const pageKind = isMobileAppKind(item.id,item.slug,item.label) ? "mobileApp" : editing ? "editing" : isGraphic ? "graphic" : isAI ? "automation" : item.slug === "courses" ? "courses" : courseCategory ? courseCategory : isWebDevPage ? "webdev" : isGalleryPage ? "gallery" : isBlogPage ? "blog" : isTemplatePage ? "template" : isVideosPage ? "video" : isFreelancerPage ? "freelancer" : isProjectsPage ? "projects" : isAboutPage ? "about" : isContactPage ? "contact" : "";
  
  const isInternshipMenu = isSubmenu && item.slug === "internship";
  const internTabs = {"intern-people":"Intern profiles","intern-roles":"Internship opportunities","intern-briefs":"Project briefs"};
  const [mode, setMode] = useState(isInternshipMenu ? "studio" : item.slug === "courses" ? "classes" : courseCategory ? "courses" : isGalleryPage ? "gallery" : isBlogPage ? "blogs" : isTemplatePage ? "templates" : isVideosPage ? "videos" : isFreelancerPage ? "freelancers" : isProjectsPage ? "projectitems" : isAboutPage ? "team" : isContactPage ? "topics" : "studio");
  const tab = id => `rounded-lg px-4 py-2 text-[11px] font-bold transition ${mode === id ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted"}`;
  return <div className="space-y-6 animate-[adminContentIn_.5s_ease-out_both] motion-reduce:animate-none">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-mono text-[9px] font-bold tracking-[1.5px] text-pg-secondary-ink">{isSubmenu ? `SUBMENU PAGE · ${parentLabel}` : "TOP-LEVEL MENU PAGE"}</p><h2 className="mt-2 text-2xl font-extrabold tracking-[-1px] text-pg-primary">{item.label || "Untitled page"}</h2><p className="mt-1 text-[11px] text-pg-muted">Public URL: <span className="font-semibold text-pg-secondary-ink">{pageUrl}</span></p></div><button onClick={onSave} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-3 text-xs font-bold text-white transition hover:bg-pg-primary-dark disabled:opacity-50"><Save size={15} />{saving ? "Saving…" : "Save page"}</button></header>
    <CodePageBanner item={item} token={token} onContentChange={onContentChange} />
    <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 shadow-[0_8px_30px_rgba(11,61,145,.035)] sm:p-6"><p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">PAGE SETTINGS</p><div className="mt-3 grid gap-4 sm:grid-cols-2"><label className="text-[11px] font-semibold text-pg-ink">Menu name<input value={item.label || ""} onChange={event => onMetaChange({ label: event.target.value })} className={field} /></label><label className="text-[11px] font-semibold text-pg-ink">URL slug<input value={item.slug || ""} onChange={event => onMetaChange({ slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} className={field} /></label></div>
      {!isSubmenu && <label className="mt-4 block text-[11px] font-semibold text-pg-ink">Menu behavior<select value={item.type || "dropdown"} onChange={event => onMetaChange({ type: event.target.value })} className={field}><option value="dropdown">Dropdown menu + page overview</option><option value="link">Direct page link</option></select></label>}</section>
    <div className="inline-flex flex-wrap rounded-xl bg-pg-bg p-1">
      
      {editing && <button type="button" className={tab("comparison")} onClick={()=>setMode("comparison")}>Before & After</button>}
      {(isApp || editing || isAI || isGraphic) && Object.entries(tabs).map(([key,label]) => <button type="button" key={key} className={tab(key)} onClick={()=>setMode(key)}>{label}</button>)}
      {isAboutPage && <button onClick={() => setMode("founder")} className={tab("founder")}>Founders</button>}
      {isAboutPage && <button onClick={() => setMode("team")} className={tab("team")}>Team members</button>}
      {isAboutPage && <button onClick={() => setMode("story")} className={tab("story")}>Our story</button>}
      {isAboutPage && <button onClick={() => setMode("whatwedo")} className={tab("whatwedo")}>What we do</button>}
      {isAboutPage && <button onClick={() => setMode("reviews")} className={tab("reviews")}>Reviews</button>}
      {isContactPage && <button onClick={() => setMode("topics")} className={tab("topics")}>What is it about? options</button>}
      {isGalleryPage && <button onClick={() => setMode("gallery")} className={tab("gallery")}>Add gallery image</button>}
      {isBlogPage && <button onClick={() => setMode("blogs")} className={tab("blogs")}>Write blog</button>}
      {isTemplatePage && <button onClick={() => setMode("templates")} className={tab("templates")}>Sidebar menu &amp; templates</button>}
      {isVideosPage && <button onClick={() => setMode("videos")} className={tab("videos")}>Sidebar menu &amp; videos</button>}
      {isFreelancerPage && <button onClick={() => setMode("freelancers")} className={tab("freelancers")}>Sections &amp; freelancers</button>}
      {isWebDevPage && <button onClick={() => setMode("featured")} className={tab("featured")}>Featured projects (scroll)</button>}
      {isWebDevPage && <button onClick={() => setMode("webprojects")} className={tab("webprojects")}>Website projects (Static / Dynamic / E-commerce)</button>}
      {isProjectsPage && <button onClick={() => setMode("projectitems")} className={tab("projectitems")}>Menus &amp; projects</button>}
      {isTemplatePage && <button onClick={() => setMode("plans")} className={tab("plans")}>Plans &amp; download pop-up</button>}
      {courseCategory && <button onClick={() => setMode("courses")} className={tab("courses")}>{courseCategory === "it" ? "IT courses" : "Non-IT courses"}</button>}
      {item.slug === "courses" && <button onClick={() => setMode("classes")} className={tab("classes")}>Classes</button>}
      <button onClick={() => setMode("studio")} className={tab("studio")}>Design Studio (visual)</button>
      {isInternshipMenu && Object.entries(internTabs).map(([id,label])=><button type="button" key={id} data-intern-menu-tab={id} className={tab(id)} aria-pressed={mode===id} onClick={()=>setMode(id)}>{label}</button>)}
      {item.pageContent?.paradeInitialized && Object.entries(deskTabs).map(([key,label])=><button type="button" key={key} className={tab("desk-"+key)} onClick={()=>setMode("desk-"+key)}>{label}</button>)}{item.pageContent?.paradeInitialized && missingParade(item.pageContent).length>0 && <button type="button" className={tab("restoreParade")} onClick={()=>onContentChange(restoreParade(item.pageContent))}>Restore missing service sections</button>}{isForge && mode==="studio" && missingForge(item.pageContent).length>0 && <button type="button" className={tab("restoreForge")} onClick={()=>onContentChange(restoreForge(item.pageContent))}>Restore missing ERP sections</button>}{isForge && Object.entries(forgeTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isApex && mode==="studio" && missingApex(item.pageContent).length>0 && <button type="button" className={tab("restoreApex")} onClick={()=>onContentChange(restoreApex(item.pageContent))}>Restore missing game sections</button>}{isApex && Object.entries(apexTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isAltitude && mode==="studio" && missingAltitude(item.pageContent).length>0 && <button type="button" className={tab("restoreAltitude")} onClick={()=>onContentChange(restoreAltitude(item.pageContent))}>Restore missing cloud sections</button>}{isAltitude && Object.entries(altitudeTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isRelay && mode==="studio" && missingRelay(item.pageContent).length>0 && <button type="button" className={tab("restoreRelay")} onClick={()=>onContentChange(restoreRelay(item.pageContent))}>Restore missing messaging sections</button>}{isRelay && Object.entries(relayTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isShield && mode==="studio" && missingShield(item.pageContent).length>0 && <button type="button" className={tab("restoreShield")} onClick={()=>onContentChange(restoreShield(item.pageContent))}>Restore missing security sections</button>}{isShield && Object.entries(shieldTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isCrm && mode==="studio" && missingCrm(item.pageContent).length>0 && <button type="button" className={tab("restoreCrm")} onClick={()=>onContentChange(restoreCrm(item.pageContent))}>Restore missing CRM sections</button>}{isCrm && Object.entries(crmTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}{isSoftware && mode==="studio" && missingSoftware(item.pageContent).length>0 && <button type="button" className={tab("restoreSoftware")} onClick={()=>onContentChange(restoreSoftware(item.pageContent))}>Restore missing sections ({missingSoftware(item.pageContent).length})</button>}{isSoftware && Object.entries(programmingTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>)}
      {isAnalytics ? Object.entries(analyticsTabs).map(([id,label])=><button type="button" key={id} className={tab(id)} onClick={()=>setMode(id)}>{label}</button>) : isSoftware ? null : isCrm ? null : isShield ? null : isRelay ? null : isAltitude ? null : isApex ? null : isForge ? null : isDigitalMarketingPage
        ? <><button onClick={() => setMode("projects")} className={tab("projects")}>Projects manager</button><button onClick={() => setMode("services")} className={tab("services")}>Services manager</button></>
        : item.slug === "courses" || courseCategory || isGalleryPage || isBlogPage || isTemplatePage || isVideosPage || isFreelancerPage || isProjectsPage || isAboutPage || isContactPage ? null
        : <button onClick={() => setMode("forms")} className={tab("forms")}>Form builder (classic)</button>}
      <button onClick={() => setMode("import")} className={tab("import")}>Import (image + design.md)</button>
    </div>
    {isInternshipMenu && internTabs[mode] ? <InternManagement key={mode} token={token} tab={mode.slice(7)} /> : item.pageContent?.paradeInitialized && mode.startsWith("desk-") ? <ServiceDesk key={item.id+mode} item={item} part={mode.slice(5)} onChange={onContentChange}/> : isApp && appTabs[mode] ? <MobileManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : editing && mode==="comparison" ? <ComparisonEditor key={item.id} pair={item.pageContent?.cutPair} token={token} onChange={onContentChange}/> : editing && cutTabs[mode] ? <CutManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : (isAI || isGraphic) && tabs[mode] ? <AutomationManager key={mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange} />
      : mode === "webprojects" && isWebDevPage ? <WebProjectsManager projects={item.pageContent?.webProjects || []} token={token} onChange={onContentChange} />
      : mode === "featured" && isWebDevPage ? <FeaturedProjectsManager settings={item.pageContent?.featuredSettings || {}} projects={item.pageContent?.featuredProjects || []} token={token} onChange={onContentChange} />
      : mode === "topics" && isContactPage ? <ContactTopicsManager items={item.pageContent?.contactTopics || []} onChange={contactTopics => onContentChange({ contactTopics })} />
      : mode === "whatwedo" && isAboutPage ? <ServicesManager items={item.pageContent?.whatWeDo || []} token={token} onChange={whatWeDo => onContentChange({ whatWeDo })} />
      : mode === "reviews" && isAboutPage ? <ReviewsManager items={item.pageContent?.reviews || []} token={token} onChange={reviews => onContentChange({ reviews })} />
      : mode === "story" && isAboutPage ? <StoryManager items={item.pageContent?.story || []} token={token} onChange={story => onContentChange({ story })} />
      : mode === "founder" && isAboutPage ? <FounderManager founders={item.pageContent?.founders || []} legacy={item.pageContent?.founder} settings={item.pageContent?.founderSettings || {}} token={token} onChange={onContentChange} />
      : mode === "team" && isAboutPage ? <TeamManager items={item.pageContent?.team || []} token={token} onChange={team => onContentChange({ team })} />
      : mode === "gallery" && isGalleryPage ? <GalleryManager items={item.pageContent?.gallery || []} token={token} onChange={gallery => onContentChange({ gallery })} />
      : mode === "templates" && isTemplatePage ? <TemplateManager settings={item.pageContent?.templateSettings || {}} menus={item.pageContent?.templateMenus || []} templates={item.pageContent?.templates || []} token={token} onChange={onContentChange} />
      : mode === "videos" && isVideosPage ? <VideoManager settings={item.pageContent?.videoSettings || {}} menus={item.pageContent?.videoMenus || []} videos={item.pageContent?.videos || []} token={token} onChange={onContentChange} />
      : mode === "freelancers" && isFreelancerPage ? <FreelancerManager settings={item.pageContent?.freelancerSettings || {}} menus={item.pageContent?.freelancerMenus || []} freelancers={item.pageContent?.freelancers || []} token={token} onChange={onContentChange} />
      : mode === "projectitems" && isProjectsPage ? <ProjectsManager settings={item.pageContent?.projectSettings || {}} menus={item.pageContent?.projectMenus || []} projects={item.pageContent?.projectItems || []} token={token} onChange={onContentChange} />
      : mode === "plans" && isTemplatePage ? <TemplatePlansManager plans={item.pageContent?.templatePlans || []} settings={item.pageContent?.templateSettings || {}} onChange={onContentChange} />
      : mode === "blogs" && isBlogPage ? <BlogManager items={item.pageContent?.blogs || []} token={token} onChange={blogs => onContentChange({ blogs })} />
      : mode === "courses" && courseCategory ? <CourseManager category={courseCategory} token={token} />
      : mode === "classes" && item.slug === "courses" ? <ClassAdmin token={token} />
      : isAnalytics && analyticsTabs[mode] ? <AnalyticsManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isSoftware && programmingTabs[mode] ? <SoftwareManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isCrm && crmTabs[mode] ? <CrmManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isShield && shieldTabs[mode] ? <ShieldManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isRelay && relayTabs[mode] ? <RelayManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isAltitude && altitudeTabs[mode] ? <AltitudeManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isApex && apexTabs[mode] ? <ApexManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : isForge && forgeTabs[mode] ? <ForgeManager key={item.id+mode} field={mode} content={item.pageContent} token={token} onChange={onContentChange}/> : mode === "studio" ? <DesignStudio pageKind={pageKind} item={item.pageContent?.paradeInitialized ? {...item,pageContent:{...item.pageContent,paradeItems:item.items||[]}} : item} pageRef={pageRef} token={token} saving={saving} pageUrl={pageUrl} onContentChange={onContentChange} onSave={onSave} />
      : mode === "services" && isDigitalMarketingPage ? <DigitalMarketingServicesEditor services={item.pageContent?.services || []} managed={Boolean(item.pageContent?.servicesManaged)} token={token} saving={saving} onSave={onSave} onChange={services => onContentChange({ services, servicesManaged: true })} />
      : mode === "import" ? <ImportPanel item={item} token={token} onContentChange={onContentChange} onImported={() => setMode("studio")} />
      : isDigitalMarketingPage ? <DigitalMarketingProjectsEditor
        popups={item.pageContent?.design?.popups || []}
        projects={item.pageContent?.projects || []}
        categories={item.pageContent?.industries || []}
        categoriesManaged={Boolean(item.pageContent?.industriesManaged)}
        packages={item.pageContent?.packages || []}
        packagesManaged={Boolean(item.pageContent?.packagesManaged)}
        partners={item.pageContent?.partners || []}
        partnersManaged={Boolean(item.pageContent?.partnersManaged)}
        googleReviews={item.pageContent?.googleReviews || []}
        token={token}
        onChange={projects => onContentChange({ projects })}
        onCategoriesChange={(industries, projects) => onContentChange({ industries, industriesManaged: true, ...(projects ? { projects } : {}) })}
        onPackagesChange={packages => onContentChange({ packages, packagesManaged: true })}
        onPartnersChange={partners => onContentChange({ partners, partnersManaged: true })}
        onGoogleReviewsChange={googleReviews => onContentChange({ googleReviews })}
      />
      : <PageSectionsEditor sections={sections} token={token} onChange={next => onContentChange({ sections: next })} />}
  </div>;
}