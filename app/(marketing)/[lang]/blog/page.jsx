import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getPosts } from "@/lib/cms.js";

// Statically rendered; publishing a post in Payload revalidates the site
// (src/payload/revalidate.ts). The hour is only a safety net.
export const revalidate = 3600;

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

export default async function Page({ params }) {
  const { lang } = await params;
  const posts = await getPosts(lang);
  return (
    <PageTransition>
      <Blog posts={posts} lang={lang} />
    </PageTransition>
  );
}
