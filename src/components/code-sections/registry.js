// ─────────────────────────────────────────────────────────────────────────────────────────────
// CODE SECTIONS — sections you write in normal React + Tailwind (JSX).
// 1. Create a component in this folder (see HeroSplit.jsx).
// 2. Import it below and add ONE entry. That's all: it now appears in
//    Admin → Design Studio → Add tab → "CODE SECTIONS", and can be placed, moved, hidden,
//    duplicated and re-ordered like any other section.
//
// `fields` = the settings that appear in the Design Studio right panel for this section.
// Each field value reaches your component as a prop with the same `key` (use camelCase keys).
// Field types: text | textarea | number | color | checkbox | select (+ options) | media (image/video)
// ─────────────────────────────────────────────────────────────────────────────────────────────
import Analytics from "../public/analytics/Analytics";
import {parts as analyticsParts} from "../public/analytics/catalog";
import Programming from "../public/programming/Programming";
import {parts as programmingParts} from "../public/programming/catalog";
import CRM from "../public/crm/CRM";
import {parts as crmParts} from "../public/crm/catalog";
import Shield from "../public/shield/Shield";
import {parts as shieldParts} from "../public/shield/catalog";
import Relay from "../public/relay/Relay";
import {parts as relayParts} from "../public/relay/catalog";
import Altitude from "../public/altitude/Altitude";
import {parts as altitudeParts} from "../public/altitude/catalog";
import Apex from "../public/apex/Apex";
import {parts as apexParts} from "../public/apex/catalog";
import Forge from "../public/forge/Forge";
import {parts as forgeParts} from "../public/forge/catalog";
import Parade from "../public/parade/Parade";
import {parts as paradeParts} from "../public/parade/catalog";
import HeroSplit from "./HeroSplit";
import { ABOUT_SECTIONS } from "./aboutRegistry";
import { CONTACT_SECTIONS } from "./contactRegistry";
import { SERVICE_PAGE_SECTIONS } from "./service-pages/serviceRegistry";
import DigitalMarketingPage from "../public/DigitalMarketingPage";
import Testimonials from "./Testimonials";
import MarketingAuditPopup from "./MarketingAuditPopup";
import {
  PPCTicker, PPCHero, PPCMetrics, PPCBudgetLeakage, PPCPillars,
  PPCPlatformMatrix, PPCFramework, PPCCaseStudies, PPCROASCalculator,
  PPCFAQ, PPCFinalCTA,
} from "./PPCSections";
import {
  SEOHero, SEOImpact, SEOChallenges, SEOServices, SEOProcess, SEOAnalytics,
  SEOAdvantages, SEOCaseStudies, SEOFAQ, SEOFinalCTA,
} from "./SEOSections";
import {
  SMMHero, SMMImpact, SMMChallenges, SMMServices, SMMPlatforms,
  SMMProcess, SMMCaseStudies, SMMFAQ, SMMFinalCTA,
} from "./SMMSections";

export const CODE_SECTIONS = {
  "parade-part": {
    label:"All Services — Page section",
    description:"Select a page section and edit its heading. Services follow enabled submenu pages.",
    file:"src/components/public/parade/Parade.jsx", component:Parade,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"intro",options:paradeParts.map(([key,label])=>[key,label])},
     {key:"overviewText",label:"Hero or contact description",type:"text",default:""},
     {key:"actionText",label:"Hero or contact button text",type:"text",default:""},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "forge-part": {
    label:"ERP Solutions — Page section",
    description:"Select a page section and edit its heading. Manage cards from the three ERP tabs.",
    file:"src/components/public/forge/Forge.jsx", component:Forge,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"story",options:forgeParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "apex-part": {
    label:"Game Development — Page section",
    description:"Select a page section and edit its heading. Manage cards from the three game tabs.",
    file:"src/components/public/apex/Apex.jsx", component:Apex,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"story",options:apexParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "altitude-part": {
    label:"Cloud, Domain & Hosting — Page section",
    description:"Select a page section and edit its heading. Manage cards from the three cloud tabs.",
    file:"src/components/public/altitude/Altitude.jsx", component:Altitude,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"story",options:altitudeParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "relay-part": {
    label:"IVR, WhatsApp & Voice — Page section",
    description:"Select a page section and edit its heading. Manage cards from the three messaging tabs.",
    file:"src/components/public/relay/Relay.jsx", component:Relay,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"story",options:relayParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "shield-part": {
    label:"Cybersecurity & Networking — Page section",
    description:"Select a page section and edit its heading. Manage cards from the four security tabs.",
    file:"src/components/public/shield/Shield.jsx", component:Shield,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"services",options:shieldParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "crm-part": {
    label:"CRM — Page section",
    description:"Select a page section and edit its heading. Manage cards from the five crm tabs.",
    file:"src/components/public/crm/CRM.jsx", component:CRM,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"services",options:crmParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "programming-part": {
    label:"Software Programming — Page section",
    description:"Select a page section and edit its heading. Manage cards from the five software tabs.",
    file:"src/components/public/programming/Programming.jsx", component:Programming,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"services",options:programmingParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  "analytics-part": {
    label:"Data Science & Analytics — Page section",
    description:"Select a page section and edit its heading. Manage cards from the four analytics tabs.",
    file:"src/components/public/analytics/Analytics.jsx", component:Analytics,
    section:{paddingX:0,paddingY:0,maxWidth:2400},
    fields:[
     {key:"part",label:"Page section",type:"select",default:"services",options:analyticsParts.map(([key,label])=>[key,label])},
     {key:"title",label:"Heading override (optional)",type:"text",default:""},
     {key:"contactUrl",label:"CTA contact link (optional)",type:"text",default:""}
    ]
  },
  ...ABOUT_SECTIONS,
  ...CONTACT_SECTIONS,
  ...SERVICE_PAGE_SECTIONS,
  "digital-marketing-part": {
    label: "Digital Marketing — Page section",
    description: "One independently movable section from the Digital Marketing landing page. Project cards use saved entries from Projects Manager.",
    file: "src/components/public/DigitalMarketingPage.jsx",
    component: DigitalMarketingPage,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "part", label: "Page section", type: "select", default: "hero", options: [
        ["hero", "Hero"], ["services", "Services grid (4 + 4, image/video)"],
        ["process", "Five-step process"], ["metrics", "Impact metrics"], ["industries", "Industries & approach"],
        ["projects", "Featured projects"], ["packages", "Pricing packages"], ["platforms", "Partner & platform strip"], ["benefits", "Why work with us"],
        ["reviews", "Google reviews — digital marketing"], ["faq", "Animated FAQ"], ["cta", "Final CTA"],
      ] },
    ],
  },
  "hero-split": {
    label: "Hero split (example)",
    description: "Headline, text, button and picture — written in Tailwind",
    file: "src/components/code-sections/HeroSplit.jsx",
    component: HeroSplit,
    section: {}, // optional Design Studio section settings, e.g. { bg: "navy", minHeight: 400 }
    fields: [
      { key: "eyebrow", label: "Small label", type: "text", default: "DIGITAL MARKETING" },
      { key: "title", label: "Heading", type: "textarea", default: "Grow your business with data-driven marketing" },
      { key: "text", label: "Paragraph", type: "textarea", default: "We plan, launch and optimise campaigns that bring real customers." },
      { key: "buttonLabel", label: "Button text", type: "text", default: "Get a free audit" },
      { key: "buttonHref", label: "Button link", type: "text", default: "/" },
      { key: "image", label: "Picture", type: "media" },
      { key: "accent", label: "Accent colour", type: "color", default: "#3ba7f2" },
      { key: "dark", label: "Dark background", type: "checkbox", default: false },
      { key: "imageSide", label: "Picture side", type: "select", options: [["right", "Right"], ["left", "Left"]], default: "right" },
    ],
  },
  testimonials: {
    label: "Testimonials",
    description: "Heading + 3 customer review cards with stars",
    file: "src/components/code-sections/Testimonials.jsx",
    component: Testimonials,
    section: {},
    fields: [
      { key: "eyebrow", label: "Small label", type: "text", default: "CLIENT STORIES" },
      { key: "title", label: "Heading", type: "textarea", default: "What our clients say about us" },
      { key: "subtitle", label: "Intro text", type: "textarea", default: "Real results from real businesses we have worked with." },
      { key: "accent", label: "Accent colour", type: "color", default: "#3ba7f2" },
      { key: "dark", label: "Dark background", type: "checkbox", default: false },
      { key: "name1", label: "Person 1 — name", type: "text", default: "Rahul Sharma" },
      { key: "role1", label: "Person 1 — role / company", type: "text", default: "Founder, Sharma Interiors" },
      { key: "text1", label: "Person 1 — testimonial (empty = hide card)", type: "textarea", default: "Our enquiries doubled in three months. The team explains every number in simple words and always delivers on time." },
      { key: "rating1", label: "Person 1 — stars", type: "number", min: 1, max: 5, default: 5 },
      { key: "photo1", label: "Person 1 — photo (optional)", type: "media" },
      { key: "name2", label: "Person 2 — name", type: "text", default: "Priya Mehta" },
      { key: "role2", label: "Person 2 — role / company", type: "text", default: "Marketing Head, GreenLeaf" },
      { key: "text2", label: "Person 2 — testimonial (empty = hide card)", type: "textarea", default: "Their SEO and Meta Ads work brought us customers we could actually track. Honest, fast and very professional." },
      { key: "rating2", label: "Person 2 — stars", type: "number", min: 1, max: 5, default: 5 },
      { key: "photo2", label: "Person 2 — photo (optional)", type: "media" },
      { key: "name3", label: "Person 3 — name", type: "text", default: "Amit Verma" },
      { key: "role3", label: "Person 3 — role / company", type: "text", default: "Owner, Verma Traders" },
      { key: "text3", label: "Person 3 — testimonial (empty = hide card)", type: "textarea", default: "From website to social media, everything is handled in one place. Our brand finally looks the way we imagined." },
      { key: "rating3", label: "Person 3 — stars", type: "number", min: 1, max: 5, default: 4 },
      { key: "photo3", label: "Person 3 — photo (optional)", type: "media" },
    ],
  },
  "seo-hero": {
    label: "SEO — Hero",
    description: "Enterprise SEO hero with live telemetry preview and calls to action",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOHero,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow label", type: "text", default: "SEARCH ENGINE OPTIMIZATION" },
      { key: "title", label: "Main heading", type: "textarea", default: "Turn Search Visibility Into" },
      { key: "highlight", label: "Gradient heading", type: "text", default: "Business Growth." },
      { key: "description", label: "Description", type: "textarea", default: "We help enterprises, mid-market leaders, and high-growth brands scale organic search rankings, attract purchase-ready commercial visitors, and turn algorithmic visibility into repeatable, compounding revenue." },
      { key: "primaryLabel", label: "Primary button", type: "text", default: "Get Your Free SEO Audit" },
      { key: "primaryHref", label: "Primary button link", type: "text", default: "#audit-request" },
      { key: "secondaryLabel", label: "Secondary button", type: "text", default: "Explore Our SEO Strategy" },
      { key: "secondaryHref", label: "Secondary button link", type: "text", default: "#services-pillars" },
    ],
  },
  "seo-impact": {
    label: "SEO — Impact statistics",
    description: "Four organic growth and pipeline KPI cards",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOImpact,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [],
  },
  "seo-challenges": {
    label: "SEO — Challenges",
    description: "Six common search visibility and conversion problems",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOChallenges,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "DIAGNOSTIC ASSESSMENT" },
      { key: "title", label: "Heading", type: "textarea", default: "Your Website Deserves More Than Just Traffic." },
      { key: "description", label: "Description", type: "textarea", default: "Most corporate websites quietly bleed high-value revenue due to invisible technical bottlenecks, incorrect searcher intent targeting, and weak content architecture." },
    ],
  },
  "seo-services": {
    label: "SEO — Services",
    description: "Six enterprise SEO service capability cards",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOServices,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "END-TO-END SEARCH EXCELLENCE" },
      { key: "title", label: "Heading", type: "textarea", default: "Comprehensive Enterprise SEO Capabilities" },
      { key: "description", label: "Description", type: "textarea", default: "Engineered far beyond superficial keywords. We combine code-level technical integrity, semantic knowledge graphs, and premium digital PR to build permanent market moats." },
    ],
  },
  "seo-process": {
    label: "SEO — Process",
    description: "Five-stage enterprise SEO execution roadmap",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOProcess,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "STRUCTURED EXECUTION" },
      { key: "title", label: "Heading", type: "textarea", default: "A Smarter Strategy. Sustainable Search Growth." },
      { key: "description", label: "Description", type: "textarea", default: "Our 5-stage roadmap transitions your website from baseline indexing to category leadership through disciplined sprints." },
    ],
  },
  "seo-analytics": {
    label: "SEO — Analytics dashboard",
    description: "Interactive-looking search analytics and telemetry dashboard visual",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOAnalytics,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "ILLUSTRATIVE ANALYTICS INTERFACE" },
      { key: "title", label: "Heading", type: "textarea", default: "Real-Time Intelligence & Telemetry" },
      { key: "description", label: "Description", type: "textarea", default: "Every client gains unmetered transparency into ranking positions, crawling activity, search impression curves, and pipeline revenue attribution." },
    ],
  },
  "seo-advantages": {
    label: "SEO — Why Pixelgenix",
    description: "Engineering-led SEO differentiators and experience highlights",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOAdvantages,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "THE PIXELGENIX ADVANTAGE" },
      { key: "title", label: "Heading", type: "textarea", default: "Engineering-First Organic Growth." },
      { key: "paragraphOne", label: "First paragraph", type: "textarea", default: "Traditional SEO agencies rely on cookie-cutter blog posts and toxic link schemes. At PIXELGenix, we treat search as an engineering discipline." },
      { key: "paragraphTwo", label: "Second paragraph", type: "textarea", default: "Our multidisciplinary team integrates web architects, data scientists, and senior digital PR strategists to engineer deep structural moats that compound quarter after quarter." },
    ],
  },
  "seo-case-studies": {
    label: "SEO — Case studies",
    description: "Two detailed case study cards with outcome metrics",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOCaseStudies,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "PROVEN TRACK RECORD" },
      { key: "title", label: "Heading", type: "textarea", default: "Engineered for Real Organic Impact" },
      { key: "description", label: "Description", type: "textarea", default: "Explore how our technical rigor and semantic authority strategies helped industry challengers outrank global incumbents." },
    ],
  },
  "seo-faq": {
    label: "SEO — FAQs",
    description: "Six expandable enterprise SEO frequently asked questions",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOFAQ,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "CLARITY & CONFIDENCE" },
      { key: "title", label: "Heading", type: "textarea", default: "Everything You Need to Know About Enterprise SEO" },
      { key: "description", label: "Description", type: "textarea", default: "Straight answers to the most common questions leaders ask before partnering with PIXELGenix." },
    ],
  },
  "seo-final-cta": {
    label: "SEO — Final CTA",
    description: "Dark conversion banner with audit and contact actions",
    file: "src/components/code-sections/SEOSections.jsx",
    component: SEOFinalCTA,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "ZERO-OBLIGATION OPPORTUNITY" },
      { key: "title", label: "Heading", type: "textarea", default: "Ready to Get Found by the Right People?" },
      { key: "description", label: "Description", type: "textarea", default: "Let's build an SEO strategy that helps your business become more visible, attract the right audience, and grow organically without relying solely on paid ads." },
      { key: "primaryLabel", label: "Primary button", type: "text", default: "Get Your Free SEO Audit" },
      { key: "primaryHref", label: "Primary button link", type: "text", default: "#audit-request" },
      { key: "secondaryLabel", label: "Secondary button", type: "text", default: "Talk to Our Experts" },
      { key: "secondaryHref", label: "Secondary button link", type: "text", default: "mailto:contact@pixelgenix.com" },
      { key: "note", label: "Assurance note", type: "textarea", default: "100% Confidential • No obligation • Custom 25-page technical audit delivered within 48h" },
    ],
  },


  "smm-hero": {
    label: "SMM — Hero",
    description: "Animated social growth hero with campaign telemetry and CTAs",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMHero,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "Social Media Marketing" },
      { key: "title", label: "Main heading", type: "textarea", default: "Turn Social Attention Into" },
      { key: "highlight", label: "Gradient heading", type: "text", default: "Brand Authority & Revenue" },
      { key: "description", label: "Description", type: "textarea", default: "We engineer full-funnel social media ecosystems—combining thumb-stopping short-form video, executive thought leadership, and data-backed community growth that converts followers into pipeline." },
      { key: "primaryLabel", label: "Primary button", type: "text", default: "Get Your Free Social Audit" },
      { key: "primaryHref", label: "Primary button link", type: "text", default: "#audit-cta" },
      { key: "secondaryLabel", label: "Secondary button", type: "text", default: "Explore SMM Strategy" },
      { key: "secondaryHref", label: "Secondary button link", type: "text", default: "#smm-services" },
    ],
  },
  "smm-impact": {
    label: "SMM — Impact metrics",
    description: "Four animated social growth KPI cards",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMImpact,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [],
  },
  "smm-challenges": {
    label: "SMM — Challenges",
    description: "Six social media and conversion challenges with scroll reveal",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMChallenges,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "THE SOCIAL GAP" },
      { key: "title", label: "Heading", type: "textarea", default: "Your Brand Deserves More Than Just Likes." },
      { key: "description", label: "Description", type: "textarea", default: "Most businesses treat social media as a digital bulletin board. Without a conversion architecture, impressions never turn into revenue." },
    ],
  },
  "smm-services": {
    label: "SMM — Core services",
    description: "Six animated social media marketing service pillars",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMServices,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "FULL-FUNNEL CAPABILITIES" },
      { key: "title", label: "Heading", type: "textarea", default: "6 Core Pillars of Social Growth" },
      { key: "description", label: "Description", type: "textarea", default: "Every pillar is engineered to compound organic authority while feeding measurable demand into your sales pipeline." },
    ],
  },
  "smm-platforms": {
    label: "SMM — Platforms",
    description: "Instagram, LinkedIn, YouTube, X and Meta platform strip",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMPlatforms,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "CHANNEL SPECIALIZATION" },
      { key: "title", label: "Heading", type: "textarea", default: "Platform-Native Execution Across Every Feed" },
    ],
  },
  "smm-process": {
    label: "SMM — Growth process",
    description: "Five-stage social media growth execution roadmap",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMProcess,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "EXECUTION FRAMEWORK" },
      { key: "title", label: "Heading", type: "textarea", default: "Our 5-Stage SMM Growth Process" },
    ],
  },
  "smm-case-studies": {
    label: "SMM — Case studies",
    description: "Two social media campaign case study cards with visuals",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMCaseStudies,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "PROVEN OUTCOMES" },
      { key: "title", label: "Heading", type: "textarea", default: "Case Studies Spotlight" },
      { key: "description", label: "Description", type: "textarea", default: "Real-world growth engineered for D2C disruptors and enterprise B2B SaaS leaders." },
    ],
  },
  "smm-faq": {
    label: "SMM — FAQs",
    description: "Five interactive social media marketing FAQs",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMFAQ,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "CLARITY FIRST" },
      { key: "title", label: "Heading", type: "textarea", default: "Frequently Asked Questions" },
    ],
  },
  "smm-final-cta": {
    label: "SMM — Final CTA",
    description: "Animated final social audit conversion banner",
    file: "src/components/code-sections/SMMSections.jsx",
    component: SMMFinalCTA,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "FREE 30-MINUTE GROWTH AUDIT" },
      { key: "title", label: "Heading", type: "textarea", default: "Ready to Build a Social Presence That Converts?" },
      { key: "description", label: "Description", type: "textarea", default: "Get a custom breakdown of your current social channels, competitor content gaps, and a 90-day roadmap to turn attention into pipeline." },
      { key: "primaryLabel", label: "Primary button", type: "text", default: "Get Your Free Social Audit" },
      { key: "primaryHref", label: "Primary button link", type: "text", default: "#contact" },
      { key: "secondaryLabel", label: "Secondary button", type: "text", default: "Talk to Our Strategists" },
      { key: "secondaryHref", label: "Secondary button link", type: "text", default: "#contact" },
    ],
  },
  "marketing-audit-popup": {
    label: "Shared — Audit request popup",
    description: "Reusable lead request form used by SEO, SMM and PPC audit popups",
    file: "src/components/code-sections/MarketingAuditPopup.jsx",
    component: MarketingAuditPopup,
    section: { paddingY: 0, paddingX: 0, maxWidth: 900 },
    fields: [
      { key: "service", label: "Service", type: "text", default: "Digital Marketing" },
      { key: "title", label: "Popup heading", type: "textarea", default: "Let's plan your next growth stage." },
      { key: "description", label: "Popup description", type: "textarea", default: "Share a few details and our team can prepare a focused audit for your business." },
      { key: "submitLabel", label: "Submit button", type: "text", default: "Prepare my audit request" },
    ],
  },
  "ppc-ticker": {
    label: "PPC — Campaign ticker",
    description: "Live-style campaign announcement and audit shortcut",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCTicker,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "statement", label: "Ticker message", type: "text", default: "Campaign performance monitoring active across enterprise ad portfolios." },
      { key: "blendedRoas", label: "Blended ROAS", type: "text", default: "4.72x" },
      { key: "cpaReduction", label: "CPA reduction", type: "text", default: "-38.4%" },
    ],
  },
  "ppc-hero": {
    label: "PPC — Hero & telemetry",
    description: "Animated paid acquisition hero with campaign metrics and chart",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCHero,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "PERFORMANCE MARKETING & PAID ADS" },
      { key: "title", label: "Main heading", type: "textarea", default: "Turn Every Rupee into" },
      { key: "highlight", label: "Gradient heading", type: "text", default: "Scalable, High-Intent Revenue." },
      { key: "description", label: "Description", type: "textarea", default: "We architect full-funnel paid media engines across Google Search, Meta, LinkedIn, and programmatic networks — combining ruthless ROAS attribution, algorithmic bidding, and hyper-converting ad creatives engineered to scale." },
      { key: "primaryLabel", label: "Primary button", type: "text", default: "Get Your Free PPC & Ad Audit" },
      { key: "secondaryLabel", label: "Calculator link", type: "text", default: "Calculate Projected ROAS" },
    ],
  },
  "ppc-metrics": {
    label: "PPC — Performance metrics",
    description: "Four animated paid media benchmark cards",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCMetrics,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [],
  },
  "ppc-budget-leakage": {
    label: "PPC — Budget leakage diagnostics",
    description: "Six common paid campaign budget leakage problems and remedies",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCBudgetLeakage,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "BUDGET LEAKAGE ANALYSIS" },
      { key: "title", label: "Heading", type: "textarea", default: "Where Most Paid Campaigns Burn Cash Without Results." },
      { key: "description", label: "Description", type: "textarea", default: "Paid media needs more than a daily budget. Without intent controls, relevant creative and accurate measurement, spend can drift away from valuable outcomes." },
    ],
  },
  "ppc-pillars": {
    label: "PPC — Six core pillars",
    description: "Six paid acquisition and measurement service pillars",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCPillars,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "ARCHITECTED FOR ROAS" },
      { key: "title", label: "Heading", type: "textarea", default: "The 6 Core Pillars of PPC Dominance." },
      { key: "description", label: "Description", type: "textarea", default: "We don't just manage ad campaigns — we build paid acquisition systems around measurable commercial intent." },
    ],
  },
  "ppc-platform-matrix": {
    label: "PPC — Platform matrix",
    description: "Google, Meta, LinkedIn, YouTube, Amazon and programmatic channels",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCPlatformMatrix,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "OMNICHANNEL PORTFOLIO" },
      { key: "title", label: "Heading", type: "textarea", default: "Multi-Platform Execution Matrix." },
      { key: "description", label: "Description", type: "textarea", default: "Every ad platform has a distinct sweet spot. Channel selection and budget distribution should follow audience intent, economics and the measurement setup." },
    ],
  },
  "ppc-framework": {
    label: "PPC — Five-stage framework",
    description: "Animated five-stage performance ads operating roadmap",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCFramework,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "THE BLUEPRINT FOR SCALE" },
      { key: "title", label: "Heading", type: "textarea", default: "Our 5-Stage Performance Ad Framework." },
      { key: "description", label: "Description", type: "textarea", default: "Move campaigns from audit to structured scaling through an iterative operating rhythm. The schedule below is a planning framework, not a guaranteed results timeline." },
    ],
  },
  "ppc-case-studies": {
    label: "PPC — Case studies",
    description: "Two paid media case study cards with performance breakdowns",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCCaseStudies,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "PROVEN TRACK RECORD" },
      { key: "title", label: "Heading", type: "textarea", default: "Verified Performance Case Studies." },
      { key: "description", label: "Description", type: "textarea", default: "Explore the kind of outcomes a structured paid acquisition programme aims to measure — from spend efficiency to qualified pipeline." },
    ],
  },
  "ppc-roas-calculator": {
    label: "PPC — Interactive ROAS calculator",
    description: "Live monthly ad spend and target ROAS projection calculator",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCROASCalculator,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "PROJECTION TOOL" },
      { key: "title", label: "Heading", type: "textarea", default: "Estimate Your Projected Ad Revenue." },
      { key: "description", label: "Description", type: "textarea", default: "Adjust your monthly spend and target return to explore a simple gross revenue projection. This is a planning estimate, not a forecast or guarantee." },
    ],
  },
  "ppc-faq": {
    label: "PPC — FAQs",
    description: "Interactive paid advertising FAQ accordion",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCFAQ,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "TRANSPARENCY FIRST" },
      { key: "title", label: "Heading", type: "textarea", default: "Frequently Asked Questions." },
      { key: "description", label: "Description", type: "textarea", default: "Answers about paid acquisition methodology, budget planning, measurement and onboarding." },
    ],
  },
  "ppc-final-cta": {
    label: "PPC — Final CTA",
    description: "Animated paid media audit conversion banner that opens the PPC lead popup",
    file: "src/components/code-sections/PPCSections.jsx",
    component: PPCFinalCTA,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text", default: "CONFIDENTIAL 48-HOUR AD ACCOUNT AUDIT" },
      { key: "title", label: "Heading", type: "textarea", default: "Ready to Scale Your Revenue with High-ROI Paid Ads?" },
      { key: "description", label: "Description", type: "textarea", default: "Request a review of your Google, Meta or LinkedIn campaigns. We will look for budget leakage, conversion measurement gaps and opportunities for a more focused 90-day plan." },
      { key: "primaryLabel", label: "Button", type: "text", default: "Claim Your Free PPC Audit" },
    ],
  },

};
