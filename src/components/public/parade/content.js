import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Building2,
  Factory,
  Plane,
  Check,
  Download,
  Copy,
  Compass,
  PenTool,
  CodeXml,
  Rocket,
  LifeBuoy,
} from "lucide-react";
const goals = [
  [
    "Launch a brand",
    "Start with a consistent identity, a home for your offer and a campaign to introduce it.",
    /graphic|brand|web|video|hosting/i,
  ],
  [
    "Sell online",
    "Give shoppers a clear path from product discovery to delivery and repeat orders.",
    /web|commerce|app|crm|erp/i,
  ],
  [
    "Simplify operations",
    "Map a repetitive task, connect your records and give the team one place to follow progress.",
    /automation|crm|erp|software|data/i,
  ],
  [
    "Protect my systems",
    "Review access, network coverage and recovery needs before changing infrastructure.",
    /cyber|network|cloud|security/i,
  ],
];
const sectors = [
  [
    "Retail",
    ShoppingBag,
    "From shelf to checkout",
    "Give customers an accurate stock count online. When a sale goes through, update inventory and send the delivery details.",
    "Product catalogue • Online checkout • Inventory",
    /web|erp|commerce|automation/i,
  ],
  [
    "Healthcare",
    Stethoscope,
    "From enquiry to appointment",
    "Let patients request a slot, send reminders and keep the front desk informed when a booking changes.",
    "Appointment requests • Reminders • Staff calendar",
    /app|crm|ivr|security/i,
  ],
  [
    "Education",
    GraduationCap,
    "From interest to enrolment",
    "Show course options, assign enquiries to counsellors and keep applicants informed about their next step.",
    "Course pages • Admissions • Follow-ups",
    /web|crm|automation/i,
  ],
  [
    "Real estate",
    Building2,
    "From listing to site visit",
    "Connect property videos and enquiry forms to the agent responsible for each listing.",
    "Property tours • Lead routing • Visit schedules",
    /video|web|crm/i,
  ],
  [
    "Manufacturing",
    Factory,
    "From purchase order to dispatch",
    "Track materials against orders, flag shortages and give the dispatch team a shared production schedule.",
    "Procurement • Production • Reporting",
    /erp|software|data/i,
  ],
  [
    "Travel",
    Plane,
    "From itinerary to departure",
    "Bring trip options, booking requests and departure reminders into the same customer journey.",
    "Itinerary builder • Reservations • Notifications",
    /app|web|ivr/i,
  ],
];
const steps = [
  [
    Compass,
    "Discovery",
    "We trace a real customer journey and agree on the problem the first release needs to solve.",
  ],
  [
    PenTool,
    "Prototype",
    "Review a clickable flow, sample creative or workflow map before the team commits to production.",
  ],
  [
    CodeXml,
    "Build & test",
    "We produce the agreed assets, connect systems and test the journeys your team relies on.",
  ],
  [
    Rocket,
    "Launch",
    "Review the release checklist, confirm access and publish to the agreed channels.",
  ],
  [
    LifeBuoy,
    "Handover & care",
    "Your team gets a walkthrough. We agree on any ongoing monitoring, content or maintenance separately.",
  ],
];
const faq = [
  [
    "Which service should I start with?",
    "Tell us where customers or staff get stuck. A slow checkout may need a small interface fix, while missing orders may point to an integration issue. We can review the flow first.",
  ],
  [
    "Can you work with our existing website or software?",
    "Yes. Share your platform, what already works and what you want to change. We’ll check compatibility and outline what can stay.",
  ],
  [
    "Can design, development and automation run together?",
    "Yes. For example, we can plan the landing page and its enquiry form alongside the CRM fields that receive each submission.",
  ],
  [
    "How much will the project cost?",
    "Scope, integrations, creative assets and support affect the quote. We’ll separate one-time work from recurring costs such as hosting and third-party subscriptions.",
  ],
  [
    "How soon can we launch?",
    "We estimate milestones after reviewing your requirements, available content and approval process. If you have a deadline, include it in your brief.",
  ],
  [
    "Who owns the code and design files?",
    "The agreement specifies which source files, accounts and usage rights transfer at handover. Third-party fonts, tools and stock assets can have separate licences.",
  ],
  [
    "Can we get help after launch?",
    "Yes. We can scope updates, bug fixes, backups or creative support around your needs. Coverage and response times are agreed before support starts.",
  ],
];
const why = [
  [
    "One shared brief",
    "The designer, developer and integration team work from the same customer journey. That keeps details like a form field consistent from screen to database.",
  ],
  [
    "Decisions you can see",
    "Review working screens and real scenarios at milestones. Flag a missing step while it’s still easy to change.",
  ],
  [
    "A practical handover",
    "Know which accounts, files and instructions you’ll receive. We agree on ownership and ongoing responsibilities before launch.",
  ],
];
const options = [
  [
    "Focused project",
    "A defined deliverable such as a brand kit, landing page or CRM integration. We agree on scope and review rounds up front.",
  ],
  [
    "Phased rollout",
    "Launch the essential workflow first. Use feedback from customers and staff to prioritise the next release.",
  ],
  [
    "Ongoing support",
    "For a product already in use, set a regular schedule for improvements, content, maintenance and issue review.",
  ],
];
import { services } from "./catalog";
export const symbols = {
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Building2,
  Factory,
  Plane,
  Compass,
  PenTool,
  CodeXml,
  Rocket,
  LifeBuoy,
};
const iconOf = (icon) => Object.keys(symbols).find((k) => symbols[k] === icon);
const defaults = {
  industries: sectors.map(([title, I, heading, body, line, re]) => ({
    title,
    icon: iconOf(I),
    heading,
    body,
    line,
    tags: re.source.replaceAll("|", ", "),
  })),
  goals: goals.map(([title, body, re]) => ({
    title,
    body,
    tags: re.source.replaceAll("|", ", "),
  })),
  process: steps.map(([I, title, body]) => ({ title, body, icon: iconOf(I) })),
  ...Object.fromEntries(
    Object.entries({ faq, why, options }).map(([key, list]) => [
      key,
      list.map(([title, body]) => ({ title, body })),
    ]),
  ),
};
export const records = (key, data) =>
  data?.[key] ?? (defaults[key] || []).map((r, i) => ({ ...r, id: key + i }));
export function directory(children, data) {
  const base = services(children),
    map = new Map(base.map((s) => [s.id, s]));
  const selected = (data?.directory || []).flatMap((r) => {
    let s = map.get(r.id);
    if (s) map.delete(r.id);
    else if (r.url && /^\/(?!\/)[\w/-]+$/.test(r.url))
      s = { ...services([{ label: r.title, id: r.id }])[0], href: r.url };
    if (!s) return [];
    return [
      {
        ...s,
        enabled: r.enabled,
        name: r.title || s.name,
        type: r.group || s.type,
        description: r.body || s.description,
      },
    ];
  });
  let i = 0;
  return [...selected, ...map.values()].map((s) => ({
    ...s,
    n: s.enabled === false ? "—" : String(++i).padStart(2, "0"),
  }));
}
