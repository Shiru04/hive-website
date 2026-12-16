import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { blogFetch } from "@/lib/hiveBlog.js";

// Blog content lives in the API — render on every request so new posts
// show up without a redeploy.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return buildMetadata({
    lang,
    path: "/blog",
    title: "Blog & Insights",
    description:
      "Hive Media's articles on performance marketing, web development and operations for service-based businesses.",
  });
}

async function fetchPosts() {
  const { res, error } = await blogFetch("/posts?limit=20");
  if (error) return { posts: [], status: "error" };
  try {
    if (!res.ok) throw new Error(`Error fetching blog posts (${res.status})`);
    const data = await res.json();
    return { posts: data.items || [], status: "ready" };
  } catch (err) {
    console.error(err);
    return { posts: [], status: "error" };
  }
}

export default async function Page({ params }) {
  const { lang } = await params;
  const { posts, status } = await fetchPosts();
  return (
    <PageTransition>
      <Blog posts={posts} status={status} lang={lang} />
    </PageTransition>
  );
}
