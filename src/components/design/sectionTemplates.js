import { makeBlock as B, makeSection as S } from "./designModel";

export const TEMPLATES = [
  { id: "blank", label: "Blank section", desc: "Empty canvas", build: () => S("Blank section") },
  { id: "hero", label: "Hero — text + image", desc: "Headline, text, button and picture", build: () => S("Hero", { columns: 2, paddingY: 100, bg: "soft", valign: "center", stagger: 120, blocks: [
    B("heading", 0, { text: "Design. Develop. Deliver.", level: "h1", size: 60 }), B("text", 0, {}), B("button", 0, { label: "Talk to us" }),
    B("image", 1, {}, "slideLeft")] }) },
  { id: "features", label: "Feature cards", desc: "Centered heading + 3 cards", build: () => S("Features", { stagger: 120, blocks: [
    B("heading", 0, { text: "What we do best", align: "center", size: 42 }), B("text", 0, { align: "center" }), B("cards", 0, {}, "fadeUp")] }) },
  { id: "split", label: "Content + image", desc: "Two columns, text left", build: () => S("Content + image", { columns: 2, valign: "center", stagger: 120, blocks: [
    B("heading", 0, { size: 40 }), B("text", 0, {}), B("button", 0, { variant: "outline", label: "Learn more" }), B("image", 1, {}, "zoomIn")] }) },
  { id: "process", label: "Process steps", desc: "Pill, heading, 3 numbered step cards", build: () => S("Process", { stagger: 120, blocks: [
    B("badge", 0, {}), B("heading", 0, { text: "Our 3-Step Growth Process", align: "center", size: 40 }),
    B("text", 0, { text: "A disciplined, transparent execution cycle designed to systematically grow your business.", align: "center", maxWidth: 640 }), B("steps", 0, {}, "fadeUp")] }) },
  { id: "stats", label: "Stats band", desc: "Dark numbers strip", build: () => S("Stats", { bg: "navy", paddingY: 64, blocks: [B("stats", 0, {}, "fadeUp")] }) },
  { id: "cta", label: "Call to action", desc: "Gradient band with button", build: () => S("Call to action", { bg: "brand", paddingY: 90, stagger: 120, blocks: [
    B("heading", 0, { text: "Ready to start your project?", align: "center", size: 44 }), B("text", 0, { align: "center" }), B("button", 0, { label: "Get in touch", align: "center" })] }) },
];
