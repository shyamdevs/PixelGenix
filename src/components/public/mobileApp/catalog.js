import {
  Smartphone,
  Layers3,
  PenTool,
  Cloud,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Truck,
  MapPin,
  Building2,
} from "lucide-react";
import marks from "./marks";
export const icons = {
  Smartphone,
  Layers3,
  PenTool,
  Cloud,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Truck,
  MapPin,
  Building2,
};
const services = [
  [
    "Smartphone",
    "Native apps",
    "Android & iOS",
    "Build for a specific platform when your app needs deep access to the camera, location or device features.",
    "#1160df",
  ],
  [
    "Layers3",
    "Cross-platform",
    "One product, two stores",
    "Share features across Android and iOS while keeping navigation and gestures familiar on each device.",
    "#008c88",
  ],
  [
    "PenTool",
    "UI & UX design",
    "Test the flow first",
    "Try a clickable prototype before development. See how a new customer signs up, checks out or books an appointment.",
    "#f26427",
  ],
  [
    "Cloud",
    "APIs & backend",
    "Connect the moving parts",
    "Sync the app with your website, inventory, CRM or payment provider so your team can manage it in one place.",
    "#7149cf",
  ],
  [
    "ShieldCheck",
    "App testing",
    "Ready for real devices",
    "Check key journeys across devices, network conditions and screen sizes before preparing store builds.",
    "#16356d",
  ],
  [
    "RefreshCw",
    "Maintenance",
    "Keep your app current",
    "Use crash reports, customer feedback and OS updates to plan fixes and new releases.",
    "#c72c64",
  ],
];
const sectors = [
  [
    "ShoppingBag",
    "Shopping",
    "Order confirmed",
    "Send customers from product discovery to checkout and let them track delivery.",
    "Track order",
    "Your parcel is on the way",
  ],
  [
    "Stethoscope",
    "Healthcare",
    "Visit booked",
    "Let patients choose a time, get a reminder and find their appointment details.",
    "View visit",
    "Tuesday · 10:30 AM",
  ],
  [
    "GraduationCap",
    "Education",
    "Lesson complete",
    "Give learners short lessons, practice quizzes and a clear place to resume.",
    "Next lesson",
    "Chapter 4 · Color theory",
  ],
  [
    "Truck",
    "Logistics",
    "Pickup assigned",
    "Give dispatchers live job updates and drivers a simple way to confirm each handoff.",
    "View route",
    "Jaipur → Ajmer",
  ],
  [
    "MapPin",
    "Travel",
    "Trip saved",
    "Keep schedules, tickets and local guides together for travelers on the move.",
    "Open itinerary",
    "Day 1 · Pink City walk",
  ],
  [
    "Building2",
    "Real estate",
    "Tour scheduled",
    "Help buyers save listings, compare homes and arrange a viewing with an agent.",
    "See property",
    "2 bedrooms · Malviya Nagar",
  ],
];
const faq = [
  [
    "Should I launch on Android, iOS or both?",
    "Start with the devices your customers use. We can compare a single-platform launch with a shared build for both stores.",
  ],
  [
    "Can you connect an app to my existing website?",
    "Yes. We review your APIs and login system, then plan how accounts, orders and content will sync.",
  ],
  [
    "How much will my app cost?",
    "Screens, integrations, offline features and supported devices affect the estimate. Send us the main tasks users need to complete and we’ll scope a first release.",
  ],
  [
    "How long does development take?",
    "After reviewing your requirements, we agree on milestones for the prototype, test build and submission. Store review adds time outside the development schedule.",
  ],
  [
    "Who handles publishing and updates?",
    "We can prepare and submit builds through your developer accounts. Ongoing support, maintenance and ownership of deliverables are agreed before work starts.",
  ],
];

export const appTabs = {
  appServices: "App Services",
  appIndustries: "Industries",
  appTools: "Technology Stack",
  appProjects: "Featured Projects",
  appFaq: "FAQ",
};
const initial = {
  appProjects: [
    [
      "hike",
      "Trailbook",
      "Travel",
      "Find a weekend hike by distance, difficulty and available time.",
      "Flutter, Mapbox, Node.js",
      "Choosing a trail often means switching between maps and reviews. This concept puts route length, elevation and a simple difficulty rating on the same screen. A saved trip keeps the trailhead and meeting point together for offline access.",
    ],
    [
      "pace",
      "Pace Club",
      "Fitness",
      "Track a run and compare splits without losing sight of the route.",
      "Swift, HealthKit, Firebase",
      "Runners need a display they can read at a glance. Large distance figures sit above a progress ring. A single gesture pauses tracking, while a separate confirmation protects the workout from accidental deletion.",
    ],
    [
      "beat",
      "Echo Room",
      "Music",
      "Preview a track, save a playlist and resume on another device.",
      "React Native, Node.js, Redis",
      "A listener exploring a new release needs to keep their queue intact. The concept separates preview playback from the active queue, uses the waveform for seeking and saves the last listening position across devices.",
    ],
  ].map(([concept, title, category, description, tech, study]) => ({
    concept,
    id: "concept-" + concept,
    title,
    category,
    description,
    tech,
    study,
  })),
  appServices: services.map(([icon, title, heading, description, color], i) => ({
    id: "service-" + i,
    icon,
    title,
    heading,
    description,
    color,
  })),
  appIndustries: sectors.map(([icon, title, heading, description, action, result], i) => ({
    id: "industry-" + i,
    icon,
    title,
    heading,
    description,
    action,
    result,
  })),
  appTools: marks.map(([title, , description], i) => ({ id: "tool-" + i, title, description })),
  appFaq: faq.map(([title, description], i) => ({ id: "faq-" + i, title, description })),
};
export const appRows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : initial[key]);
export const toolLogo = (row) =>
  row.image?.url || marks[initial.appTools.findIndex((x) => x.id === row.id)]?.[1] || "";
