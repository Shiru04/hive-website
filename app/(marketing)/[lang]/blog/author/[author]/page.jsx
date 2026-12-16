import Image from "next/image";
import { notFound } from "next/navigation";
import Blog from "@/views/Blog.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import JsonLd from "@/seo/JsonLd.jsx";
import { getAuthor, getPosts } from "@/lib/cms.js";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { lang, author } = await params;
  const a = await getAuthor(author, lang);
  if (!a) return { robots: { index: false } };
  return buildMetadata({ lang, path: `/blog/author/${author}`, title: `${a.name} — Blog`, description: a.bio?.slice(0, 155) || undefined });
}

export default async function Page({ params, searchParams }) {
  const { lang, author } = await params;
  const a = await getAuthor(author, lang);
  if (!a) notFound();
  const page = Math.max(1, Number.parseInt((await searchParams).page, 10) || 1);
  const { posts, totalPages } = await getPosts(lang, { author, page });
  const links = Object.entries(a.links || {}).filter(([, v]) => v);
  const header = (
    <header className="mb-10 flex flex-col sm:flex-row gap-6 items-start">
      <JsonLd schema={{ "@context": "https://schema.org", "@type": "Person", name: a.name, jobTitle: a.title || undefined, description: a.bio || undefined, image: a.photo?.url, sameAs: links.map(([, v]) => v) }} />
      {a.photo?.url && <Image src={a.photo.url} alt={a.name} width={112} height={112} className="h-28 w-28 rounded-full object-cover border border-slate-700" />}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold text-slate-50">{a.name}</h1>
        {a.title && <p className="text-hive-yellow text-sm mt-1">{a.title}</p>}
        {a.bio && <p className="text-slate-300 mt-3 whitespace-pre-line">{a.bio}</p>}
        {links.length > 0 && (
          <p className="mt-3 flex gap-3 text-sm">
            {links.map(([k, v]) => (
              <a key={k} href={v} target="_blank" rel="noopener noreferrer me" className="text-slate-400 hover:text-hive-yellow capitalize">{k}</a>
            ))}
          </p>
        )}
      </div>
    </header>
  );
  return (
    <PageTransition>
      <Blog posts={posts} lang={lang} page={page} totalPages={totalPages} header={header} heading={a.name} basePath={`/${lang}/blog/author/${author}`} featureFirst={false} />
    </PageTransition>
  );
}
