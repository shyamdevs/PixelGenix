// [key, label, type, sub-fields]  types: text | area | lines | image | list
export const courseSchema = [
  ["Hero", [["tags", "Top tags (one per line)", "lines"], ["highlight", "Highlighted headline"],
    ["steps", "Steps", "list", [["title", "Word (e.g. LEARN)"], ["text", "Text"]]], ["duration", "Duration line"], ["fee", "Course fee ₹"],
    ["certLogos", "Certification logos", "list", [["logo", "Logo", "image"]]]]],
  ["Enroll box", [["batches", "Batch dates (one per line)", "lines"], ["refund", "Refund note"], ["button", "Button text"]]],
  ["Reviews", [["reviewHeading", "Heading"], ["reviews", "Reviews", "list", [["photo", "Photo", "image"], ["name", "Name"], ["title", "Review title"], ["text", "Review", "area"]]]]],
  ["Certificates", [["certHeading", "Heading"], ["certificates", "Certificates", "list", [["title", "Title"], ["image", "Certificate image", "image"]]]]],
  ["Curriculum", [["curriculumNote", "Line under heading"], ["stats", "Stats, e.g. 70 hours of learning (one per line)", "lines"],
    ["curriculum", "Topics", "list", [["title", "Topic"], ["modules", "Modules (one per line)", "lines"], ["project", "Project name"], ["projectInfo", "Project description", "area"]]]]],
  ["FAQ", [["faqs", "Questions", "list", [["q", "Question"], ["a", "Answer", "area"]]]]],
];
export const cardFields = [["image", "Card image", "image"], ["badge", "Badge (e.g. NEW)"], ["subtitle", "Subtitle, e.g. with Placement Assistance"],
  ["points", "Bullet points (one per line)", "lines"],
  ["tools", "Skills and tools (name, icon or both)", "list", [["name", "Skill name"], ["icon", "Icon (optional)", "image"]]],
  ["more", "Text after skills, e.g. & more"], ["cardButton", "Button text (default: Know more)"]];
