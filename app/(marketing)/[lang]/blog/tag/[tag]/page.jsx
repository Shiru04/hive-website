import { notFound } from "next/navigation";
import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getCategories, getPosts } from "@/lib/cms.js";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { lang, tag } = await params;
  const name = decodeURIComponent(tag);
  return { ...buildMetadata({ lang, path: `/blog/tag/${tag}`, title: `#${name} — Blog` }), robots: { index: false, follow: true } };
}

export default async function Page({ params, searchParams }) {
  const { lang, tag } = await params;
  const name = decodeURIComponent(tag).slice(0, 60);
  const page = Math.max(1, Number.parseInt((await searchParams).page, 10) || 1);
  const [{ posts, totalPages }, categories] = await Promise.all([getPosts(lang, { tag: name, page }), getCategories(lang)]);
  if (!posts.length && page === 1) notFound();
  return (
    <PageTransition>
      <Blog posts={posts} lang={lang} page={page} totalPages={totalPages} categories={categories} heading={`#${name}`} description=" " basePath={`/${lang}/blog/tag/${tag}`} featureFirst={false} />
    </PageTransition>
  );
}
