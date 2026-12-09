// About page sections for Design Studio. Each one is a normal code section: add, move, hide or duplicate it in
// Admin > About Us > Design Studio, and edit its texts in the right panel. The team comes from the "Team members" tab.
import AboutHero, { STATS_DEFAULT } from "../public/about/AboutHero";
import AboutStory, { STORY_DEFAULT } from "../public/about/AboutStory";
import TeamExpand from "../public/about/TeamExpand";
import AboutFounder from "../public/about/AboutFounder";
import AboutBlogs from "../public/about/AboutBlogs";
import AboutReviews from "../public/about/AboutReviews";
import AboutFaq, { FAQ_DEFAULT } from "../public/about/AboutFaq";
import { AboutCta, AboutProcess, AboutServices, AboutValues, PROCESS_DEFAULT, SERVICES_DEFAULT, VALUES_DEFAULT } from "../public/about/AboutBlocks";
import { FOUNDED, MISSION, VISION } from "../public/about/aboutConfig";
import { FOOTER } from "../footerConfig";

const FILE = "src/components/public/about/";
const text = (key, label, def) => ({ key, label, type: "text", default: def });
const area = (key, label, def) => ({ key, label, type: "textarea", default: def });
const lines = hint => `One per line: ${hint}`;
const def = (label, description, file, component, fields) => ({ label, description, file: FILE + file, component, section: { paddingY: 0, paddingX: 0, maxWidth: 2400 }, fields });

export const ABOUT_SECTIONS = {
  "about-hero": def("About — Video hero & numbers", "Full-width video with no text on it, and the numbers card under it", "AboutHero.jsx", AboutHero, [
    { key: "video", label: "Hero video (empty = /herovideo.mp4)", type: "media", default: { kind: "video", source: "url", url: "" } },
    { key: "overlay", label: "Dark overlay on the video (0-90)", type: "number", default: 35 },
    text("heading", "Hidden page heading (for search engines)", "About Pixelgenix"),
    area("stats", "Numbers card (value | label, one per line). {years} and {team} fill in automatically. Add or remove lines freely", STATS_DEFAULT),
    { key: "founded", label: "Year founded (used by {years}; e.g. 2020 → 6 years)", type: "number", min: 2000, max: 2035, default: FOUNDED },
  ]),
  "about-story": def("About — Our story (wavy scroll timeline)", "Heading and intro, then a pinned horizontal timeline on a wavy ribbon in the logo colours. Pictures, years, titles and texts come from the “Our story” tab of this page", "AboutStory.jsx", AboutStory, [
    text("eyebrow", "Small label", "OUR STORY"), text("title", "Heading", "Our story so far"),
    area("intro", "Short intro under the heading (empty = none)", "From one small idea to a growing team of designers, developers and marketers: here is how we got here."),
    text("scrollLabel", "Left button text", "Scroll"), text("skipLabel", "Right button text (jumps past the timeline)", "Skip"),
    area("milestones", "Fallback milestones (year | title | text | picture URL). Used only until you add some in the “Our story” tab", STORY_DEFAULT),
  ]),
  "about-services": def("About — What we do", "Big heading and one large card per service. The cards stack as the visitor scrolls", "AboutBlocks.jsx", AboutServices, [
    text("title", "Big heading (use 2+ words, it breaks over two lines)", "WHAT WE DO"), text("subtitle", "Small line under the heading", "Everything your brand needs online"),
    text("buttonLabel", "Default button text (a card can set its own in the “What we do” tab)", "Find out more"),
    area("services", "Fallback cards (title | text | link | tags | image URL). Used only until you add services in the “What we do” tab of this page", SERVICES_DEFAULT),
  ]),
  "about-values": def("About — Mission, vision & values", "Dark band with mission, vision and value chips", "AboutBlocks.jsx", AboutValues, [
    area("mission", "Mission", MISSION), area("vision", "Vision", VISION), area("values", "Values (" + lines("one value") + ")", VALUES_DEFAULT),
  ]),
  "about-founder": def("About — Founder hero (from admin)", "Full-width hero like the reference video: background picture, a big word behind the founder, the founder's picture in front, and the name, role, description and button at the bottom left. Everything is edited in the “Founder” tab of this page; the fields on the right are only a fallback for what is left empty there", "AboutFounder.jsx", AboutFounder, [
    text("heading", "Small label above the section (like “OUR TEAM”)", "OUR FOUNDER"),
    text("title", "Title under that label", "The person behind the vision"),
    { key: "autoplay", label: "Seconds between founders (0 = no automatic slide)", type: "number", min: 0, max: 30, default: 6 },
    { key: "cutout", label: "Remove the white background of the founder picture", type: "checkbox", default: true },
    text("label", "Small label (above the name)", "FOUNDER"),
    text("name", "Founder name (fallback: use the “Founder” tab)", ""),
    text("role", "Role (fallback)", ""),
    area("bio", "Short description (fallback)", ""),
    text("backText", "Big word behind the founder's picture", "FOUNDER"),
    { key: "backTextColor", label: "Colour of the big word", type: "color", default: "#ffffff" },
    { key: "backTextOpacity", label: "Visibility of the big word (10-100)", type: "number", min: 10, max: 100, default: 95 },
    { key: "bgImage", label: "Background picture", type: "media", default: { kind: "image", source: "url", url: "" } },
    { key: "personImage", label: "Founder picture (PNG with transparent background looks best)", type: "media", default: { kind: "image", source: "url", url: "" } },
    { key: "overlay", label: "Dark overlay on the background (0-90)", type: "number", min: 0, max: 90, default: 35 },
    text("buttonLabel", "Button text (empty = no button)", ""),
    text("buttonHref", "Button link", ""),
  ]),
  "about-team": def("About — Our team (from admin)", "One team card (PixelGenix logo, name, role, photo and description) whose photo slides by itself; a click on the photo opens the member. People are added in the Team members tab of this page", "TeamExpand.jsx", TeamExpand, [
    text("eyebrow", "Small label", "OUR TEAM"), text("title", "Heading", "The people behind the work"),
    { key: "autoplay", label: "Seconds between members (0 = no automatic slide)", type: "number", min: 0, max: 30, default: 2 },
  ]),
  "about-process": def("About — How we work", "Four numbered steps", "AboutBlocks.jsx", AboutProcess, [
    text("eyebrow", "Small label", "HOW WE WORK"), text("title", "Heading", "Four steps from idea to launch"),
    area("steps", "Steps (title | text)", PROCESS_DEFAULT),
  ]),
  "about-cta": def("About — Final call to action", "Gradient banner with one button", "AboutBlocks.jsx", AboutCta, [
    text("title", "Heading", "Ready to grow with us?"), area("text", "Text", FOOTER.cta.text),
    text("buttonLabel", "Button text", FOOTER.cta.label), text("buttonHref", "Button link", `mailto:${FOOTER.contact.email}`),
  ]),
  "about-reviews": def("About — Client reviews", "Dark band: heading on the left and a looping stack of review cards on the right. Reviews are added in the “Reviews” tab of this page. The cards open like a fan on every page load", "AboutReviews.jsx", AboutReviews, [
    text("title", "Heading (2+ words, it breaks over two lines)", "What our clients say"),
    text("buttonLabel", "Default button text (a review can set its own in the “Reviews” tab)", "View project"),
    { key: "autoplay", label: "Seconds between reviews (0 = no automatic loop)", type: "number", min: 0, max: 30, default: 6 },
  ]),
  "about-blogs": def("About — Latest articles", "The 4 newest blogs from the Blogs page, 2 per row. A click opens the blog in the same book reader as the Blogs page", "AboutBlogs.jsx", AboutBlogs, [
    text("title", "Heading", "Latest articles"), text("buttonLabel", "Button text", "View our blog"),
    text("buttonHref", "Button link (empty = your Blogs page)", ""),
    { key: "count", label: "How many blogs to show", type: "number", min: 2, max: 8, default: 4 },
  ]),
  "about-faq": def("About — FAQ", "Six questions in two columns, just above the footer", "AboutFaq.jsx", AboutFaq, [
    text("eyebrow", "Small label", "FAQ"), text("title", "Heading", "Questions people ask us"),
    area("faqs", "Questions (question | answer, one per line)", FAQ_DEFAULT),
  ]),
};