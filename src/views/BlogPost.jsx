import Link from "next/link";
import Image from "next/image";
import JsonLd from "../seo/JsonLd.jsx";
import { formatDate } from "../lib/formatDate.js";
import PostRichText, { faqSchemaFromContent } from "../components/blog/PostRichText.jsx";

const COPY = {
  en: { back: "Back to blog", read: "min read", draft: "Draft preview — not published" },
  es: { back: "Volver al blog", read: "min de lectura", draft: "Vista previa del borrador — no publicado" },
  de: { back: "Zurück zum Blog", read: "Min. Lesezeit", draft: "Entwurfsvorschau — nicht veröffentlicht" },
};

/**
 * Server-rendered article. The route's page.jsx loads the post from Payload
 * (getPost in src/lib/cms.js) and the services used by in-post widgets.
 */
export default function BlogPost({ post, lang = "en", services = [], draft = false }) {
  const copy = COPY[lang] || COPY.en;
  const url = `https://hivemediastop.com/${lang}/blog/${post.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    url,
    inLanguage: lang,
    author: { "@type": "Organization", name: post.authorName || "Hive Media", url: "https://hivemediastop.com" },
    publisher: {
      "@type": "Organization",
      name: "Hive Media",
      logo: { "@type": "ImageObject", url: "https://hivemediastop.com/logo-hive.png" },
    },
    ...(post.publishedAt && { datePublished: post.publishedAt }),
    ...(post.updatedAt && { dateModified: post.updatedAt }),
    ...(post.coverImage?.url && { image: post.coverImage.url }),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `https://hivemediastop.com/${lang}` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `https://hivemediastop.com/${lang}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  };
  const faqSchema = faqSchemaFromContent(post.content);

  return (
    <>
      <JsonLd schema={articleSchema} />
      {faqSchema && <JsonLd schema={faqSchema} />}
      <article className="pt-4 pb-16">
        {draft && (
          <p className="max-w-3xl mx-auto mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            {copy.draft}
          </p>
        )}
        <header className="max-w-3xl mx-auto">
          <Link href={`/${lang}/blog`} className="text-xs text-slate-400 hover:text-hive-yellow">
            &larr; {copy.back}
          </Link>
          {post.tags?.[0] && (
            <p className="mt-6 text-xs uppercase tracking-widest text-hive-yellow">{post.tags[0]}</p>
          )}
          <h1 className="text-3xl sm:text-5xl font-semibold mt-2 mb-4 leading-tight text-slate-50">{post.title}</h1>
          {post.excerpt && <p className="text-lg text-slate-300 mb-5">{post.excerpt}</p>}
          <p className="text-xs text-slate-400 mb-8">
            <span className="text-slate-200">{post.authorName}</span>
            {post.publishedAt && (
              <>
                <span className="mx-1.5">&bull;</span>
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>
              </>
            )}
            {post.readingTime && (
              <>
                <span className="mx-1.5">&bull;</span>
                {post.readingTime} {copy.read}
              </>
            )}
          </p>
        </header>

        {post.coverImage?.url && (
          <div className="max-w-5xl mx-auto mb-10 overflow-hidden rounded-2xl border border-slate-800">
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt || post.title}
              width={post.coverImage.width || 1600}
              height={post.coverImage.height || 900}
              sizes="(min-width: 1024px) 1024px, 100vw"
              priority
              className="w-full h-auto"
            />
          </div>
        )}

        <div className="max-w-3xl mx-auto text-[17px]">
          <PostRichText data={post.content} lang={lang} services={services} />
        </div>
      </article>
    </>
  );
}
