/** Template page: how many templates each sidebar menu previews on the "All templates" view before "View all". */
export const TEMPLATE_PREVIEW_COUNT = 4;
export const templatesOf = (templates = [], menuId) => templates.filter(item => item.menuId === menuId);

/** Texts of the "Subscribe to download" pop-up and the plans page. The admin can override every one of them. */
export const DEFAULT_TEMPLATE_SETTINGS = {
  heroTitle: "Website Templates",
  heroText: "Discover our range of fully customizable website templates. Created by web pros, these responsive designs are perfect for building your online presence.",
  popupTitle: "Subscribe to download",
  popupIntro: "Download this template and get your all-in-one website toolkit:",
  popupBullets: ["Unlimited downloads of premium website templates", "Source files and documentation included", "Lifetime commercial license"],
  popupButton: "Choose your plan",
  plansTitle: "Choose your all-in-one template subscription",
  plansSubtitle: "Pick a plan to unlock every template download.",
  licenseText: "Commercial license included with every plan",
};
export const templateSettings = (saved = {}) => {
  const merged = { ...DEFAULT_TEMPLATE_SETTINGS };
  Object.keys(DEFAULT_TEMPLATE_SETTINGS).forEach(key => {
    const value = saved?.[key];
    if (Array.isArray(value) ? value.length : String(value || "").trim()) merged[key] = value;
  });
  return merged;
};
