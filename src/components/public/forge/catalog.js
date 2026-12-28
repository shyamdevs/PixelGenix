export const parts = [
  ["story", "ERP Solutions"],
  ["services", "One system for every team.", "forgeModules"],
  ["lab", "What changes when an order grows?"],
  ["industries", "Built around your industry.", "forgeIndustries"],
  ["process", "Your ERP rollout."],
  ["faq", "Frequently asked questions", "forgeFaq"],
  ["cta", "Where does work get stuck?"],
];
export const tabs = { forgeModules: "ERP Modules", forgeIndustries: "ERP Industries", forgeFaq: "ERP FAQs" };
const cards = (key, a) =>
  a.map(([title, description, channel = "Operations"], i) => ({ id: key + i, title, description, channel }));
const defaults = {
  forgeModules: cards("mod", [
    [
      "Sales & CRM",
      "Turn a quotation into an order and keep the customer, price and delivery commitment together.",
      "Sales",
    ],
    ["Inventory", "See stock on hand, reserved units and what’s available across warehouses."],
    [
      "Procurement",
      "Route purchase requests for approval and match received goods to supplier bills.",
      "Purchasing",
    ],
    ["Manufacturing", "Plan materials and capacity, issue work orders and record quality checks."],
    [
      "Finance",
      "Create invoices from dispatch records and match payments to outstanding balances.",
      "Finance",
    ],
    [
      "HR & payroll",
      "Connect attendance, leave approvals and payroll inputs with role-based access.",
      "People",
    ],
  ]),
  forgeIndustries: cards("industry", [
    ["Manufacturing", "Check materials against the bill of materials before releasing a production run."],
    ["Retail", "Reserve stock across stores and reconcile returns with the original sale.", "Sales"],
    ["Distribution", "Group orders by route and record proof of delivery against each shipment."],
    ["Construction", "Track site requisitions, supplier payments and costs by project.", "Purchasing"],
    ["Professional services", "Convert approved project hours into client invoices.", "Finance"],
  ]),
  forgeFaq: cards("faq", [
    [
      "What is ERP software?",
      "Enterprise resource planning software lets teams share records and coordinate tasks such as purchasing, stock control and invoicing.",
    ],
    [
      "Can we start with just one department?",
      "Yes. We can pilot a single workflow, such as order fulfilment, before connecting more teams.",
    ],
    [
      "Can you migrate existing data?",
      "We map fields, clean duplicates and run a trial import. Your team checks record counts and balances before cutover.",
    ],
    [
      "Can ERP connect to our existing tools?",
      "We review the APIs and export formats of your accounting, e-commerce and CRM systems, then agree how each record should sync.",
    ],
    [
      "How long does implementation take?",
      "Timing depends on module scope, data quality, integrations and testing. We estimate each phase after reviewing your workflow.",
    ],
    [
      "What support is available after launch?",
      "We can plan staff training, issue handling, maintenance and further releases around your team’s needs.",
    ],
  ]),
};
export const rows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key] || []);
