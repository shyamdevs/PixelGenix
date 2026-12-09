"use client";
import { useState } from "react";
import { makeBlock, makeSection, normalizeDesign } from "../designModel";
import { generateDesignMd } from "./aiImport";
import { parseDesignMd } from "./parseDesignMd";

const FALLBACK = " You can also click “Copy AI prompt”, paste it in Claude with your image, and paste the answer into design.md.";

/** Import buttons: use the design.md as it is, or build it with AI when it is missing / not in the importer format. */
export default function useImportActions({ item, token, md, image, setMd, onContentChange, onImported }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  async function generate() {
    setBusy(true); setError(""); setInfo("");
    try {
      const { md: text, truncated } = await generateDesignMd({ imageUrl: image.url, notes: md, token });
      setMd(text);
      setInfo(truncated ? "Generated from the top part of the image (it is very tall). Check the result." : "design.md generated from your design. Check the preview, then import.");
      return text;
    } catch (failure) { setError(failure.message + FALLBACK); return ""; }
    finally { setBusy(false); }
  }
  async function run(mode) {
    let sections = parseDesignMd(md).sections;
    if (!sections.length) {
      const text = await generate();
      sections = text ? parseDesignMd(text).sections : [];
      if (text && !sections.length) setError("The AI answer could not be turned into sections. Try again." + FALLBACK);
    }
    if (!sections.length) return;
    const current = normalizeDesign(item.pageContent?.design);
    if (mode === "replace" && current.sections.length && !window.confirm("Replace the current Design Studio page with this design?")) return;
    onContentChange({ design: { ...current, sections: mode === "replace" ? sections : [...current.sections, ...sections] } });
    onImported();
  }
  function insertPicture() {
    const section = makeSection("Design image", { paddingX: 0, paddingY: 0, maxWidth: 2400, blocks: [makeBlock("image", 0, { media: { ...image, kind: "image" }, radius: 0, shadow: false, width: 100 }, "none")] });
    const current = normalizeDesign(item.pageContent?.design);
    onContentChange({ design: { ...current, sections: [...current.sections, section] } });
    onImported();
  }
  return { busy, error, info, generate, run, insertPicture };
}
