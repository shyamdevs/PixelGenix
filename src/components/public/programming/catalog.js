export const tabs = {
  swServices: "Programming Services",
  swSolutions: "What We Can Develop",
  swTools: "Programming Tools",
  swIndustries: "Industries",
  swProjects: "Featured Projects",
};
export const parts = [
  ["services", "Software Programming Services", "swServices"],
  ["solutions", "What We Can Develop", "swSolutions"],
  ["tools", "Programming Technologies & Tools", "swTools"],
  ["workflow", "Our Programming Workflow"],
  ["industries", "Industries We Serve", "swIndustries"],
  ["projects", "Featured Programming Projects", "swProjects"],
  ["faq", "Frequently Asked Questions"],
  ["cta", "Have an Idea? Let's Turn It Into Working Software."],
];
export const icons = [
  "Code",
  "Browser",
  "Desktop",
  "Server",
  "Database",
  "Connect",
  "Team",
  "Cart",
  "Calendar",
  "Invoice",
  "Factory",
  "Hotel",
  "Health",
  "Finance",
  "Education",
  "Property",
  "Logistics",
  "Inventory",
  "Workspace",
  "Dashboard",
];
const defaults = {
  swServices: [
    [
      "Custom Software Programming",
      "Build software around your business rules, approval steps and the way your team works.",
    ],
    [
      "Web Application Programming",
      "Give customers and staff fast, interactive web apps that grow with your audience.",
    ],
    [
      "Desktop Application Development",
      "Create desktop tools for Windows, macOS and Linux with local storage and offline access.",
    ],
    ["Backend Programming", "Run business logic on secure servers with APIs, permissions and background jobs."],
    [
      "Database Programming",
      "Design reliable storage, tune slow queries and organize records for faster reporting.",
    ],
    [
      "Software Integration",
      "Connect your existing apps and third-party platforms so teams enter information once.",
    ],
  ].map(([title, description], i) => ({ title, description, icon: icons[i], id: "svc-" + i })),
  swSolutions: [
    [
      "Custom Business Management Software",
      "Workspace",
      "Route requests through approvals, assign work and track progress from a shared workspace.",
      "Purchase request",
      "Review budget",
      "Approve purchase",
    ],
    [
      "CRM & ERP Systems",
      "Team",
      "Connect customer history with sales, fulfilment and finance.",
      "New enquiry",
      "Prepare quote",
      "Create sales order",
    ],
    [
      "Inventory Management Software",
      "Inventory",
      "Track stock across locations and replenish products before shelves run empty.",
      "Stock below limit",
      "Check suppliers",
      "Place order",
    ],
    [
      "Billing & Accounting Systems",
      "Invoice",
      "Create invoices, track due dates and reconcile payments.",
      "Invoice drafted",
      "Send invoice",
      "Record payment",
    ],
    [
      "Employee Management Software",
      "Team",
      "Handle attendance, leave requests and shift schedules in one place.",
      "Leave requested",
      "Check coverage",
      "Update calendar",
    ],
    [
      "Booking & Reservation Systems",
      "Calendar",
      "Show availability, accept reservations and send timely reminders.",
      "Time selected",
      "Reserve slot",
      "Send reminder",
    ],
    [
      "E-commerce Applications",
      "Cart",
      "Connect your storefront to payments, inventory and dispatch.",
      "Cart submitted",
      "Verify payment",
      "Dispatch order",
    ],
    [
      "Admin Panels & Dashboards",
      "Dashboard",
      "Give each team a role-based view of the metrics and tasks it owns.",
      "New data received",
      "Refresh report",
      "Share summary",
    ],
  ].map(([title, icon, description, ...steps], i) => ({
    id: "solution-" + i,
    title,
    icon,
    description,
    steps: steps.join(", "),
  })),
  swTools: Object.entries({
    "Programming Languages": ["Python", "Java", "JavaScript", "C#", "C++", "PHP"],
    Frontend: ["React.js", "Next.js", "HTML", "CSS"],
    Backend: ["Node.js", "Express.js", "Django", "Laravel"],
    Databases: ["MongoDB", "MySQL", "PostgreSQL"],
    "Mobile Programming": ["Kotlin", "Swift", "Flutter"],
    "Development Tools": ["Git", "GitHub", "Docker", "VS Code"],
  }).flatMap(([category, list]) =>
    list.map((title) => ({
      title,
      category,
      id:
        "lang-" +
        title
          .toLowerCase()
          .replace("#", "sharp")
          .replace("++", "plusplus")
          .replace(/[^a-z]/g, ""),
    })),
  ),
  swIndustries: [
    [
      "Healthcare",
      "Health",
      "Coordinate clinic appointments, staff schedules and patient records with role-based access.",
    ],
    [
      "Banking & Finance",
      "Finance",
      "Route approvals, reconcile transactions and keep an audit trail of account changes.",
    ],
    ["E-commerce & Retail", "Cart", "Sync orders, stock and returns across online and physical stores."],
    ["Education", "Education", "Manage admissions, classes, attendance and progress reports."],
    ["Real Estate", "Property", "Assign enquiries, schedule site visits and follow up with buyers."],
    ["Manufacturing", "Factory", "Plan production runs and monitor material usage and equipment downtime."],
    ["Logistics & Transportation", "Logistics", "Assign drivers, track deliveries and collect proof of receipt."],
    ["Hospitality", "Hotel", "Coordinate reservations, room availability and housekeeping requests."],
  ].map(([title, icon, description], i) => ({ id: "sector-" + i, title, icon, description })),
  swProjects: [
    {
      id: "pg-studio",
      title: "PixelGenix Design Studio",
      category: "Internal project · Content management",
      description:
        "A visual page editor that lets the PixelGenix team arrange content and preview layouts before publishing.",
      tech: "JavaScript, JSX, CSS",
      features: "Drag-and-drop layers, Responsive previews, Reusable code sections",
      result: "Editors can review the same page at desktop, tablet and phone widths in one workspace.",
    },
    {
      id: "pg-motion",
      title: "Data Motion",
      category: "Internal project · Interactive visualization",
      description: "An interactive explanation of how raw business records become a deployed data model.",
      tech: "JavaScript, HTML Canvas, CSS",
      features: "Scroll controls, 3D point projection, Pointer interaction",
      result: "One continuous visualization connects all seven stages and lets visitors jump to any step.",
    },
  ],
};
export const rows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key]);
export const stages = [
  [
    "Requirement Analysis",
    "We define the user, the task and what a successful release must do.",
    "Collect the booking details",
    "const request = {\n  service: 'Consultation',\n  duration: 30\n}",
  ],
  [
    "Technical Planning",
    "We agree on platforms, dependencies and milestones for the first working version.",
    "Plan available slots",
    "const times = [\n  '10:00', '11:30', '14:00'\n]",
  ],
  [
    "Software Architecture",
    "We map the interface, business rules and storage so each part has a clear role.",
    "Connect the scheduler",
    "const calendar = new Calendar()\nconst slots = calendar.open(times)",
  ],
  [
    "Coding & Programming",
    "We build small working features and review the code as we go.",
    "Make a selection",
    "const [time, select] = useState(null)\nreturn <Slots onPick={select} />",
  ],
  [
    "Testing & Debugging",
    "We test expected actions, edge cases and failure paths before release.",
    "Check time conflicts",
    "expect(available).toContain(time)\nexpect(conflicts).toHaveLength(0)",
  ],
  [
    "Deployment",
    "We publish the approved build and check the user journey in its new environment.",
    "Enable reservations",
    "await bookings.create({ time })\nreturn { status: 'confirmed' }",
  ],
  [
    "Maintenance & Optimization",
    "We monitor behavior after release and improve reliability as usage grows.",
    "Keep the calendar current",
    "calendar.on('change', refresh)\nmonitor.track('booking.created')",
  ],
];
export const faq = [
  [
    "What programming languages do you work with?",
    "We work with Python, Java, JavaScript, C#, C++ and PHP, as well as Kotlin and Swift for mobile projects.",
  ],
  [
    "Can you develop completely customized software?",
    "Yes. We map your workflows and business rules, then agree on the screens, integrations and features to build.",
  ],
  [
    "Do you offer desktop and web application programming?",
    "Yes. We can build browser-based applications and desktop software for Windows, macOS and Linux.",
  ],
  [
    "Can you fix bugs in existing software?",
    "Yes. We reproduce the issue, trace its cause and test the fix against the affected workflows.",
  ],
  [
    "Can you integrate APIs with existing applications?",
    "Yes. We review the available APIs and permissions, map the data and test how each system handles updates and errors.",
  ],
  [
    "Do you provide ongoing software maintenance?",
    "Yes. We can agree on a support plan covering bug fixes, updates, performance checks and new features.",
  ],
  [
    "Will I get the complete source code?",
    "We agree on source code ownership, repository access and handover terms before development starts. Third-party components remain subject to their own licenses.",
  ],
];
