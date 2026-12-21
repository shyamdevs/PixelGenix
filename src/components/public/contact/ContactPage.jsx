import ContactDesk from "./ContactDesk";
import ContactHero from "./ContactHero";

/** The Contact Us page body: 3D handshake hero + the Brio contact block. Used by DynamicPageClient when the page has no Design Studio design,
 *  and by the Design Studio canvas preview. `pageContent.contactTopics` supplies the "What is it about?" options. */
export default function ContactPage({ pageContent = {}, preview = false }) {
  return <><ContactHero preview={preview} /><ContactDesk pageContent={pageContent} preview={preview} /></>;
}
