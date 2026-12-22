export const tabs = {
  crmServices: "CRM Services",
  crmFeatures: "Features & Modules",
  crmReports: "Dashboard & Analytics",
  crmIndustries: "Industries",
  crmProjects: "CRM Case Studies",
};
export const parts = [
  ["services", "Our CRM Development Services", "crmServices"],
  ["features", "Essential CRM Features & Modules", "crmFeatures"],
  ["automation", "CRM Automation & Integrations"],
  ["dashboard", "CRM Dashboard & Business Analytics", "crmReports"],
  ["industries", "CRM Solutions for Different Industries", "crmIndustries"],
  ["process", "Our CRM Development Process"],
  ["projects", "Featured CRM Projects", "crmProjects"],
  ["why", "Why Choose Pixelgenix?"],
  ["faq", "Frequently Asked Questions"],
  ["cta", "Ready to build your CRM?"],
];
export const icons = [
  "Pipeline",
  "Setup",
  "Fields",
  "Connect",
  "Import",
  "Support",
  "Leads",
  "Contacts",
  "Tasks",
  "Messages",
  "Permissions",
  "Reports",
  "Property",
  "Health",
  "Store",
  "School",
  "Finance",
  "Travel",
  "Business",
];
const cards = (prefix, arr) =>
  arr.map(([title, description, icon, example], i) => ({ id: prefix + i, title, description, icon, example }));
export const metrics = [
  "Total leads",
  "Customers",
  "New leads",
  "Converted",
  "Active opportunities",
  "Revenue (₹)",
  "Conversations",
  "Follow-ups due",
];
const defaults = {
  crmServices: cards("service-", [
    [
      "Custom CRM Development",
      "Map your sales stages, approvals and customer records into one workspace built around your team.",
      "Pipeline",
    ],
    [
      "CRM Implementation",
      "Set up your CRM, import contacts and configure permissions. Give each team a clear starting point.",
      "Setup",
    ],
    [
      "CRM Customization",
      "Add fields, modules and dashboards that show the details your team needs on every call.",
      "Fields",
    ],
    [
      "CRM Integration",
      "Bring website enquiries, email, messaging and third-party apps into one customer timeline.",
      "Connect",
    ],
    [
      "CRM Migration",
      "Map old fields to new ones, flag duplicates and check record counts before your team switches over.",
      "Import",
    ],
    [
      "CRM Maintenance & Support",
      "Keep workflows running with upgrades, performance checks and fixes as your business changes.",
      "Support",
    ],
  ]),
  crmFeatures: cards("feature-", [
    [
      "Lead Management",
      "Capture enquiries from every channel and assign the next action to a sales rep.",
      "Leads",
      "Website enquiry,Assigned to Mira,Call scheduled",
    ],
    [
      "Contact Management",
      "Keep preferences, notes and past conversations together in one profile.",
      "Contacts",
      "Jaipur office,Email preferred,Last call · Monday",
    ],
    [
      "Sales Pipeline Management",
      "See the owner, value and next step for each open opportunity.",
      "Pipeline",
      "Discovery complete,Quote shared,Review pending",
    ],
    [
      "Task & Follow-up Management",
      "Schedule calls, meetings and reminders with a clear owner and due date.",
      "Tasks",
      "Call at 11 AM,Send product tour,Review on Friday",
    ],
    [
      "Customer Communication",
      "Give teammates context with a shared history of emails, calls and messages.",
      "Messages",
      "Email received,WhatsApp reply,Meeting confirmed",
    ],
    [
      "Customer Support Management",
      "Route requests to the right person and track tickets through resolution.",
      "Support",
      "Ticket #418,Assigned to support,Reply sent",
    ],
    [
      "User & Role Management",
      "Decide who can view, change or export customer information.",
      "Permissions",
      "Sales rep · Edit own,Manager · Review team,Admin · Manage roles",
    ],
    [
      "Reports & Analytics",
      "Compare conversions, revenue and follow-ups to see where deals slow down.",
      "Reports",
      "Weekly pipeline,Team activity,Revenue report",
    ],
  ]),
  crmIndustries: cards("industry-", [
    [
      "Real Estate CRM",
      "Route property enquiries to agents and track visits and buyer feedback.",
      "Property",
      "Property enquiry,Site visit,Offer",
    ],
    [
      "Healthcare CRM",
      "Organize appointment requests, reminders and patient communication.",
      "Health",
      "Appointment request,Confirmation,Follow-up",
    ],
    [
      "E-commerce CRM",
      "Link customer profiles to order history, returns and repeat purchases.",
      "Store",
      "First order,Delivery,Repeat purchase",
    ],
    [
      "Education CRM",
      "Track student enquiries and admissions from first contact to enrolment.",
      "School",
      "Course enquiry,Application,Enrolment",
    ],
    [
      "Finance CRM",
      "Keep client conversations, document requests and review dates together.",
      "Finance",
      "Client meeting,Document check,Review",
    ],
    [
      "Travel CRM",
      "Follow each enquiry through itinerary changes, booking and return.",
      "Travel",
      "Trip request,Itinerary,Booking",
    ],
    [
      "B2B CRM",
      "Organize buying teams, partnerships and sales opportunities by account.",
      "Business",
      "Discovery,Proposal,Agreement",
    ],
  ]),
  crmReports: [
    {
      id: "month-a",
      title: "April",
      values: "320,94,84,21,48,320000,206,13",
      trend: "58,84,73,105",
      team: "Mira 9, Arjun 8, Pia 4",
    },
    {
      id: "month-b",
      title: "May",
      values: "432,124,112,30,62,460000,314,19",
      trend: "120,78,156,106",
      team: "Mira 11, Arjun 9, Pia 10",
    },
    {
      id: "month-c",
      title: "June",
      values: "580,168,148,44,75,640000,389,12",
      trend: "98,184,125,233",
      team: "Mira 19, Arjun 14, Pia 11",
    },
  ].map((r) => ({
    ...r,
    trend: r.trend
      .split(",")
      .map((v) => v * 1000)
      .join(","),
  })),
  crmProjects: [
    {
      id: "crm-insight",
      title: "Sales review workspace",
      category: "B2B sales",
      description: "A manager needs to compare weekly sales and follow-ups without merging spreadsheets.",
      solution:
        "The sales dashboard brings deal conversion, team activity and revenue trends into a single monthly view.",
      features: "Period comparison, Revenue chart, Conversion funnel, Team performance",
      tech: "React, SVG, JavaScript",
      demo: true,
    },
    {
      id: "crm-desk",
      title: "Enquiry handover",
      category: "Customer operations",
      description:
        "When a new lead moves from sales to support, the next person needs the conversation history.",
      solution:
        "The contact workspace keeps activities, ownership and next steps beside the selected customer.",
      features: "Contact timeline, Task reminders, Ticket history, Access roles",
      tech: "React, CSS, JavaScript",
      demo: true,
    },
  ],
};
export const rows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key] || []);
export const shot = (r) =>
  r.image?.url || { "crm-insight": "/pg-crm/insight.jpg", "crm-desk": "/pg-crm/desk.jpg" }[r.id];
export function reportError(r) {
  const nums = (s) =>
      String(s || "")
        .split(",")
        .map((v) => (/^\d{1,12}$/.test(v.trim()) ? Number(v) : NaN)),
    v = nums(r.values),
    trend = nums(r.trend);
  if (v.length !== 8 || v.some(isNaN)) return "Enter all eight whole numbers in the order shown.";
  if (v[3] > v[2] || v[2] > v[0])
    return "Conversions cannot exceed new leads, and new leads cannot exceed total leads.";
  if (trend.length < 2 || trend.length > 6 || trend.some(isNaN) || trend.reduce((s, n) => s + n, 0) !== v[5])
    return "Enter 2–6 weekly amounts that add up to revenue.";
  const team = String(r.team || "").split(",");
  if (
    team.some((x) => !/^.+\s+\d{1,12}$/.test(x.trim())) ||
    team.reduce((s, x) => s + Number(x.trim().split(/\s+/).pop()), 0) !== v[3]
  )
    return "Enter names with counts that add up to conversions.";
  return "";
}
export const flow = [
  [
    "Capture the enquiry",
    "A website form creates a lead. The CRM assigns the right sales rep by location or product.",
    "Website form",
    "Assigned to Mira",
    "New enquiry",
  ],
  [
    "Start a conversation",
    "An email alerts the owner. A WhatsApp Business confirmation goes to the customer who opted in.",
    "Email alert",
    "WhatsApp sent",
    "Contacted",
  ],
  [
    "Keep the deal moving",
    "A sales rule schedules a follow-up. A calendar integration adds the meeting to the rep’s day.",
    "Call reminder",
    "Calendar synced",
    "Proposal",
  ],
  [
    "Close the loop",
    "When the rep marks the deal won, the CRM updates the customer and sends the order to the billing app.",
    "Customer updated",
    "Billing synced",
    "Won",
  ],
];
export const stages = [
  ["Requirement Analysis", "Map customer touchpoints, team responsibilities and business goals."],
  ["Planning & Strategy", "Choose modules, plan the architecture and define access rules."],
  ["UI/UX Design", "Prototype dashboards and test common tasks with the people who use them."],
  ["Development", "Build the fields, workflows and reports agreed in the plan."],
  ["Integration", "Connect your website, messaging tools and third-party APIs."],
  ["Testing & Validation", "Check data accuracy, permissions, workflow behavior and performance."],
  ["Deployment", "Move approved data, launch the CRM and train users."],
  ["Support & Maintenance", "Review usage, resolve issues and improve workflows over time."],
];
export const why = [
  "Custom workflows for your business",
  "Dashboards your team can read at a glance",
  "Architecture that grows with your team",
  "Role-based access to customer records",
  "Integrations with the software you use",
  "Automated reminders and handovers",
  "Technical support after launch",
];
export const faq = [
  [
    "What is CRM software and how does it work?",
    "Customer relationship management software connects contact details, conversations and sales activities. A team can see who owns an enquiry and what should happen next.",
  ],
  [
    "Can you build a customized CRM for my business?",
    "Yes. We can tailor the modules, forms, approval rules, reports and permissions to your processes.",
  ],
  [
    "Can CRM software integrate with my existing website?",
    "Yes. Forms and website events can create or update records through an API or webhook.",
  ],
  [
    "Can you integrate WhatsApp and email into CRM?",
    "Yes. We connect supported email accounts and WhatsApp Business messaging, with opt-in and template settings for your workflow.",
  ],
  [
    "Can you migrate data from my existing CRM?",
    "We review your export, map fields, remove duplicates and validate a test import before the final move.",
  ],
  [
    "How much does CRM development cost?",
    "The estimate depends on modules, integrations, data volume and migration work. Share your current workflow and team size for a tailored quote.",
  ],
  [
    "Do you provide CRM maintenance and support?",
    "Yes. Support can cover incident resolution, updates, monitoring and workflow changes under an agreed plan.",
  ],
];
