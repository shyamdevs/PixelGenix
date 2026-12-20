import WebProjectsPage from "../../../src/components/public/webdev/WebProjectsPage";

export async function generateMetadata({ params }) {
  const { type } = await params;
  if (type === "all") return {
    title: "All website projects | PIXELGenix",
    description: "Browse and search static, dynamic and e-commerce websites built by PIXELGenix IT Solutions.",
  };
  const label = { static: "Static", dynamic: "Dynamic", "e-commerce": "E-commerce" }[String(type || "").toLowerCase()] || "Website";
  return { title: `${label} website projects | PIXELGenix`, description: `Browse and search all ${label.toLowerCase()} website projects built by PIXELGenix IT Solutions.` };
}
export default async function WebProjectsRoute({ params }) {
  const { type } = await params;
  return <WebProjectsPage typeSlug={type} />;
}
