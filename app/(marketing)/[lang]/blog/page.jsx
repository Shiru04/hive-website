import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { after } from "next/server";
import { getCategories, getPosts, getTags, runDueJobs } from "@/lib/cms.js";

// Search and pagination come from the query string, so this renders per
// request. Publishing in Payload also revalidates (src/payload/revalidate.ts).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }) {
  const { lang } = await params;
  const { q, page } = await searchParams;
  const metadata = buildMetadata({
    lang,
    path: "/blog",
    title: "Blog & Insights",
    description:
      "Hive Media's articles on performance marketing, web development and operations for service-based businesses.",
  });
  // Search results and deep pages: keep out of the index, still follow links.
  if (q || Number(page) > 1) metadata.robots = { index: false, follow: true };
  metadata.alternates = { ...metadata.alternates, types: { "application/rss+xml": `/${lang}/blog/rss.xml` } };
  return metadata;
}

export default async function Page({ params, searchParams }) {
  const { lang } = await params;
  const sp = await searchParams;
  // Scheduled posts: publish any that are due, after the response is sent.
  after(runDueJobs);
  const q = String(sp.q || "").slice(0, 100).trim();
  const page = Math.max(1, Number.parseInt(sp.page, 10) || 1);
  const [{ posts, totalPages }, categories, tags] = await Promise.all([
    getPosts(lang, { page, q: q || undefined, featuredFirst: !q }),
    getCategories(lang),
    getTags(),
  ]);
  return (
    <PageTransition>
      <Blog posts={posts} lang={lang} page={page} totalPages={totalPages} categories={categories} tags={tags} q={q} />
    </PageTransition>
  );
}
