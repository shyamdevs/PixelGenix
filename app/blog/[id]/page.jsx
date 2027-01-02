import { articles, publicData, meta } from "../../../src/lib/siteSeo";
import BlogArticle from "../../../src/components/public/BlogArticle";
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const posts = await articles(await publicData("/menu"));
    const post = posts.find((row) => row.id === id);
    if (!post)
      return {
        title: "Article unavailable | PIXELGenix",
        robots: { index: false },
      };
    return meta(
      post.title,
      post.excerpt || post.content,
      "/blog/" + encodeURIComponent(id),
    );
  } catch {
    return { title: "Blog | PIXELGenix" };
  }
}
export default async function BlogPage({ params }) {
  const { id } = await params;
  return <BlogArticle id={id} />;
}
