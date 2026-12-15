import { FlaskConical, Gauge, LayoutTemplate, MousePointerClick, Smartphone, Wrench } from "lucide-react";

export default {
  intro: {
    eyebrow: "WEBSITE & CONVERSION",
    title: "Turn More of Your Existing Traffic into Customers.",
    description: "Before spending more on ads, we fix what happens after the click: speed, clarity, trust and ==a simple path to enquiry==.",
    cardTitle: "Where we look first",
    facts: [["Best for", "Sites that get traffic but __few enquiries or sales__"], ["You get", "A prioritised fix list, tested changes and clear reporting"], ["Starts with", "A free website and funnel review"]],
    points: [[Gauge, "Page speed", "Slow pages lose visitors early"], [MousePointerClick, "Clear actions", "One obvious next step per page"], [Smartphone, "Mobile first", "Most visits happen on a phone"]],
  },
  services: {
    eyebrow: "KEY SERVICES", title: "Conversion Rate Optimisation, Done Properly",
    description: "Changes are based on how visitors behave, not on opinion.",
    items: [
      [Wrench, "Audit", "Website & Funnel Audit", "A review of UX, speed, tracking and drop-off points with a ==prioritised fix list==."],
      [LayoutTemplate, "Pages", "Landing Page Design", "Focused pages built around one offer, one message and one clear action."],
      [FlaskConical, "Testing", "A/B Testing", "Headlines, layouts and CTAs tested __one change at a time__, so results are trustworthy."],
      [Smartphone, "Experience", "Mobile & UX Improvements", "Cleaner navigation, readable layouts and thumb-friendly forms."],
      [Gauge, "Performance", "Speed & Core Web Vitals", "Image, code and hosting fixes that make pages load and respond faster."],
      [MousePointerClick, "Behaviour", "Heatmaps & Form Analysis", "See where visitors click, scroll and abandon, then fix those exact spots."],
    ],
  },
  details: {
    eyebrow: "WHAT'S INCLUDED", title: "What You Get with Conversion Work",
    includes: ["Analytics and funnel audit with drop-off points", "Page-by-page recommendations ranked by impact", "Landing page and form improvements", "A/B tests with documented results", "Speed and mobile fixes you can verify"],
    faqTitle: "Common Questions",
    faqs: [["Do we need a lot of traffic to test?", "Testing needs enough visits to be reliable. With lower traffic we focus on audits, UX fixes and clearer pages first."], ["Will you rebuild our website?", "Only if it is the best option. Most gains come from targeted changes to key pages."], ["How do you measure success?", "Against goals agreed up front, such as enquiries, sign-ups or sales, tracked in your analytics."]],
  },
  process: {
    eyebrow: "HOW WE WORK", title: "Our 4-Step Conversion Process",
    steps: [["Audit", "Analytics, UX and speed review."], ["Hypothesis", "Prioritised changes with expected impact."], ["Test", "Controlled experiments on key pages."], ["Roll out", "Keep winners, document learnings."]],
  },
  cta: {
    eyebrow: "FREE WEBSITE REVIEW", title: "Want to See What Is Holding Your Website Back?",
    description: "Share your site and we will point out the biggest ((conversion opportunities)).", label: "Get a Free Website Review",
  },
};
