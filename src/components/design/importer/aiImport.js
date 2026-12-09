import { request } from "../../../api";
import { aiImportPrompt } from "./designMdGuide";
import { sliceImage } from "./sliceImage";

/** Image (and/or free-form design notes) → design.md text in the importer format, via the server's AI route. */
export async function generateDesignMd({ imageUrl, notes, token }) {
  const { slices, truncated } = imageUrl ? await sliceImage(imageUrl) : { slices: [], truncated: false };
  const prompt = aiImportPrompt({ slices: slices.length, notes });
  const { md } = await request("/admin/design-ai", { method: "POST", token, body: JSON.stringify({ images: slices, prompt }) });
  return { md, truncated };
}
