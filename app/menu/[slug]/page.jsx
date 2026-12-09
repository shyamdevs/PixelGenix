import DynamicPageClient from "../../../src/components/public/DynamicPageClient";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const normalized = String(slug || "").toLowerCase();
  if (["digital-market", "digital-marketing"].includes(normalized)) {
    return {
      title: "360° Digital Marketing Services | PIXELGenix",
      description: "Explore SEO, social media, paid advertising, creative content and integrated digital marketing services from PIXELGenix IT Solutions.",
    };
  }
  return { title: "PIXELGenix | IT Solutions" };
}
export default async function MenuPage({ params }) {
  const { slug } = await params;
  return <DynamicPageClient slug={slug} />;
}
