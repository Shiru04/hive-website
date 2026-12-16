import Link from "next/link";
import Image from "next/image";
import JsonLd from "../seo/JsonLd.jsx";
import { formatDate } from "../lib/formatDate.js";

const COPY = {
  en: { lead: "Short, practical articles for owners and teams who want to understand what actually moves the needle in digital marketing and operations.", empty: "No articles published yet. Please check back soon.", read: "min read", more: "Read article" },
  es: { lead: "Artículos breves y prácticos para dueños y equipos que quieren entender qué mueve de verdad la aguja en marketing digital y operaciones.", empty: "Todavía no hay artículos publicados. Vuelve pronto.", read: "min de lectura", more: "Leer artículo" },
  de: { lead: "Kurze, praxisnahe Artikel für Inhaber und Teams, die verstehen wollen, was im digitalen Marketing und in der Operations wirklich zählt.", empty: "Noch keine Artikel veröffentlicht. Schau bald wieder vorbei.", read: "Min. Lesezeit", more: "Artikel lesen" },
};

function Meta({ post, lang, copy }) {
  return (
    <p className="text-xs text-slate-400">
      {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>}
      {post.publishedAt && post.readingTime && <span className="mx-1.5">&bull;</span>}
      {post.readingTime && <span>{post.readingTime} {copy.read}</span>}
    </p>
  );
}

function Cover({ image, sizes, className = "" }) {
  if (!image?.url) {
    return <div className={`bg-gradient-to-br from-slate-800 via-slate-900 to-hive-yellow/20 ${className}`} aria-hidden="true" />;
  }
  return (
    <Image
      src={image.url}
      alt={image.alt || ""}
      width={image.width || 1200}
      height={image.height || 675}
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Blog index. Posts come from Payload CMS (see getPosts in src/lib/cms.js);
 * the newest is featured, the rest go in a card grid.
 */
export default function Blog({ posts = [], lang = "en" }) {
  const copy = COPY[lang] || COPY.en;
  const [featured, ...rest] = posts;
  const href = (post) => `/${lang}/blog/${post.slug}`;

  return (
    <>
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Blog & Insights | Hive Media",
          url: `https://hivemediastop.com/${lang}/blog`,
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `https://hivemediastop.com/${lang}` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `https://hivemediastop.com/${lang}/blog` },
            ],
          },
        }}
      />
      <section className="pt-4 pb-16 max-w-6xl mx-auto">
        <header className="max-w-3xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-semibold mb-3">Blog & Insights</h1>
          <p className="text-base text-slate-300">{copy.lead}</p>
        </header>

        {posts.length === 0 && <p className="text-sm text-slate-400">{copy.empty}</p>}

        {featured && (
          <article className="group mb-12 grid gap-6 lg:grid-cols-[3fr_2fr] items-center">
            <Link href={href(featured)} className="block overflow-hidden rounded-2xl border border-slate-800">
              <Cover
                image={featured.coverImage}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.03]"
              />
            </Link>
            <div>
              {featured.tags?.[0] && (
                <p className="text-xs uppercase tracking-widest text-hive-yellow mb-2">{featured.tags[0]}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-50 mb-3 leading-tight">
                <Link href={href(featured)} className="hover:text-hive-yellow transition">
                  {featured.title}
                </Link>
              </h2>
              {featured.excerpt && <p className="text-slate-300 mb-4 line-clamp-4">{featured.excerpt}</p>}
              <Meta post={featured} lang={lang} copy={copy} />
              <Link href={href(featured)} className="inline-block mt-5 text-sm font-semibold text-hive-yellow hover:underline underline-offset-4">
                {copy.more} &rarr;
              </Link>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden hover:border-hive-yellow/60 hover:-translate-y-1 transition"
              >
                <Link href={href(post)} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
                  <Cover
                    image={post.coverImage}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.04]"
                  />
                </Link>
                <div className="flex flex-col flex-1 p-5">
                  <h2 className="text-lg font-semibold text-slate-50 mb-2 leading-snug">
                    <Link href={href(post)} className="hover:text-hive-yellow transition">
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt && <p className="text-sm text-slate-300 mb-4 line-clamp-3">{post.excerpt}</p>}
                  <div className="mt-auto">
                    <Meta post={post} lang={lang} copy={copy} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
