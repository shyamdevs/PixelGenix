import { Inbox, Mail, MessageSquareText, Repeat, ShieldCheck, Users } from "lucide-react";

export default {
  intro: {
    eyebrow: "EMAIL & SMS MARKETING",
    title: "Reach Customers Directly, Without Paying for Every Click.",
    description: "Email and SMS are channels you own. We build permission-based journeys that ==nurture leads and bring buyers back==.",
    cardTitle: "What good messaging needs",
    facts: [["Best for", "Brands with a contact list that are __not yet using it well__"], ["You get", "Segmented campaigns and automated journeys that run on their own"], ["Starts with", "A free messaging audit"]],
    points: [[Users, "Right audience", "Segments based on behaviour"], [Repeat, "Right timing", "Automated, triggered journeys"], [ShieldCheck, "Permission first", "Consent and opt-out handled properly"]],
  },
  services: {
    eyebrow: "KEY SERVICES", title: "What We Set Up and Run",
    description: "From first welcome message to win-back campaigns.",
    items: [
      [Mail, "Campaigns", "Email Campaigns & Newsletters", "Well-designed, mobile-friendly emails with clear offers and one main call to action."],
      [Repeat, "Automation", "Lifecycle Automation", "Welcome, abandoned cart, follow-up and re-engagement flows that ==run on their own==."],
      [MessageSquareText, "Instant", "SMS & WhatsApp Messaging", "Short, timely messages for offers, reminders and order updates, sent with consent."],
      [Users, "Targeting", "List Building & Segmentation", "Grow a clean list and group contacts by interest, stage and purchase history."],
      [Inbox, "Delivery", "Deliverability Setup", "SPF, DKIM, DMARC and list hygiene so messages __reach the inbox__."],
      [ShieldCheck, "Compliance", "Consent & Compliance", "Opt-in, opt-out and data handling aligned with applicable rules."],
    ],
  },
  details: {
    eyebrow: "WHAT'S INCLUDED", title: "What You Get with Email and SMS",
    includes: ["List and tool audit, including deliverability checks", "Segments based on behaviour and purchase history", "Core automated flows: welcome, cart, follow-up, win-back", "Designed, mobile-friendly templates", "Monthly reporting on opens, clicks and revenue"],
    faqTitle: "Common Questions",
    faqs: [["Do you send to purchased lists?", "No. We only work with contacts who have given consent, and we set up opt-in and opt-out properly."], ["Which tools do you use?", "We work with the platform you already have where possible, and recommend a new one only if it is holding you back."], ["How often should we send?", "It depends on your audience. We start with a measured schedule and adjust using results."]],
  },
  process: {
    eyebrow: "HOW WE WORK", title: "Our 4-Step Messaging Process",
    steps: [["Audit", "Lists, tools and current results."], ["Design", "Segments, flows and message plan."], ["Launch", "Build, test and send with consent."], ["Optimise", "Opens, clicks and revenue, then refine."]],
  },
  cta: {
    eyebrow: "FREE MESSAGING AUDIT", title: "Ready to Turn Your List into Repeat Revenue?",
    description: "Tell us what you send today. We will suggest the flows that are likely to ((help most)).", label: "Get a Free Messaging Audit",
  },
};
