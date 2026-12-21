import GraphicProjectsClient from "../../../src/components/public/graphic/GraphicProjectsClient";

export const metadata = { title: "Creative Portfolio | PIXELGenix" };

export default async function GraphicProjectsPage({ params }) {
  const { slug } = await params;
  return <GraphicProjectsClient slug={slug} />;
}
