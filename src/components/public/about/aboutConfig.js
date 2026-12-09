/** About page texts. Edit this file to change the story, services, values and steps. The team comes from the admin page. */
export const ABOUT_VIDEO = "/herovideo.mp4";
export const FOUNDED = 2020;
export const CLIENTS = "1000+";

// Numbers card under the hero. One line per number: "value | label".
// {years} = years since FOUNDED (automatic), {team} = number of people in the Team members tab (automatic).
export const STATS = [
  { value: "1000+", label: "Happy clients" },
  { value: "{years}+", label: "Years of experience" },
  { value: "{team}", label: "Team members" },
  { value: "500+", label: "Projects delivered" },
];

export const STORY = [
  { year: "2020", title: "The Beginning", text: "Started with a vision to help businesses grow digitally." },
  { year: "2021", title: "First Clients", text: "Successfully delivered projects and built our first client base." },
  { year: "2022", title: "Expanding Services", text: "Added web development, branding and IT solutions to our portfolio." },
  { year: "2023", title: "Training & Internship", text: "Launched professional courses and internship programs for students and job seekers." },
  { year: "2024", title: "Growing Globally", text: "Reached 1000+ clients and expanded our presence across industries." },
];

// href is optional: a card without one is not a link.
// tags = comma separated chips, image = picture URL for the card (empty = a brand-colour panel).
export const SERVICES = [
  { title: "Digital Marketing", text: "SEO, social media and ads that bring real leads.", href: "/menu/digital-market", tags: "SEO, Social media, Paid ads" },
  { title: "Web & App Development", text: "Fast, modern websites and mobile apps.", href: "/menu/website", tags: "Websites, Mobile apps, E-commerce" },
  { title: "Branding & Design", text: "Logos, identities and visuals people remember.", tags: "Logo, Brand identity, UI design" },
  { title: "Professional Training", text: "Courses and internships for the next generation.", tags: "Courses, Internships" },
];

export const FAQS = [
  { q: "What services does PIXELGenix offer?", a: "Digital marketing (SEO, social media and ads), web and app development, branding and design, plus professional courses and internships." },
  { q: "How long does a typical project take?", a: "It depends on the scope. A simple business website usually needs a few weeks, larger apps and campaigns take longer. We share a clear timeline before we start." },
  { q: "How is the price decided?", a: "Pricing follows the scope of work: pages, features, content and support. Tell us what you need and we send a clear quote, with no hidden costs." },
  { q: "Do you support us after the launch?", a: "Yes. We stay with you after delivery for fixes, updates, hosting help and ongoing growth work such as SEO and social media." },
  { q: "Do you offer courses and internships?", a: "Yes. We run professional courses and internship programs for students and job seekers. See the Courses and Internship pages for what is open now." },
  { q: "How do I start a project with you?", a: "Open the Contact Us page or send us a message. We reply, learn about your goals, and share the next steps." },
];

export const MISSION = "Empower businesses with technology and digital strategies for sustainable growth, while creating opportunities for individuals to learn, work and succeed.";
export const VISION = "To be a global leader in IT solutions and digital marketing, known for innovation, quality and a positive impact on businesses and communities.";
export const VALUES = ["Integrity & Transparency", "Innovation & Creativity", "Client Success First", "Continuous Learning", "Teamwork & Collaboration"];

export const PROCESS = [
  { title: "Discover", text: "We learn your goals and your audience." },
  { title: "Design", text: "Clear layouts and a look that fits your brand." },
  { title: "Develop", text: "Clean, fast and secure code." },
  { title: "Deliver", text: "Launch, then support and grow with you." },
];

export const teamOf = (items = []) => (Array.isArray(items) ? items : []).filter(member => member?.name);

/** Design Studio text fields hold lists as lines: "a | b | c". These two helpers convert both ways. */
export const toLines = (rows, keys) => rows.map(row => keys.map(key => row[key] || "").join(" | ").replace(/( \| )+$/, "")).join("\n");
export const parseRows = (text, keys, fallback) => {
  const rows = String(text || "").split("\n").map(line => line.split("|").map(part => part.trim())).filter(row => row[0])
    .map(row => Object.fromEntries(keys.map((key, i) => [key, row[i] || ""])));
  return rows.length ? rows : fallback;
};
