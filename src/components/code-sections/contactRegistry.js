// Contact page section for Design Studio. Add, move, hide or duplicate it in Admin > Contact Us > Design Studio and edit its texts in the right panel.
// The "What is it about?" options come from the "What is it about? options" tab of that page; email, phone and address come from footerConfig.js.
import ContactDesk from "../public/contact/ContactDesk";
import ContactHero, { HERO_DEFAULTS } from "../public/contact/ContactHero";
import { CONTACT_DEFAULTS } from "../public/contact/contactConfig";

const text = (key, label) => ({ key, label, type: "text", default: CONTACT_DEFAULTS[key] });
const area = (key, label) => ({ key, label, type: "textarea", default: CONTACT_DEFAULTS[key] });

const heroText = (key, label) => ({ key, label, type: "text", default: HERO_DEFAULTS[key] });

export const CONTACT_SECTIONS = {
  "contact-hero": {
    label: "Contact — 3D handshake hero",
    description: "Full-screen hero with a 3D handshake (three.js) that follows the site theme (light / dark), sharpens from pixels on load and closes again while scrolling. Put it first on the Contact page.",
    file: "src/components/public/contact/ContactHero.jsx",
    component: ContactHero,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      heroText("badge", "Small badge"),
      { key: "title", label: "Heading (one line per row, 2 rows look best)", type: "textarea", default: HERO_DEFAULTS.title },
      { key: "lead", label: "Short text under the heading", type: "textarea", default: HERO_DEFAULTS.lead },
      heroText("primaryLabel", "Main button text (opens email)"),
      heroText("secondaryLabel", "Second button text (scrolls to the form)"),
    ],
  },
  "contact-desk": {
    label: "Contact — Contact desk (form)",
    description: "Heading and contact details on the left, the message form on the right. The “What is it about?” options are managed in the “What is it about? options” tab of this page. Messages arrive in Admin > Messages",
    file: "src/components/public/contact/ContactDesk.jsx",
    component: ContactDesk,
    section: { paddingY: 0, paddingX: 0, maxWidth: 2400 },
    fields: [
      text("badge", "Small badge (like CONTACT US)"),
      area("title", "Heading (one line per row, 2 rows look best)"),
      area("lead", "Short text under the heading"),
      text("topicLabel", "Label above the options list"),
      text("submitLabel", "Send button text"),
      text("note", "Small note next to the button"),
      text("thanksTitle", "Heading shown after the message is sent"),
    ],
  },
};
