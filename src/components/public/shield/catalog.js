export const parts = [
  ["services", "Our Cybersecurity Services", "shieldServices"],
  ["network", "Networking Solutions"],
  ["features", "Security Features & Protection Capabilities"],
  ["process", "Our Cybersecurity & Networking Process"],
  ["tools", "Technologies & Security Tools We Use", "shieldTools"],
  ["industries", "Industries We Protect", "shieldIndustries"],
  ["projects", "Featured Projects & Case Studies", "shieldProjects"],
  ["why", "Why Choose Pixelgenix?"],
  ["faq", "Frequently Asked Questions"],
  ["cta", "Let’s secure your next connection."],
];
export const tabs = {
  shieldServices: "Cybersecurity Services",
  shieldTools: "Security Tools",
  shieldIndustries: "Industries",
  shieldProjects: "Case Studies",
};
export const icons = [
  "Risk",
  "Testing",
  "Firewall",
  "Cloud",
  "Backup",
  "Monitoring",
  "Bank",
  "Healthcare",
  "Retail",
  "Education",
  "Manufacturing",
  "Corporate",
  "Government",
];
const make = (prefix, offset, list) =>
  list.map(([title, description], i) => ({ id: prefix + i, title, description, icon: icons[i + offset] }));
const defaults = {
  shieldServices: make("service-", 0, [
    [
      "Security Risk Assessment",
      "Identify weaknesses across your systems, rank risks by business impact and plan which protections to put in place first.",
    ],
    [
      "Vulnerability Assessment & Penetration Testing",
      "Assess applications, systems and networks within an agreed, authorized scope. Get a prioritized report and a plan for retesting fixes.",
    ],
    [
      "Firewall & Endpoint Security",
      "Configure firewalls and device policies to control access across workstations, servers and business networks.",
    ],
    [
      "Cloud Security",
      "Review account permissions, application settings and cloud storage controls to help protect your business data.",
    ],
    [
      "Data Protection & Backup",
      "Plan backups around your recovery needs, establish retention rules and test how to restore critical records.",
    ],
    [
      "Security Monitoring & Incident Response",
      "Review suspicious activity, investigate incidents and coordinate containment, communication and recovery.",
    ],
  ]),
  shieldIndustries: make("sector-", 6, [
    [
      "Banking & Finance",
      "Manage staff access to financial systems and protect sensitive records across branches.",
    ],
    ["Healthcare", "Protect patient information and separate clinical systems from visitor networks."],
    ["E-commerce", "Protect checkout infrastructure, customer accounts and order records."],
    ["Education", "Separate student, faculty and guest access while protecting institutional data."],
    ["Manufacturing", "Plan network boundaries for connected equipment and production systems."],
    ["Corporate Businesses", "Manage office networks, employee devices, servers and remote access."],
    [
      "Government & Public Sector",
      "Define access by responsibility and support reliable infrastructure for public services.",
    ],
  ]),
  shieldProjects: [],
  shieldTools: [],
};
export const samples = Object.entries({
  "Network Infrastructure": ["Cisco", "MikroTik", "Ubiquiti"],
  "Firewall & Security": ["Fortinet", "pfSense"],
  "Network Monitoring": ["Wireshark", "Zabbix"],
  "Endpoint Security": ["Microsoft Defender"],
  "Vulnerability Assessment": ["Nessus", "OpenVAS"],
  "Security Testing": ["Burp Suite", "OWASP ZAP"],
  "Operating Systems": ["Windows Server", "Linux"],
  "Cloud Security": ["AWS", "Azure"],
}).flatMap(([category, names]) =>
  names.map((title) => ({
    id: "brand-" + title.toLowerCase().replace(/[^a-z]/g, ""),
    title,
    category,
    approved: false,
  })),
);
export const rows = (c, k) => (Array.isArray(c?.[k]) ? c[k] : defaults[k] || []);
export const networks = [
  [
    "Network Design & Implementation",
    "Plan equipment, cabling and capacity around your offices, applications and growth.",
  ],
  [
    "LAN & WAN Solutions",
    "Link staff, servers and branch offices so teams can share the resources they need.",
  ],
  [
    "Wi-Fi & Wireless Networking",
    "Plan wireless coverage and set up separate access for staff and visitors.",
  ],
  [
    "Router & Switch Configuration",
    "Organize network traffic and configure devices to keep critical services connected.",
  ],
  ["VPN & Remote Access", "Give distributed teams controlled access to internal applications from off site."],
  [
    "Network Monitoring & Maintenance",
    "Track network health, investigate interruptions and schedule ongoing maintenance.",
  ],
];
export const capabilities = [
  ["Network Threat Detection", "Identify unusual connections for review."],
  ["Malware & Ransomware Protection", "Help prevent harmful software from spreading across devices."],
  ["Intrusion Detection & Prevention", "Flag suspicious access attempts and apply blocking rules."],
  ["Secure User Authentication", "Add identity checks before users enter sensitive applications."],
  ["Access Control Management", "Match permissions to roles and review them when responsibilities change."],
  ["Network Traffic Monitoring", "See traffic patterns and identify capacity issues."],
  ["Data Encryption", "Protect stored information and data moving between systems."],
  ["Security Auditing", "Review configurations, activity records and policy changes."],
  ["Backup & Disaster Recovery", "Test restoration steps and plan the order of recovery."],
];
export const phases = [
  ["Assessment", "Review existing infrastructure, business priorities and risks."],
  ["Planning", "Agree on requirements, system boundaries and responsibilities."],
  ["Design", "Map network connections, access rules and protection measures."],
  ["Implementation", "Configure devices and security controls in planned stages."],
  ["Testing", "Verify connectivity, permissions and recovery procedures."],
  ["Monitoring", "Review service health and investigate changes in activity."],
  ["Maintenance", "Update configurations, tune performance and revisit risks."],
];
export const strengths = [
  "Protection aligned with business priorities",
  "Network architecture tailored to your sites",
  "Proactive risk reviews",
  "Infrastructure designed for continuity",
  "Secure device and network configurations",
  "Room for new teams and locations",
  "Ongoing technical support",
];
export const faq = [
  [
    "What cybersecurity services do you provide?",
    "We offer risk assessments, authorized testing, endpoint and cloud protection, backup planning, monitoring and incident response.",
  ],
  [
    "How can you protect my business from cyber threats?",
    "We start with the systems that matter most to your operations and agree on a mix of access controls, monitoring and recovery plans.",
  ],
  [
    "Do you provide network setup and configuration?",
    "Yes. We design and configure wired, wireless and multi-site networks for your team and locations.",
  ],
  [
    "Can you conduct vulnerability assessments?",
    "Yes. We agree on written authorization, scope and timing before testing and provide a prioritized report afterward.",
  ],
  [
    "Do you provide firewall and VPN configuration?",
    "Yes. We configure firewall policies and remote access around the users, sites and applications you approve.",
  ],
  [
    "Can you secure existing business networks?",
    "We can review your current equipment and propose staged changes that fit your maintenance windows.",
  ],
  [
    "Do you provide network monitoring and maintenance?",
    "Yes. We agree on coverage, escalation contacts, updates and reporting as part of the support plan.",
  ],
  [
    "How can I improve my company’s data security?",
    "Start by identifying your critical records, who needs access and when you last tested a restore. We can help you turn that review into a protection plan.",
  ],
];
