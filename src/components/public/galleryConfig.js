/** Gallery categories: the filter buttons on the public gallery page and the category picker in the admin share this list. */
export const GALLERY_CATEGORIES = [
  { id: "awards", label: "Awards" },
  { id: "trainee-interns", label: "Trainee Interns" },
  { id: "events", label: "Events" },
  { id: "our-office", label: "Our Office" },
  { id: "projects", label: "Projects" },
];
export const categoryLabel = id => GALLERY_CATEGORIES.find(category => category.id === id)?.label || "";
/** A page is the gallery page when its id / slug / name contains "gallery". */
export const isGalleryPage = (...parts) => parts.join(" ").toLowerCase().replace(/[^a-z0-9]/g, "").includes("gallery");
