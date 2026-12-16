import { getPosts } from "@/lib/cms.js";
import { SITE_URL } from "@/seo/metadata.js";

export const revalidate = 3600;

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed of the latest posts in this language. */
export async function GET(_request, { params }) {
  const { lang } = await params;
  const { posts } = await getPosts(lang, { limit: 30 });
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/${lang}/blog/${p.slug}`;
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${
        p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ""
      }<description>${esc(p.excerpt)}</description>${p.author ? `<dc:creator>${esc(p.author.name)}</dc:creator>` : ""}${(p.categories || [])
        .map((c) => `<category>${esc(c.name)}</category>`)
        .join("")}${p.coverImage?.url ? `<enclosure url="${esc(p.coverImage.url)}" type="image/webp" length="0"/>` : ""}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Hive Media — Blog</title><link>${SITE_URL}/${lang}/blog</link><atom:link href="${SITE_URL}/${lang}/blog/rss.xml" rel="self" type="application/rss+xml"/><description>Marketing, web and operations insights from Hive Media.</description><language>${lang}</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
