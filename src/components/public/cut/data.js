export const cutTabs = {
  cutServices: "Video Services",
  cutPortfolio: "Creative Portfolio",
  cutTools: "Editing Tools",
  cutIndustries: "Industries",
};
export const cutSections = [
  ["monitor", "Raw footage to final masterpiece"],
  ["services", "Video editing services", "cutServices"],
  ["portfolio", "Creative portfolio"],
  ["mix", "Creative capabilities"],
  ["tools", "Tools & technologies", "cutTools"],
  ["industries", "Industries", "cutIndustries"],
  ["process", "Editing process"],
  ["faq", "Frequently asked questions"],
  ["contact", "Final CTA"],
];
export const categories = ["Commercial", "Social Media", "Corporate", "Cinematic", "Motion Graphics"];
const cards = (items) => items.map(([id, title, description]) => ({ id, title, description }));
const defaults = {
  cutServices: cards([
    ["company", "Corporate Video Editing", "Shape interviews and office footage into a clear company story."],
    ["channel", "YouTube Video Editing", "Build a strong opening, pace each chapter and cut to supporting shots."],
    ["reels", "Reels & Shorts Editing", "Turn a single moment into a vertical edit with readable captions."],
    [
      "ads",
      "Promotional & Advertisement Videos",
      "Connect a product benefit to a clear next step in a short spot.",
    ],
    ["product", "Product Video Editing", "Pair close-ups with demonstrations that show the product in use."],
    ["event", "Wedding & Event Video Editing", "Weave vows, speeches and candid moments into a highlight film."],
    ["motion", "Motion Graphics & Animation", "Animate logos, titles and diagrams to explain an idea on screen."],
    ["grade", "Color Grading & Correction", "Match cameras, balance skin tones and create a consistent mood."],
    ["podcast", "Podcast Video Editing", "Sync multiple angles, clean up dialogue and cut shareable clips."],
    [
      "explain",
      "Explainer Video Editing",
      "Sequence demonstrations, voiceover and graphics into a clear walkthrough.",
    ],
  ]),
  cutTools: cards([
    ["adobepremierepro", "Adobe Premiere Pro", "Assembly & editing"],
    ["adobeaftereffects", "Adobe After Effects", "Animation & effects"],
    ["davinciresolve", "DaVinci Resolve", "Color grading"],
    ["adobeaudition", "Adobe Audition", "Dialogue & mixing"],
    ["adobephotoshop", "Adobe Photoshop", "Thumbnails & stills"],
    ["adobeillustrator", "Adobe Illustrator", "Vector artwork"],
  ]),
  cutIndustries: cards([
    ["brand", "Brands & Businesses", "Let customers hear your story from the people who build your products."],
    ["creator", "Content Creators", "Turn long recordings into a series with a recognizable rhythm."],
    ["shop", "E-commerce", "Show scale, texture and use so shoppers know what to expect."],
    ["home", "Real Estate", "Guide buyers through a property in a natural room-to-room sequence."],
    ["education", "Education", "Use chapters and on-screen examples to make tricky steps easy to revisit."],
    ["film", "Entertainment", "Build anticipation with a teaser that keeps the ending a surprise."],
    ["wedding", "Events & Weddings", "Bring out the feeling of the day through speeches and reactions."],
    ["startup", "Startups", "Show investors and early users how your product solves one real problem."],
  ]),
  cutPortfolio: [],
};
export const cutRows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key]);
export const logo = (id) => (defaults.cutTools.some((t) => t.id === id) ? "/cut/" + id + ".svg" : "");
export const capabilities = [
  "Professional transitions",
  "Cinematic color grading",
  "Sound design & audio mixing",
  "Motion graphics",
  "Visual effects",
  "Captions & subtitles",
  "Storytelling & pacing",
  "Background music integration",
];
export const processSteps = [
  ["Project Discussion", "We agree on your audience, style, deliverables and schedule."],
  ["Footage & Asset Collection", "Share footage, logos, references and any music you have rights to use."],
  ["Editing & Assembly", "We choose takes and build a rough cut around the story."],
  ["Color Grading & Sound Design", "We match shots, refine the palette and balance voices, music and effects."],
  ["Client Review & Revisions", "Send time-coded notes so we can refine the agreed cut."],
  ["Final Delivery", "We export and check each approved version for its platform."],
];
export const faq = [
  [
    "What types of videos do you edit?",
    "We edit ads, company films, social clips, product demos, events, podcasts, explainers and long-form YouTube videos.",
  ],
  [
    "Can I provide my own raw footage?",
    "Yes. Send a shareable folder with your original files, brand assets and any notes about key moments.",
  ],
  [
    "Do you create videos for Instagram and YouTube?",
    "Yes. We can plan a landscape edit for YouTube and vertical versions for Reels and Shorts, with separate framing and captions.",
  ],
  [
    "Can you add subtitles and motion graphics?",
    "Yes. We can add captions, animated titles, logo reveals and diagrams. Tell us the languages and formats you need.",
  ],
  [
    "How long does video editing take?",
    "It depends on footage length, graphics and review time. We confirm delivery dates in the project agreement.",
  ],
  [
    "How many revisions are included?",
    "The project agreement specifies the number of rounds. We confirm any extra cost or schedule changes before additional work.",
  ],
  [
    "What video formats do you deliver?",
    "MP4 is a common choice for social and web. We agree on codecs, resolution, aspect ratios and any master files before editing.",
  ],
  [
    "How much does professional video editing cost?",
    "Pricing depends on the raw footage, final duration, graphics, audio work and number of versions. Share your brief for a quote.",
  ],
];
