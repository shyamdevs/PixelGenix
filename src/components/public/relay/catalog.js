export const parts = [
  ["story", "IVR, WhatsApp & Voice Messaging"],
  ["services", "Communication services", "relayServices"],
  ["audience", "One update. The right audience."],
  ["industries", "Messages in context", "relayIndustries"],
  ["process", "From script to send"],
  ["faq", "Frequently asked questions", "relayFaq"],
  ["cta", "Let’s map your first conversation."],
];
export const tabs = {
  relayServices: "Messaging Services",
  relayIndustries: "Industry Examples",
  relayFaq: "Messaging FAQs",
};
const list = (kind, values) =>
  values.map(([title, description, channel], i) => ({ id: kind + "-" + i, title, description, channel }));
const defaults = {
  relayServices: list("channel", [
    [
      "Interactive voice response",
      "Give callers a short menu in their preferred language. Route each selection to a department, a recorded answer or a callback queue.",
      "IVR",
    ],
    [
      "WhatsApp bulk messaging",
      "Send personalized updates to opted-in groups using approved templates where required. Route replies back to your team.",
      "WhatsApp",
    ],
    [
      "Voice broadcasting",
      "Schedule recorded reminders in the languages your customers use. Let recipients request a callback with a keypress.",
      "Voice",
    ],
    [
      "Missed-call follow-up",
      "Capture the caller’s number, create a task for an agent and track whether the customer received a callback.",
      "IVR",
    ],
    [
      "WhatsApp reply automation",
      "Answer routine order and booking questions with data from your CRM. Hand exceptions to a person with the conversation attached.",
      "WhatsApp",
    ],
    [
      "Campaign reporting",
      "Connect provider delivery events and call outcomes to your dashboard. Separate answered calls, failed attempts and customer responses.",
      "Reports",
    ],
  ]),
  relayIndustries: list("example", [
    [
      "Travel",
      "Your Jaipur pickup is confirmed for 7:30 AM tomorrow. Reply CHANGE if you need a different time.",
      "WhatsApp",
    ],
    [
      "Retail",
      "Your order is ready for collection. Bring your order number to the store before 8 PM.",
      "WhatsApp",
    ],
    [
      "Healthcare",
      "This is a reminder for your appointment tomorrow. Press 1 to confirm or 2 to request a callback.",
      "Voice",
    ],
    [
      "Education",
      "Welcome to admissions. Press 1 for course dates, 2 for fees or 3 to speak to a counsellor.",
      "IVR",
    ],
    [
      "Real estate",
      "Your property visit is scheduled for Saturday at 11 AM. Reply MAP for directions.",
      "WhatsApp",
    ],
    [
      "Logistics",
      "Your delivery is due today. Press 1 to confirm availability or 2 to arrange another day.",
      "Voice",
    ],
  ]),
  relayFaq: list("faq", [
    [
      "What is IVR?",
      "Interactive voice response lets callers choose an option by phone. A call can play a recorded answer, connect to an agent or request a callback.",
    ],
    [
      "Can we use our existing business number?",
      "We’ll check your current provider, number setup and intended channels before recommending a migration or a separate number.",
    ],
    [
      "Can we send WhatsApp messages in bulk?",
      "Yes, to customers who opted in to that type of update. We can help organize audiences, prepare templates and manage opt-outs.",
    ],
    [
      "Can we use Hindi and English recordings?",
      "Yes. We can create separate language paths and use your approved recordings for menus and voice campaigns.",
    ],
    [
      "Can you connect our CRM or website?",
      "We can map enquiries, bookings and delivery updates to events supported by your software and messaging provider.",
    ],
    [
      "How is pricing calculated?",
      "The quote depends on call minutes, message volume, languages, provider fees and integration work. Share your expected monthly usage for an estimate.",
    ],
  ]),
};
export function rows(content, key) {
  return Array.isArray(content?.[key]) ? content[key] : defaults[key] || [];
}
