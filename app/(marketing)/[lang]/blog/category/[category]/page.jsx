import { notFound } from "next/navigation";
import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getCategories, getCategory, getPosts } from "@/lib/cms.js";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { lang, category } = await params;
  const cat = await getCategory(category, lang);
  if (!cat) return { robots: { index: false } };
  return buildMetadata({ lang, path: `/blog/category/${category}`, title: `${cat.name} — Blog`, description: cat.description || undefined });
}

export default async function Page({ params, searchParams }) {
  const { lang, category } = await params;
  const page = Math.max(1, Number.parseInt((await searchParams).page, 10) || 1);
  const [cat, categories] = await Promise.all([getCategory(category, lang), getCategories(lang)]);
  if (!cat) notFound();
  const { posts, totalPages } = await getPosts(lang, { category, page });
  return (
    <PageTransition>
      <Blog
        posts={posts}
        lang={lang}
        page={page}
        totalPages={totalPages}
        categories={categories}
        activeCategory={category}
        heading={cat.name}
        description={cat.description}
        basePath={`/${lang}/blog/category/${category}`}
        featureFirst={false}
      />
    </PageTransition>
  );
}
