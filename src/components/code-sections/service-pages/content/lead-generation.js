import { Filter, Handshake, Magnet, MousePointerClick, Users, Workflow } from "lucide-react";

export default {
  intro: {
    eyebrow: "LEAD GENERATION",
    title: "A Steady Flow of Enquiries from the Right Buyers.",
    description: "We combine targeting, landing pages and follow-up so leads arrive qualified and your team can ==respond quickly==.",
    cardTitle: "What a healthy lead engine has",
    facts: [["Best for", "B2B and service businesses that need __qualified enquiries__"], ["You get", "Offers, landing pages, tracking and follow-up in one setup"], ["Starts with", "A free lead audit"]],
    points: [[Magnet, "Clear offer", "Something worth enquiring about"], [Filter, "Qualification", "Right-fit leads, not just volume"], [Workflow, "Fast follow-up", "Leads routed to your team at once"]],
  },
  services: {
    eyebrow: "KEY SERVICES", title: "How We Generate Leads",
    description: "Channels and systems that work together.",
    items: [
      [Magnet, "Offers", "Lead Magnets & Offers", "Guides, audits, trials or demos that give buyers a reason to share their details."],
      [MousePointerClick, "Capture", "Landing Pages & Forms", "Fast, focused pages with ==short forms== designed to convert."],
      [Users, "Outreach", "B2B Outreach & LinkedIn", "Targeted account lists and outreach that start real conversations."],
      [Filter, "Quality", "Lead Scoring & Qualification", "Filter by budget, need and timing so your team talks to the __best fits__."],
      [Workflow, "Automation", "CRM & Follow-up Automation", "Instant alerts, auto-replies and nurture sequences connected to your CRM."],
      [Handshake, "Sales fit", "Sales Handover Process", "Clear rules for who follows up, how fast and with what message."],
    ],
  },
  details: {
    eyebrow: "WHAT'S INCLUDED", title: "What You Get with Lead Generation",
    includes: ["Ideal customer and lead-quality definition", "Offer and landing page built for one goal", "Form, call and WhatsApp tracking", "CRM connection with instant alerts", "Weekly lead quality review with your team"],
    faqTitle: "Common Questions",
    faqs: [["Do you guarantee a number of leads?", "No one can honestly promise that. We set clear targets, track cost per qualified lead and improve it each month."], ["Which channels do you use?", "Search, social, email and outreach, chosen by where your buyers already are."], ["Can you work with our sales team?", "Yes. We agree what counts as a qualified lead and how fast each one is followed up."]],
  },
  process: {
    eyebrow: "HOW WE WORK", title: "Our 4-Step Lead Process",
    steps: [["Define", "Ideal customer, offer and lead criteria."], ["Build", "Pages, forms, tracking and CRM setup."], ["Drive", "Search, social, email and outreach."], ["Qualify", "Score, route and improve lead quality."]],
  },
  cta: {
    eyebrow: "FREE LEAD AUDIT", title: "Ready for More Qualified Enquiries?",
    description: "Share your goals and current channels. We will outline where leads are ((being missed)).", label: "Get a Free Lead Audit",
  },
};
