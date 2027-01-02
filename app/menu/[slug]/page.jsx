import { pageSeo } from "../../../src/lib/siteSeo";
import DynamicPageClient from "../../../src/components/public/DynamicPageClient";
export async function generateMetadata({ params }) {
  return pageSeo("menu", (await params).slug);
}
export default async function MenuPage({ params }) {
  const { slug } = await params;
  return <DynamicPageClient slug={slug} />;
}
