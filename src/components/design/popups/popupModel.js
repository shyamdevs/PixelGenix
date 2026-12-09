import { uid } from "../../admin/pageBuilder";

export const POPUP_SIZES = [["sm", "Small · 420px"], ["md", "Medium · 640px"], ["lg", "Large · 900px"], ["xl", "Wide · 1180px"], ["full", "Full screen"]];
export const POPUP_WIDTHS = { sm: 420, md: 640, lg: 900, xl: 1180 };

export const makePopup = (name = "New popup") => ({
  id: uid(), name, size: "md", bg: "#ffffff", radius: 24, overlay: 55, showClose: true, closeOnOverlay: true,
  anim: "zoomIn", autoOpen: 0, oncePerSession: true, sections: [],
});
