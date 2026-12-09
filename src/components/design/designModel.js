import { uid } from "../admin/pageBuilder";
import { defaultAnim } from "./animationPresets";

const media = kind => ({ kind, source: "url", url: "" });
const item = extra => ({ id: uid(), ...extra });
export const BLOCK_DEFAULTS = {
  heading: () => ({ text: "Your heading goes here", level: "h2", size: 48, align: "left", weight: 800, color: "" }),
  text: () => ({ text: "Write a short paragraph here. Select this block and edit the text from the right panel.", size: 17, align: "left", color: "", maxWidth: 720 }),
  image: () => ({ media: media("image"), alt: "", radius: 20, height: "auto", fit: "cover", shadow: true, width: 100, align: "center" }),
  video: () => ({ media: media("video"), radius: 20, height: "auto", fit: "cover", width: 100, align: "center" }),
  button: () => ({ label: "Get started", href: "/", variant: "solid", align: "left", newTab: false, fontSize: 14, padX: 24, padY: 12, radius: 12, height: 0, width: 0, fullWidth: false, arrow: true, bg: "", fg: "", hoverBg: "", hoverFg: "" }),
  spacer: () => ({ height: 48 }),
  divider: () => ({}),
  badge: () => ({ text: "HOW WE WORK", align: "center", color: "", bg: "" }),
  steps: () => ({ cols: 3, shape: "square", showTag: true, items: [["01", "FOUNDATION", "Audit & Strategy"], ["02", "EXECUTION", "Campaign Launch"], ["03", "SCALING", "Optimize & Scale"]].map(([number, tag, title]) => item({ number, tag, title, text: "Describe what happens in this step in two or three lines.", color: "" })) }),
  quote: () => ({ text: "A short customer testimonial goes here.", author: "Client name" }),
  cards: () => ({ cols: 3, imgFit: "cover", imgHeight: 176, imgPosition: "center", imgBg: "", imgPad: 0, items: [1, 2, 3].map(n => item({ title: `Feature ${n}`, text: "Short description of this feature.", href: "", media: media("image") })) }),
  code: () => ({ component: "", values: {} }),
  form: () => ({ formName: "Contact form", submitLabel: "Send message", successTitle: "Thank you!", successText: "Your message has been sent. We will get back to you soon.", showLabels: true, cols: 1, radius: 12, btnFull: true, btnAlign: "left", btnBg: "", btnFg: "", fieldBg: "", fieldFg: "", fieldBorder: "", labelColor: "",
    items: [["Full name", "text", "Your name", true, true], ["Email", "email", "you@example.com", true, true], ["Phone", "tel", "+91 …", false, false], ["Message", "textarea", "How can we help you?", true, false]].map(([label, type, placeholder, required, half]) => item({ label, type, placeholder, required, half, options: [] })) }),
  stats: () => ({ countUp: true, countDuration: 2000, items: [["120+", "Projects"], ["8", "Years"], ["60+", "Clients"]].map(([value, label]) => item({ value, label })) }),
};
export const NO_SPACE = { t: 0, r: 0, b: 0, l: 0 };
export const makeBlock = (type, col = 0, props = {}, anim = "fadeUp") => ({ id: uid(), type, col, space: { ...NO_SPACE }, props: { ...BLOCK_DEFAULTS[type](), ...props }, anim: defaultAnim(anim) });
export const makeSection = (name = "Section", over = {}) => ({
  id: uid(), name, enabled: true, columns: 1, gap: 24, paddingY: 80, paddingX: 32, minHeight: 0, maxWidth: 1200, valign: "start", bg: "white",
  customBg: "#ffffff", tone: "dark", bgImage: media("image"), overlay: 40, anim: defaultAnim("none"), stagger: 0, blocks: [], ...over,
});
export const normalizeDesign = design => ({ version: 1, sections: Array.isArray(design?.sections) ? design.sections : [], popups: Array.isArray(design?.popups) ? design.popups : [] });
export const hasDesign = design => Boolean(design?.sections?.some(section => section.enabled !== false));
export const clone = value => JSON.parse(JSON.stringify(value));
