import {
  PanelsTopLeft,
  Bot,
  PenTool,
  Clapperboard,
  Smartphone,
  ChartNoAxesCombined,
  CodeXml,
  ContactRound,
  ShieldCheck,
  Headset,
  Cloud,
  Gamepad2,
  Boxes,
  Layers,
  ShoppingBag,
  Search,
  MessageCircle,
} from "lucide-react";
export const parts = [
  ["intro", "What can we build together?"],
  ["goals", "Where do you want to start?"],
  ["directory", "Explore our services."],
  ["story", "One product, from sketch to shipment."],
  ["industries", "Built around your industry."],
  ["process", "How we work together."],
  ["why", "Why PixelGenix?"],
  ["options", "Choose how we work together."],
  ["faq", "Frequently asked questions."],
  ["brief", "Build a project brief."],
  ["contact", "Have a project in mind?"],
];
const list = [
  [
    /ecommerce|onlinestore/,
    ShoppingBag,
    "Build",
    "Launch an online store with product pages, checkout and order tracking.",
  ],
  [
    /webdesign|webdev|websitedev|^website$|webapplication/,
    PanelsTopLeft,
    "Build",
    "From a first landing page to a full online store, give visitors a clear next step.",
  ],
  [
    /aiautomation|artificialintelligence|^ai$/,
    Bot,
    "Automate",
    "Connect enquiries, replies and follow-ups so your team spends less time copying data.",
  ],
  [
    /graphic|branding|uiux/,
    PenTool,
    "Create",
    "Bring your brand to life across logos, packaging and social campaigns.",
  ],
  [
    /video|postediting/,
    Clapperboard,
    "Create",
    "Turn raw footage into a polished film, product demo or short-form story.",
  ],
  [
    /mobileapp|appdev|android|iosapp/,
    Smartphone,
    "Build",
    "Design and build mobile experiences for customers and teams on iOS and Android.",
  ],
  [
    /data|analytics/,
    ChartNoAxesCombined,
    "Automate",
    "Turn business records into dashboards, forecasts and practical decisions.",
  ],
  [
    /erp|enterprise/,
    Boxes,
    "Automate",
    "Connect purchasing, inventory, production and finance around the same orders.",
  ],
  [
    /crm|customerrelationship/,
    ContactRound,
    "Automate",
    "Give sales and support a shared view of contacts, deals and conversations.",
  ],
  [
    /cyber|network|security/,
    ShieldCheck,
    "Protect",
    "Plan reliable networks and protect the systems your business runs on.",
  ],
  [
    /ivr|whats|voicemsg|voicemessage/,
    Headset,
    "Connect",
    "Route calls and coordinate customer updates through voice and messaging.",
  ],
  [
    /cloud|hosting|domain/,
    Cloud,
    "Protect",
    "Bring your site online with domain setup, hosting, backups and ongoing support.",
  ],
  [
    /game|gaming/,
    Gamepad2,
    "Build",
    "Prototype a playable idea, shape its world and release it across devices.",
  ],
  [
    /software|programming/,
    CodeXml,
    "Build",
    "Replace a manual workflow with a custom application built around your team.",
  ],
  [
    /seo|searchengine/,
    Search,
    "Connect",
    "Help customers discover your website through search.",
  ],
  [
    /marketing|socialmedia/,
    MessageCircle,
    "Connect",
    "Plan campaigns that bring your brand closer to its audience.",
  ],
];
export function services(children = []) {
  return children
    .filter((c) => c.enabled !== false && c.label)
    .map((c, i) => {
      const slug =
        c.slug ||
        c.label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const match = [c.label, slug, c.id]
        .map((v) =>
          String(v)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, ""),
        )
        .map((s) => list.find(([re]) => re.test(s)))
        .find(Boolean);
      const [, Icon, type, description] = match || [
        null,
        Layers,
        "More",
        "Explore how PixelGenix can help with " + c.label + ".",
      ];
      return {
        name: c.label,
        href: /^\/services\//.test(c.href)
          ? c.href
          : "/services/" + encodeURIComponent(slug),
        Icon,
        type,
        description,
        id: c.id || slug,
        n: String(i + 1).padStart(2, "0"),
      };
    });
}
