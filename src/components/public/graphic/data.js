export const graphicTabs = {
  gdServices: "Design Services",
  gdPortfolio: "Creative Portfolio",
  gdIndustries: "Industries",
  gdTools: "Design Tools",
};
export const categories = ["Branding", "Social Media", "Print Design", "Packaging", "Digital Creatives"];
export const graphicSections = [
  ["why", "Why good design matters"],
  ["services", "Graphic design services"],
  ["portfolio", "Creative portfolio"],
  ["process", "Design process"],
  ["industries", "Industries"],
  ["tools", "Design tools"],
  ["choose", "Why PixelGenix"],
  ["faq", "FAQs"],
  ["start", "Start a project"],
];
const rows = (list) => list.map(([id, title, description]) => ({ id, title, description }));
export const defaults = {
  gdServices: rows([
    [
      "brand",
      "Logo Design & Branding",
      "A distinct logo, colour palette, type system and guidelines your whole team can use.",
    ],
    ["social", "Social Media Design", "Campaigns adapted to Instagram posts, stories, banners and promotions."],
    ["print", "Poster & Flyer Design", "Event posters, flyers and ads that put the key message first."],
    [
      "pack",
      "Packaging Design",
      "Labels, boxes and product presentations designed for shelves and online stores.",
    ],
    [
      "book",
      "Brochure & Business Profiles",
      "Company profiles, catalogues, brochures and presentations with a clear reading order.",
    ],
    [
      "ads",
      "Digital Ad Creatives",
      "Google Ads banners, web graphics and campaign variants for different placements.",
    ],
    [
      "video",
      "YouTube Thumbnails",
      "Readable titles, expressive thumbnails and a consistent visual style for your channel.",
    ],
    [
      "paper",
      "Business Stationery",
      "Business cards, letterheads, envelopes and stationery that belong together.",
    ],
  ]),
  gdPortfolio: [],
  gdIndustries: rows([
    ["retail", "E-commerce & Retail", "Product listings, sale banners and in-store signage."],
    ["food", "Food & Restaurants", "Menus, takeaway packaging and seasonal offers."],
    ["realty", "Real Estate", "Property brochures, site boards and launch campaigns."],
    ["health", "Healthcare", "Patient guides, clinic signage and service information."],
    ["edu", "Education", "Prospectuses, course graphics and admissions campaigns."],
    ["tech", "Technology & IT", "Product explainers, pitch decks and launch graphics."],
    ["style", "Fashion & Lifestyle", "Lookbooks, hang tags and collection campaigns."],
    ["travel", "Travel & Hospitality", "Destination guides, itineraries and hotel collateral."],
  ]),
  gdTools: rows([
    ["adobephotoshop", "Adobe Photoshop", "Image editing and creative compositions"],
    ["adobeillustrator", "Adobe Illustrator", "Vector graphics and logos"],
    ["adobeindesign", "Adobe InDesign", "Brochures and publications"],
    ["figma", "Figma", "Digital graphics and interface design"],
    ["canva", "Canva", "Marketing and social media creatives"],
  ]),
};
export const getRows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key]);
export const toolLogo = (id) => (defaults.gdTools.some((x) => x.id === id) ? "/graphic/" + id + ".svg" : "");
export const reasons = [
  [
    "Make your brand recognizable",
    "A consistent mark, colour and typeface help customers recognize you from a single post or a shop sign.",
  ],
  [
    "Make a strong first impression",
    "Your packaging or profile might be the first thing someone sees. Give them a clear sense of what you offer.",
  ],
  ["Make the message clear", "Size, contrast and spacing guide the eye from the headline to the next action."],
  [
    "Build customer trust",
    "Matching details across your website, proposals and invoices reassure people they’re dealing with the same team.",
  ],
  [
    "Stand out from competitors",
    "A distinctive visual style gives customers a reason to remember you when similar products sit side by side.",
  ],
];
export const processSteps = [
  ["Understanding Your Brand", "We learn about your business, your audience and where the design will appear."],
  [
    "Research & Concept Development",
    "We review your market and explore type, colour and composition through initial concepts.",
  ],
  ["Creative Design", "We develop the chosen direction and show how it works in real layouts."],
  ["Feedback & Refinement", "We gather your feedback and refine the details together."],
  ["Final Delivery", "We prepare approved artwork for the agreed print and digital formats."],
];
export const strengths = [
  ["Made for your brand", "We start with your audience and brief."],
  ["A consistent visual identity", "Your colours and typography carry across every touchpoint."],
  ["Fresh creative ideas", "We explore new directions with a clear purpose."],
  ["Attention to detail", "We check alignment, spacing and legibility at final size."],
  ["Multiple formats", "We prepare files for the channels you use."],
  ["Clear communication", "You know what to review, when to respond and who to contact."],
];
export const faqs = [
  [
    "What graphic design services do you offer?",
    "We design logos, brand systems, social posts, print materials, packaging, digital ads, thumbnails and business stationery.",
  ],
  [
    "Can you create a complete brand identity?",
    "Yes. We can build a logo system, colour palette, typography and usage guide, with examples for print and digital use.",
  ],
  [
    "How long does a graphic design project take?",
    "A single flyer usually takes less time than a full identity. We confirm milestones once we know the deliverables and review schedule.",
  ],
  [
    "Will I receive editable source files?",
    "Tell us which software you use. We’ll confirm the editable files included in the proposal and flag any separate font or image licences.",
  ],
  [
    "Can you redesign my existing logo?",
    "Yes. Share your current files and what customers already recognize so we can decide what to preserve.",
  ],
  ["Do you provide revisions?", "Yes. The proposal sets out review rounds and how we handle additional changes."],
  [
    "What file formats do you deliver?",
    "Depending on the project, deliverables can include PNG, JPG, SVG, print-ready PDF and agreed editable files.",
  ],
  [
    "How can I start a graphic design project?",
    "Send your goals, audience, deadline and any existing brand assets through the contact form. We’ll use them to scope the work.",
  ],
];
