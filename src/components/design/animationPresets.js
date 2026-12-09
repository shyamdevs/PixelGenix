export const ENTRANCE = [
  ["none", "None"], ["fadeIn", "Fade in"], ["fadeUp", "Fade up"], ["fadeDown", "Fade down"],
  ["slideLeft", "Slide in from right"], ["slideRight", "Slide in from left"], ["zoomIn", "Zoom in"],
  ["blurIn", "Blur in"], ["flipUp", "Flip up"], ["wipe", "Wipe reveal"], ["pullDown", "Pull down (menu style)"],
];
// fadeUp / fadeDown / pullDown reuse the keyframes that already shipped in animations.css.
const KEYFRAMES = {
  fadeIn: "dsFadeIn", fadeUp: "adminContentIn", fadeDown: "mobileReveal", slideLeft: "dsSlideLeft", slideRight: "dsSlideRight",
  zoomIn: "dsZoomIn", blurIn: "dsBlurIn", flipUp: "dsFlipUp", wipe: "dsRevealMask", pullDown: "pullDown",
};
export const HOVER = [["none", "None"], ["lift", "Lift up"], ["scale", "Scale up"], ["glow", "Cyan glow"]];
export const EASINGS = [["cubic-bezier(.22,1,.36,1)", "Soft spring"], ["ease-out", "Smooth out"], ["ease-in-out", "Ease in-out"], ["linear", "Linear"]];
export const keyframeFor = preset => KEYFRAMES[preset];
export const defaultAnim = (preset = "none") => ({ preset, duration: 700, delay: 0, easing: EASINGS[0][0], trigger: "scroll", once: true, hover: "none", hoverBg: "", hoverFg: "" });
