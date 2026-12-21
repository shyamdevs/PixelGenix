export const lists = { aiServices: "Services", aiTools: "Tools & Technologies", aiIndustries: "Industries" };
const rows = (entries) => entries.map(([id, title, description]) => ({ id, title, description }));
const defaults = {
  aiServices: rows([
    [
      "bot",
      "AI Chatbot Development",
      "Give visitors answers from your product guides and pass complex questions to a person.",
    ],
    [
      "chat",
      "WhatsApp Automation",
      "Confirm orders, send reminders and handle replies in one WhatsApp conversation.",
    ],
    [
      "lead",
      "AI Lead Generation",
      "Ask qualifying questions and route promising enquiries to the right sales rep.",
    ],
    ["crm", "CRM Automation", "Keep contact records, deal stages and next actions in sync across your team."],
    [
      "mail",
      "Email Automation",
      "Send a welcome email, a quote or a follow-up when a customer takes the next step.",
    ],
    [
      "calendar",
      "Appointment Booking Automation",
      "Check open slots, book appointments and handle changes without the back-and-forth.",
    ],
    [
      "workflow",
      "Workflow Automation",
      "Connect forms, spreadsheets and team tools so one update starts the next task.",
    ],
    [
      "support",
      "AI-Powered Customer Support",
      "Sort tickets by topic, draft replies and flag urgent cases for your support team.",
    ],
  ]),
  aiTools: rows([
    ["openai", "OpenAI", "Draft replies and extract key details."],
    ["googlegemini", "Google Gemini", "Interpret documents and messages."],
    ["n8n", "n8n", "Connect tools with custom logic."],
    ["make", "Make", "Build multi-step visual workflows."],
    ["zapier", "Zapier", "Trigger actions across apps."],
    ["whatsapp", "WhatsApp Business Platform", "Send updates and handle replies."],
    ["hubspot", "CRM platforms", "Organize leads in tools like HubSpot."],
    ["postman", "APIs and Webhooks", "Test connections with tools like Postman."],
  ]),
  aiIndustries: rows([
    ["store", "E-commerce", "Send order updates, answer delivery questions and route returns to the right team."],
    ["clinic", "Healthcare and Clinics", "Offer appointment slots, send reminders and let patients reschedule."],
    ["house", "Real Estate", "Match buyers to listings by area and budget, then arrange a site visit."],
    ["school", "Education", "Answer course enquiries and remind applicants about upcoming deadlines."],
    [
      "plane",
      "Travel and Hospitality",
      "Collect trip preferences and send booking confirmations and arrival instructions.",
    ],
    ["case", "Professional Services", "Collect client briefs, book consultations and follow up on proposals."],
  ]),
};
export const itemsFor = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key]);
export const logoFor = (id) =>
  defaults.aiTools.some((item) => item.id === id) ? "/automation/" + id + ".svg" : "";
export const sections = [
  ["problems", "Problems we solve"],
  ["services", "Our AI Automation Services"],
  ["workflow", "How AI Automation Works"],
  ["tools", "Tools & Technologies We Use"],
  ["industries", "Industries We Serve"],
  ["benefits", "Benefits of AI Automation"],
  ["process", "Our Working Process"],
  ["faq", "Frequently Asked Questions"],
  ["contact", "Final CTA"],
];
export const challenges = [
  [
    "Repetitive manual tasks",
    "Your team copies the same details into multiple tools.",
    "Automatic data entry",
    "Capture details once and update every connected record.",
  ],
  [
    "Slow customer responses",
    "Enquiries wait in the inbox after office hours.",
    "Instant first replies",
    "Answer common questions and queue the rest for your team.",
  ],
  [
    "Missed sales opportunities",
    "A good lead gets lost between calls and messages.",
    "Timely follow-ups",
    "Assign an owner and schedule a reminder for each new lead.",
  ],
  [
    "Manual appointment scheduling",
    "Finding a suitable time takes several calls.",
    "Self-service booking",
    "Share available slots and confirm the selection on both calendars.",
  ],
  [
    "Disconnected business applications",
    "Sales and support work from different records.",
    "Connected applications",
    "Sync changes across your CRM, help desk and messaging tools.",
  ],
];
export const steps = [
  ["Customer submits an enquiry", "Can I book a demo on Friday afternoon?", "Website chat"],
  ["AI understands the enquiry", "Demo request · Friday · Afternoon", "Intent and timing"],
  [
    "AI generates a relevant response",
    "We have a 3 pm slot on Friday. Would you like me to reserve it?",
    "Reply after checking availability",
  ],
  [
    "System saves customer details in CRM",
    "Demo requested. Preferred time saved. Sales team assigned.",
    "CRM update",
  ],
  [
    "Automatic follow-up is triggered",
    "If the customer hasn’t replied by tomorrow, send a reminder. Cancel it if they book.",
    "Follow-up rule",
  ],
];
export const benefits = [
  ["Save operational time", "Turn a completed form into a ready-to-use record."],
  ["Reduce repetitive manual work", "Enter contact details once across connected tools."],
  ["Improve response times", "Answer routine questions as soon as they arrive."],
  ["Manage leads more efficiently", "Give every enquiry an owner and a next step."],
  ["Streamline daily operations", "Keep handoffs between teams consistent."],
  ["Scale as your business grows", "Reuse proven workflows for new teams and channels."],
];
export const process = [
  [
    "Understand your business",
    "We follow one real enquiry through your team, from first contact to the final handoff.",
  ],
  ["Identify automation opportunities", "We find delays, repeated steps and decisions that need a person."],
  ["Design the workflow", "We map triggers, approvals and what should happen when information is missing."],
  ["Develop and integrate AI", "We connect your tools and configure the AI using your business content."],
  ["Test and deploy", "We run typical and unusual requests with your team before launch."],
  [
    "Monitor and optimize",
    "We review missed cases and refine replies and routing rules as your business changes.",
  ],
];
export const faqs = [
  [
    "What is AI automation?",
    "It combines AI with rules that carry out tasks across your apps. For example, AI can identify a booking request, then a workflow checks your calendar and offers available times.",
  ],
  [
    "How can AI automation help my business?",
    "Start with a task your team repeats every day. A sales team might capture enquiries and assign follow-ups automatically, while a clinic might start with appointment reminders.",
  ],
  [
    "Can AI automation integrate with my existing website?",
    "Usually, yes. We check your forms, website platform and available APIs before recommending a connection to your existing tools.",
  ],
  [
    "Can you automate WhatsApp and email?",
    "Yes. We can connect WhatsApp Business and email for confirmations, reminders and follow-ups, with opt-in and handoff rules for each channel.",
  ],
  [
    "How much does AI automation cost?",
    "Pricing depends on the number of workflows, integrations and expected usage. Share a sample task and the tools you use so we can estimate setup and ongoing costs separately.",
  ],
  [
    "Is ongoing support available?",
    "Yes. We can agree on a support plan for monitoring, troubleshooting and updates as your tools or processes change.",
  ],
];
