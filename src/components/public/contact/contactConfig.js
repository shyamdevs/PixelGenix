// Default texts and "What is it about?" options of the Contact page.
// The options are managed in Admin > Contact Us > "What is it about? options" (saved as pageContent.contactTopics);
// this list is only used until the first option is added there.
export const DEFAULT_CONTACT_TOPICS = [
  { id: "website", label: "Website design or development" },
  { id: "app", label: "Android or iOS app" },
  { id: "marketing", label: "Digital marketing (SEO, SMM, ads)" },
  { id: "software", label: "Custom software or CRM" },
  { id: "courses", label: "Courses or training" },
  { id: "other", label: "Something else" },
];

export const CONTACT_DEFAULTS = {
  badge: "CONTACT US",
  title: "LET'S BUILD\nSOMETHING GREAT.",
  lead: "Websites, apps, software or digital marketing: tell us about your project and the Pixelgenix team will get back to you.",
  topicLabel: "What is it about?",
  submitLabel: "Send message",
  note: "We only use these details to reply to you.",
  thanksTitle: "THANKS, WE GOT YOUR MESSAGE.",
};

/** The options to show: the ones saved in admin, or the defaults while none are saved. Blank labels are ignored. */
export function topicsOf(pageContent) {
  const saved = (Array.isArray(pageContent?.contactTopics) ? pageContent.contactTopics : [])
    .map((item, index) => ({ id: String(item?.id || `topic-${index}`), label: String(item?.label || "").trim() }))
    .filter(item => item.label);
  return saved.length ? saved : DEFAULT_CONTACT_TOPICS;
}
