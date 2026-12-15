import { BarChart3, Compass, Database, PieChart, Route, Target } from "lucide-react";

export default {
  intro: {
    eyebrow: "ANALYTICS & STRATEGY",
    title: "Make Marketing Decisions with Data, Not Guesswork.",
    description: "We connect your tracking, reports and goals into one plan, so you know what is working and ==where to invest next==.",
    cardTitle: "What clear reporting gives you",
    facts: [["Best for", "Teams unsure which channels are __actually working__"], ["You get", "Verified tracking, dashboards and a 90-day plan"], ["Starts with", "A free tracking audit"]],
    points: [[Database, "Reliable data", "Tracking set up and verified"], [PieChart, "One view", "Channels compared side by side"], [Compass, "Next steps", "A plan, not just a report"]],
  },
  services: {
    eyebrow: "KEY SERVICES", title: "From Tracking to Strategy",
    description: "Set up measurement first, then plan growth around it.",
    items: [
      [Database, "Foundation", "Analytics & Tag Setup", "GA4, Tag Manager, conversion events and server-side tracking ==configured correctly==."],
      [BarChart3, "Reporting", "Custom Dashboards", "Looker Studio dashboards showing spend, leads and revenue by channel."],
      [Route, "Insight", "Funnel & Attribution Analysis", "Understand which channels and journeys actually lead to enquiries."],
      [Target, "Goals", "KPI & Goal Framework", "Agree on the numbers that matter before campaigns start."],
      [Compass, "Planning", "Marketing Strategy & Roadmap", "A prioritised __90-day plan__ across channels, budget and effort."],
      [PieChart, "Review", "Monthly Performance Reviews", "Plain-language reviews with wins, issues and clear next actions."],
    ],
  },
  details: {
    eyebrow: "WHAT'S INCLUDED", title: "What You Get with Analytics and Strategy",
    includes: ["Tracking audit with a list of gaps and fixes", "Events and goals set up and tested", "A dashboard showing spend, leads and revenue by channel", "A 90-day marketing roadmap", "Monthly review with plain-language next steps"],
    faqTitle: "Common Questions",
    faqs: [["Do you replace our existing tools?", "No. We work with GA4 and the tools you have, and fix how they are set up."], ["Who owns the dashboards?", "You do. They live in your accounts, so you keep access."], ["Is this only for large teams?", "No. A clear setup helps small teams most, because every rupee needs to count."]],
  },
  process: {
    eyebrow: "HOW WE WORK", title: "Our 4-Step Analytics Process",
    steps: [["Audit", "Existing tracking and data quality."], ["Set up", "Events, goals and dashboards."], ["Analyse", "Funnels, channels and opportunities."], ["Plan", "Roadmap and monthly reviews."]],
  },
  cta: {
    eyebrow: "FREE TRACKING AUDIT", title: "Not Sure Your Numbers Can Be Trusted?",
    description: "We will check your tracking and share a simple plan to get ((reliable reporting)).", label: "Get a Free Tracking Audit",
  },
};
