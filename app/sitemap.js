import { getServices, getPosts, getCategories } from "@/lib/cms.js";
import { INDUSTRIES } from "@/data/industries.js";
import { SITE_URL, SUPPORTED_LANGS } from "@/seo/metadata.js";

// Generated on every request so new blog posts appear immediately.
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  { path: "/industries", changeFrequency: "monthly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
];

function languageAlternates(path) {
  const languages = Object.fromEntries(
    SUPPORTED_LANGS.map((lang) => [lang, `${SITE_URL}/${lang}${path}`])
  );
  languages["x-default"] = `${SITE_URL}/en${path}`;
  return languages;
}

async function fetchBlogPaths() {
  try {
    const [{ posts }, categories] = await Promise.all([getPosts("en", { limit: 1000 }), getCategories("en")]);
    const authors = [...new Set(posts.map((p) => p.author?.slug).filter(Boolean))];
    const extra = [
      ...categories.map((c) => ({ path: `/blog/category/${c.slug}`, changeFrequency: "weekly", priority: 0.5 })),
      ...authors.map((a) => ({ path: `/blog/author/${a}`, changeFrequency: "monthly", priority: 0.4 })),
    ];
    return extra.concat(posts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastModified: post.updatedAt || post.publishedAt || undefined,
      changeFrequency: "monthly",
      priority: 0.6,
    })));
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const services = await getServices("en");
  const pages = [
    ...STATIC_PATHS,
    ...services.map((s) => ({
      path: `/services/${s.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...INDUSTRIES.map((i) => ({
      path: `/industries/${i.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...(await fetchBlogPaths()),
  ];

  const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME;

  return pages.flatMap(({ path, lastModified, changeFrequency, priority }) =>
    SUPPORTED_LANGS.map((lang) => ({
      url: `${SITE_URL}/${lang}${path}`,
      lastModified: lastModified || buildTime,
      changeFrequency,
      priority: lang === "en" ? priority : Math.max(priority - 0.1, 0.1),
      alternates: { languages: languageAlternates(path) },
    }))
  );
}
