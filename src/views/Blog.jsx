import Link from "next/link";
import Image from "next/image";
import JsonLd from "../seo/JsonLd.jsx";
import { formatDate } from "../lib/formatDate.js";
import SubscribeForm from "../components/blog/SubscribeForm.jsx";

const COPY = {
  en: { lead: "Short, practical articles for owners and teams who want to understand what actually moves the needle in digital marketing and operations.", empty: "No articles found.", read: "min read", more: "Read article", all: "All", search: "Search articles…", prev: "Newer", next: "Older", page: "Page", rss: "RSS", results: "Results for", tags: "Popular topics" },
  es: { lead: "Artículos breves y prácticos para dueños y equipos que quieren entender qué mueve de verdad la aguja en marketing digital y operaciones.", empty: "No encontramos artículos.", read: "min de lectura", more: "Leer artículo", all: "Todos", search: "Buscar artículos…", prev: "Más recientes", next: "Anteriores", page: "Página", rss: "RSS", results: "Resultados para", tags: "Temas populares" },
  de: { lead: "Kurze, praxisnahe Artikel für Inhaber und Teams, die verstehen wollen, was im digitalen Marketing und in der Operations wirklich zählt.", empty: "Keine Artikel gefunden.", read: "Min. Lesezeit", more: "Artikel lesen", all: "Alle", search: "Artikel suchen…", prev: "Neuere", next: "Ältere", page: "Seite", rss: "RSS", results: "Ergebnisse für", tags: "Beliebte Themen" },
};

export function PostMeta({ post, lang }) {
  const copy = COPY[lang] || COPY.en;
  return (
    <p className="text-xs text-slate-400">
      {post.author && <span className="text-slate-300">{post.author.name}</span>}
      {post.author && post.publishedAt && <span className="mx-1.5">&bull;</span>}
      {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>}
      {post.readingTime && (
        <>
          <span className="mx-1.5">&bull;</span>
          {post.readingTime} {copy.read}
        </>
      )}
    </p>
  );
}

function Cover({ image, sizes, className = "" }) {
  if (!image?.url) {
    return <div className={`bg-gradient-to-br from-slate-800 via-slate-900 to-hive-yellow/20 ${className}`} aria-hidden="true" />;
  }
  return (
    <Image src={image.url} alt={image.alt || ""} width={image.width || 1200} height={image.height || 675} sizes={sizes} className={`object-cover ${className}`} />
  );
}

/** Post card used in the grid and in "related posts". */
export function PostCard({ post, lang }) {
  const href = `/${lang}/blog/${post.slug}`;
  return (
    <article className="group flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden hover:border-hive-yellow/60 hover:-translate-y-1 transition">
      <Link href={href} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <Cover image={post.coverImage} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.04]" />
      </Link>
      <div className="flex flex-col flex-1 p-5">
        {post.categories?.[0] && (
          <Link href={`/${lang}/blog/category/${post.categories[0].slug}`} className="text-[11px] uppercase tracking-widest text-hive-yellow mb-2 hover:underline">
            {post.categories[0].name}
          </Link>
        )}
        <h2 className="text-lg font-semibold text-slate-50 mb-2 leading-snug">
          <Link href={href} className="hover:text-hive-yellow transition">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="text-sm text-slate-300 mb-4 line-clamp-3">{post.excerpt}</p>}
        <div className="mt-auto">
          <PostMeta post={post} lang={lang} />
        </div>
      </div>
    </article>
  );
}

function pageHref(basePath, page, q) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const s = params.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/**
 * Blog listing: index, category, tag, author and search results.
 * Posts come from Payload (getPosts in src/lib/cms.js).
 */
export default function Blog({
  posts = [],
  lang = "en",
  page = 1,
  totalPages = 1,
  categories = [],
  tags = [],
  activeCategory = null,
  heading = "Blog & Insights",
  description,
  header = null,
  basePath,
  q = "",
  featureFirst = true,
}) {
  const copy = COPY[lang] || COPY.en;
  const base = basePath || `/${lang}/blog`;
  const showFeatured = featureFirst && page === 1 && !q && posts.length > 0;
  const [featured, ...rest] = showFeatured ? posts : [null, ...posts];
  const href = (post) => `/${lang}/blog/${post.slug}`;

  return (
    <>
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${heading} | Hive Media`,
          url: `https://hivemediastop.com${base}`,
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
        {header || (
          <header className="max-w-3xl mb-8">
            <h1 className="text-3xl sm:text-4xl font-semibold mb-3">{heading}</h1>
            <p className="text-base text-slate-300">{description || copy.lead}</p>
          </header>
        )}

        <div className="mb-10 flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between">
          {categories.length > 0 && (
            <nav aria-label="Categories" className="flex flex-wrap gap-2">
              <Link
                href={`/${lang}/blog`}
                className={`rounded-full border px-3 py-1 text-sm transition ${!activeCategory ? "border-hive-yellow text-hive-yellow" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
              >
                {copy.all}
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${lang}/blog/category/${c.slug}`}
                  className={`rounded-full border px-3 py-1 text-sm transition ${activeCategory === c.slug ? "border-hive-yellow text-hive-yellow" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          )}
          <div className="flex items-center gap-3 md:ml-auto">
            <form action={`/${lang}/blog`} role="search" className="flex-1 md:w-72">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder={copy.search}
                aria-label={copy.search}
                className="w-full rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-hive-yellow focus:outline-none"
              />
            </form>
            <a href={`/${lang}/blog/rss.xml`} className="text-xs text-slate-400 hover:text-hive-yellow" title="RSS feed">
              {copy.rss}
            </a>
          </div>
        </div>

        {q && (
          <p className="mb-6 text-sm text-slate-400">
            {copy.results} “<span className="text-slate-200">{q}</span>”
          </p>
        )}

        {posts.length === 0 && <p className="text-sm text-slate-400">{copy.empty}</p>}

        {featured && (
          <article className="group mb-12 grid gap-6 lg:grid-cols-[3fr_2fr] items-center">
            <Link href={href(featured)} className="block overflow-hidden rounded-2xl border border-slate-800">
              <Cover image={featured.coverImage} sizes="(min-width: 1024px) 60vw, 100vw" className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.03]" />
            </Link>
            <div>
              {featured.categories?.[0] && (
                <Link href={`/${lang}/blog/category/${featured.categories[0].slug}`} className="text-xs uppercase tracking-widest text-hive-yellow mb-2 inline-block hover:underline">
                  {featured.categories[0].name}
                </Link>
              )}
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-50 mb-3 leading-tight">
                <Link href={href(featured)} className="hover:text-hive-yellow transition">
                  {featured.title}
                </Link>
              </h2>
              {featured.excerpt && <p className="text-slate-300 mb-4 line-clamp-4">{featured.excerpt}</p>}
              <PostMeta post={featured} lang={lang} />
              <Link href={href(featured)} className="inline-block mt-5 text-sm font-semibold text-hive-yellow hover:underline underline-offset-4">
                {copy.more} &rarr;
              </Link>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <PostCard key={post.slug} post={post} lang={lang} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-4 text-sm">
            {page > 1 ? (
              <Link href={pageHref(base, page - 1, q)} className="rounded-full border border-slate-700 px-4 py-1.5 hover:border-hive-yellow">
                &larr; {copy.prev}
              </Link>
            ) : <span />}
            <span className="text-slate-400">
              {copy.page} {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={pageHref(base, page + 1, q)} className="rounded-full border border-slate-700 px-4 py-1.5 hover:border-hive-yellow">
                {copy.next} &rarr;
              </Link>
            ) : <span />}
          </nav>
        )}

        {tags.length > 0 && (
          <div className="mt-14">
            <h2 className="text-sm uppercase tracking-widest text-slate-400 mb-3">{copy.tags}</h2>
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 20).map(({ tag }) => (
                <Link key={tag} href={`/${lang}/blog/tag/${encodeURIComponent(tag)}`} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300 hover:text-hive-yellow">
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14">
          <SubscribeForm lang={lang} />
        </div>
      </section>
    </>
  );
}
