import BlogArticle from "../../../src/components/public/BlogArticle";

export const metadata = { title: "Blog | PIXELGenix IT Solutions" };

export default async function BlogPage({ params }) {
  const { id } = await params;
  return <BlogArticle id={decodeURIComponent(id)} />;
}
