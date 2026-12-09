import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
export default async function ServicePage({ params }) {
  const { slug } = await params;
  return <DynamicPageClient slug={slug} />;
}
