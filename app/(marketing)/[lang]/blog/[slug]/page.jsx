import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import BlogPost from "@/views/BlogPost.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { findRenamedPost, getPost, getServices } from "@/lib/cms.js";

// Rendered on first request, then cached; publishing in Payload revalidates.
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const post = await getPost(slug, lang, draft);
  if (!post) {
    return { ...buildMetadata({ lang, path: `/blog/${slug}`, title: "Article not found" }), robots: { index: false, follow: false } };
  }
  const metadata = buildMetadata({
    lang,
    path: `/blog/${slug}`,
    title: post.metaTitle,
    description: post.metaDescription,
    ogType: "article",
    ogImage: post.ogImage?.url,
  });
  if (post.publishedAt) metadata.openGraph.publishedTime = post.publishedAt;
  if (post.updatedAt) metadata.openGraph.modifiedTime = post.updatedAt;
  if (post.noindex || draft) metadata.robots = { index: false, follow: true };
  if (post.canonicalUrl) metadata.alternates = { ...metadata.alternates, canonical: post.canonicalUrl };
  return metadata;
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const [post, services] = await Promise.all([getPost(slug, lang, draft), getServices(lang)]);
  if (!post) {
    // Old URL of a renamed post → 308 to the current one.
    const current = draft ? null : await findRenamedPost(slug);
    if (current) permanentRedirect(`/${lang}/blog/${current}`);
    notFound();
  }
  return (
    <PageTransition>
      <BlogPost post={post} lang={lang} services={services} draft={draft} />
    </PageTransition>
  );
}
