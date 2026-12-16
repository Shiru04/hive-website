import Link from "next/link";
import Image from "next/image";
import JsonLd from "../seo/JsonLd.jsx";
import { formatDate } from "../lib/formatDate.js";
import PostRichText, { faqSchemaFromContent } from "../components/blog/PostRichText.jsx";
import PostActions from "../components/blog/PostActions.jsx";
import CommentForm, { ReplyButton } from "../components/blog/CommentForm.jsx";
import SubscribeForm from "../components/blog/SubscribeForm.jsx";
import { PostCard } from "./Blog.jsx";

const COPY = {
  en: { back: "Back to blog", read: "min read", draft: "Draft preview — not published", related: "Keep reading", comments: "Comments", noComments: "Be the first to comment.", team: "Hive Media", about: "About the author", more: "More articles" },
  es: { back: "Volver al blog", read: "min de lectura", draft: "Vista previa del borrador — no publicado", related: "Sigue leyendo", comments: "Comentarios", noComments: "Sé el primero en comentar.", team: "Hive Media", about: "Sobre el autor", more: "Más artículos" },
  de: { back: "Zurück zum Blog", read: "Min. Lesezeit", draft: "Entwurfsvorschau — nicht veröffentlicht", related: "Weiterlesen", comments: "Kommentare", noComments: "Schreib den ersten Kommentar.", team: "Hive Media", about: "Über den Autor", more: "Weitere Artikel" },
};

function Comment({ c, replies, postId, lang }) {
  return (
    <li className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
      <p className="text-sm">
        <span className="font-semibold text-slate-100">{c.authorName}</span>
        {c.isTeamReply && <span className="ml-2 rounded-full bg-hive-yellow/15 px-2 py-0.5 text-[10px] text-hive-yellow">Hive Media</span>}
        <time className="ml-2 text-xs text-slate-500" dateTime={c.createdAt}>{formatDate(c.createdAt, lang)}</time>
      </p>
      <p className="mt-2 text-slate-300 whitespace-pre-line">{c.body}</p>
      <div className="mt-2">
        <ReplyButton postId={postId} parentId={c.id} lang={lang} />
      </div>
      {replies.length > 0 && (
        <ul className="mt-4 space-y-3 border-l border-slate-800 pl-4">
          {replies.map((r) => (
            <Comment key={r.id} c={r} replies={[]} postId={postId} lang={lang} />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Server-rendered article. The route's page.jsx loads the post from Payload
 * (getPost in src/lib/cms.js) and the services used by in-post widgets.
 */
export default function BlogPost({ post, lang = "en", services = [], draft = false }) {
  const copy = COPY[lang] || COPY.en;
  const url = `https://hivemediastop.com/${lang}/blog/${post.slug}`;
  const author = post.author;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    url,
    mainEntityOfPage: url,
    inLanguage: lang,
    author: author
      ? { "@type": "Person", name: author.name, url: `https://hivemediastop.com/${lang}/blog/author/${author.slug}` }
      : { "@type": "Organization", name: "Hive Media", url: "https://hivemediastop.com" },
    publisher: {
      "@type": "Organization",
      name: "Hive Media",
      logo: { "@type": "ImageObject", url: "https://hivemediastop.com/logo-hive.png" },
    },
    ...(post.publishedAt && { datePublished: post.publishedAt }),
    ...(post.updatedAt && { dateModified: post.updatedAt }),
    ...(post.coverImage?.url && { image: post.coverImage.url }),
    ...(post.categories?.length && { articleSection: post.categories.map((c) => c.name) }),
    ...(post.tags?.length && { keywords: post.tags.join(", ") }),
    ...(post.comments?.length && { commentCount: post.comments.length }),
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
  const topLevel = (post.comments || []).filter((c) => !c.parentId);
  const repliesOf = (id) => (post.comments || []).filter((c) => c.parentId === id);

  return (
    <>
      <JsonLd schema={articleSchema} />
      {faqSchema && <JsonLd schema={faqSchema} />}
      <article className="pt-4 pb-10">
        {draft && (
          <p className="max-w-3xl mx-auto mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            {copy.draft}
          </p>
        )}
        <header className="max-w-3xl mx-auto">
          <Link href={`/${lang}/blog`} className="text-xs text-slate-400 hover:text-hive-yellow">
            &larr; {copy.back}
          </Link>
          {post.categories?.length > 0 && (
            <p className="mt-6 flex flex-wrap gap-3">
              {post.categories.map((c) => (
                <Link key={c.slug} href={`/${lang}/blog/category/${c.slug}`} className="text-xs uppercase tracking-widest text-hive-yellow hover:underline">
                  {c.name}
                </Link>
              ))}
            </p>
          )}
          <h1 className="text-3xl sm:text-5xl font-semibold mt-2 mb-4 leading-tight text-slate-50">{post.title}</h1>
          {post.excerpt && <p className="text-lg text-slate-300 mb-5">{post.excerpt}</p>}
          <div className="flex items-center gap-3 mb-8">
            {author?.photo?.url && (
              <Image src={author.photo.url} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
            )}
            <p className="text-xs text-slate-400">
              {author ? (
                <Link href={`/${lang}/blog/author/${author.slug}`} className="text-slate-200 hover:text-hive-yellow">
                  {author.name}
                </Link>
              ) : (
                <span className="text-slate-200">{copy.team}</span>
              )}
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
          </div>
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
          <PostRichText data={post.content} lang={lang} services={services} postId={post.id} />

          {post.tags?.length > 0 && (
            <p className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link key={t} href={`/${lang}/blog/tag/${encodeURIComponent(t)}`} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300 hover:text-hive-yellow">
                  #{t}
                </Link>
              ))}
            </p>
          )}

          {!draft && (
            <div className="mt-8 border-y border-slate-800 py-4">
              <PostActions postId={post.id} url={url} title={post.title} lang={lang} />
            </div>
          )}

          {author && (author.bio || author.title) && (
            <aside className="mt-10 flex gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              {author.photo?.url && (
                <Image src={author.photo.url} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">{copy.about}</p>
                <Link href={`/${lang}/blog/author/${author.slug}`} className="font-semibold text-slate-100 hover:text-hive-yellow">
                  {author.name}
                </Link>
                {author.title && <p className="text-sm text-hive-yellow">{author.title}</p>}
                {author.bio && <p className="mt-2 text-sm text-slate-300 line-clamp-4">{author.bio}</p>}
              </div>
            </aside>
          )}

          {post.allowComments && !draft && (
            <section className="mt-12" id="comments">
              <h2 className="text-xl font-semibold text-slate-50 mb-4">
                {copy.comments} {post.comments.length > 0 && <span className="text-slate-500">({post.comments.length})</span>}
              </h2>
              {topLevel.length === 0 && <p className="text-sm text-slate-400 mb-4">{copy.noComments}</p>}
              {topLevel.length > 0 && (
                <ul className="space-y-4 mb-8">
                  {topLevel.map((c) => (
                    <Comment key={c.id} c={c} replies={repliesOf(c.id)} postId={post.id} lang={lang} />
                  ))}
                </ul>
              )}
              <CommentForm postId={post.id} lang={lang} />
            </section>
          )}

          <div className="mt-12">
            <SubscribeForm lang={lang} compact />
          </div>
        </div>

        {post.related?.length > 0 && (
          <section className="max-w-6xl mx-auto mt-16">
            <h2 className="text-2xl font-semibold text-slate-50 mb-6">{copy.related}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {post.related.map((r) => (
                <PostCard key={r.slug} post={r} lang={lang} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
