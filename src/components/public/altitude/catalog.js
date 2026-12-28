export const parts = [
  ["story", "Cloud / Domain / Hosting"],
  ["services", "From domain to deployment.", "altitudeServices"],
  ["domain", "Try your name on the web."],
  ["hosting", "Where should your site live?", "altitudeHosting"],
  ["process", "Your path to launch."],
  ["faq", "Frequently asked questions", "altitudeFaq"],
  ["cta", "Ready to go live?"],
];
export const tabs = {
  altitudeServices: "Cloud Services",
  altitudeHosting: "Hosting Options",
  altitudeFaq: "Cloud FAQs",
};
const cards = (key, list) =>
  list.map(([title, description, channel = "Cloud"], i) => ({ title, description, channel, id: key + i }));
const defaults = {
  altitudeServices: cards("service", [
    [
      "Domain registration",
      "Choose a memorable address, check availability with a registrar and plan ownership and renewal.",
      "Domain",
    ],
    [
      "DNS management",
      "Connect the website, email and subdomains. We map the records before making changes.",
      "Domain",
    ],
    [
      "Cloud migration",
      "Move applications, files and databases in stages with a cutover plan and a way back.",
    ],
    ["Managed hosting", "Set up your runtime, HTTPS, performance checks and an update schedule.", "Hosting"],
    [
      "Business email",
      "Connect your mail provider and configure sender records for your team’s new addresses.",
      "Email",
    ],
    [
      "Backups & recovery",
      "Decide what to save and how often, then test a restore before you need it.",
      "Backup",
    ],
  ]),
  altitudeHosting: cards("host", [
    [
      "Shared hosting",
      "For portfolios, blogs and small business websites with steady traffic. Share server resources and keep routine administration simple.",
      "Hosting",
    ],
    [
      "Virtual private server",
      "For custom applications and APIs. Configure the runtime, memory and access policies around your stack.",
      "Hosting",
    ],
    [
      "Cloud hosting",
      "For stores and applications with changing demand. Separate compute, storage and databases so each can grow independently.",
    ],
  ]),
  altitudeFaq: cards("faq", [
    [
      "Do I need both a domain and hosting?",
      "A domain gives visitors an address. Hosting serves your website at that address. You can use different providers for each.",
    ],
    [
      "Can I keep my existing domain?",
      "Yes. We can update the DNS records at your current provider once you grant access.",
    ],
    [
      "Can you move a live website?",
      "We stage a copy, test it and agree on a cutover window. Sites that accept orders may need a brief pause for a final data sync.",
    ],
    [
      "Will my email keep working?",
      "We review your mail records before changing DNS and test incoming and outgoing messages after the switch.",
    ],
    [
      "How much will hosting cost?",
      "Traffic, storage, backups and the level of support affect the quote. We separate setup costs from recurring charges.",
    ],
    [
      "Can you manage updates after launch?",
      "We can agree on a maintenance plan covering updates, monitoring, backups and support after handover.",
    ],
  ]),
};
export function rows(content, key) {
  return Array.isArray(content?.[key]) ? content[key] : defaults[key] || [];
}
