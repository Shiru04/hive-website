import "server-only";
import { cache } from "react";
import { SERVICES } from "../data/services.js";
import { getLocalizedService } from "../data/localize.js";

/**
 * Server-side content access. Pages call these and pass plain objects down to
 * the (client) views, so views never import CMS code.
 *
 * Content comes from Payload CMS (Postgres) when DATABASE_URI is set. Without
 * it — e.g. a fresh checkout with no .env.local — the bundled static data in
 * src/data is used, so the site still builds and runs.
 *
 * Every service is normalized to the shape the views expect:
 *   { slug, title, shortTitle, subtitle, description, bullets[], heroTagline,
 *     heroDescription, includes[], process[{step,title,text}], idealFor,
 *     metaTitle, metaDescription, relatedSlugs[], featuredOnHome,
 *     plans[{id,name,desc,features[],amount,interval,showOnServicesPage}],
 *     image: {url,alt,width,height} | null, content: lexical JSON | null }
 */

export const CMS_ENABLED = Boolean(process.env.DATABASE_URI);

const STATIC_FEATURED = ["google-ads", "websites", "internal-tools"];

const getPayloadClient = cache(async () => {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import("payload"),
    import("@payload-config"),
  ]);
  return getPayload({ config });
});

function normalizeMedia(media, size) {
  if (!media || typeof media !== "object") return null;
  const variant = (size && media.sizes?.[size]?.url && media.sizes[size]) || media;
  return {
    url: variant.url,
    width: variant.width ?? media.width ?? null,
    height: variant.height ?? media.height ?? null,
    alt: media.alt || "",
  };
}

const texts = (rows) => (rows || []).map((r) => r?.text).filter(Boolean);

function normalizeService(doc) {
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    shortTitle: doc.shortTitle || doc.title,
    subtitle: doc.subtitle || null,
    description: doc.description || "",
    bullets: texts(doc.bullets),
    heroTagline: doc.heroTagline || doc.title,
    heroDescription: doc.heroDescription || "",
    includes: texts(doc.includes),
    process: (doc.process || []).map((p, i) => ({ step: String(i + 1), title: p.title, text: p.text })),
    content: doc.content || null,
    idealFor: doc.idealFor || "",
    metaTitle: doc.metaTitle || doc.title,
    metaDescription: doc.metaDescription || doc.description || "",
    relatedSlugs: (doc.relatedServices || [])
      .map((r) => (r && typeof r === "object" ? r.slug : null))
      .filter(Boolean),
    featuredOnHome: Boolean(doc.featuredOnHome),
    plans: (doc.plans || []).map((p) => ({
      id: p.key,
      name: p.name,
      desc: p.description || "",
      features: texts(p.features),
      amount: p.amount,
      interval: p.interval === "month" ? "month" : undefined,
      showOnServicesPage: p.showOnServicesPage !== false,
    })),
    image: normalizeMedia(doc.image, "card"),
    heroImage: normalizeMedia(doc.image, "hero"),
  };
}

/** Static fallback: same shape, plan copy comes from the locale files via t(). */
function staticServices(lang) {
  return SERVICES.map((s) => {
    const svc = getLocalizedService(s.slug, lang);
    return {
      ...svc,
      featuredOnHome: STATIC_FEATURED.includes(s.slug),
      plans: (svc.plans || []).map((p) => ({ ...p, showOnServicesPage: true })),
      image: null,
      heroImage: null,
      content: null,
    };
  });
}

/** All services for a language, in display order. */
export const getServices = cache(async (lang) => {
  if (!CMS_ENABLED) return staticServices(lang);
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "services",
    locale: lang,
    fallbackLocale: "en",
    sort: "order",
    depth: 1,
    limit: 100,
    pagination: false,
  });
  return docs.map(normalizeService);
});

export const getService = cache(async (slug, lang) => {
  const services = await getServices(lang);
  return services.find((s) => s.slug === slug) || null;
});

/** Services for the given slugs, keeping the slugs' order. */
export async function getServicesBySlugs(slugs, lang, limit = Infinity) {
  const services = await getServices(lang);
  return slugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter(Boolean)
    .slice(0, limit);
}

/** Plans for the pricing section on /services. */
export async function getPricingPlans(lang) {
  const services = await getServices(lang);
  return services.flatMap((s) => s.plans.filter((p) => p.showOnServicesPage));
}

// ─── Blog ────────────────────────────────────────────────────────────────

const PUBLISHED = { _status: { equals: "published" } };

function normalizeAuthor(a) {
  if (!a || typeof a !== "object") return null;
  return {
    id: a.id,
    name: a.name,
    slug: a.slug,
    title: a.title || "",
    bio: a.bio || "",
    photo: normalizeMedia(a.photo, "thumbnail"),
    links: a.links || {},
  };
}

function normalizeCategory(c) {
  if (!c || typeof c !== "object") return null;
  return { id: c.id, name: c.name, slug: c.slug, description: c.description || "" };
}

function normalizePostSummary(doc) {
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt || "",
    publishedAt: doc.publishedAt || null,
    updatedAt: doc.updatedAt || null,
    readingTime: doc.readingTime || null,
    tags: doc.tags || [],
    featured: Boolean(doc.featured),
    author: normalizeAuthor(doc.author),
    categories: (doc.categories || []).map(normalizeCategory).filter(Boolean),
    coverImage: normalizeMedia(doc.coverImage, "card"),
  };
}

/**
 * Published posts, newest first, with optional filters.
 * Returns { posts, page, totalPages, total }.
 */
export const getPosts = cache(async (lang, opts = {}) => {
  const { limit = 12, page = 1, category, tag, author, q, exclude, featuredFirst = false } = opts;
  if (!CMS_ENABLED) return { posts: [], page: 1, totalPages: 1, total: 0 };
  const payload = await getPayloadClient();
  const and = [PUBLISHED];
  if (category) and.push({ "categories.slug": { equals: category } });
  if (author) and.push({ "author.slug": { equals: author } });
  if (tag) and.push({ tags: { in: [tag] } });
  if (exclude) and.push({ id: { not_in: [].concat(exclude) } });
  if (q) and.push({ or: [{ title: { like: q } }, { excerpt: { like: q } }] });
  const res = await payload.find({
    collection: "posts",
    locale: lang,
    fallbackLocale: "en",
    where: { and },
    sort: featuredFirst ? ["-featured", "-publishedAt"] : "-publishedAt",
    depth: 1,
    limit,
    page,
  });
  return {
    posts: res.docs.map(normalizePostSummary),
    page: res.page || 1,
    totalPages: res.totalPages || 1,
    total: res.totalDocs || 0,
  };
});

export const getCategories = cache(async (lang) => {
  if (!CMS_ENABLED) return [];
  const payload = await getPayloadClient();
  const { docs } = await payload.find({ collection: "categories", locale: lang, fallbackLocale: "en", sort: "order", depth: 0, pagination: false });
  return docs.map(normalizeCategory);
});

export const getCategory = cache(async (slug, lang) => (await getCategories(lang)).find((c) => c.slug === slug) || null);

export const getAuthor = cache(async (slug, lang) => {
  if (!CMS_ENABLED) return null;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({ collection: "authors", locale: lang, fallbackLocale: "en", where: { slug: { equals: slug } }, depth: 1, limit: 1 });
  return normalizeAuthor(docs[0]);
});

/** All tags in use with their post counts, most used first. */
export const getTags = cache(async () => {
  if (!CMS_ENABLED) return [];
  const payload = await getPayloadClient();
  const { docs } = await payload.find({ collection: "posts", where: PUBLISHED, depth: 0, pagination: false, select: { tags: true } });
  const counts = new Map();
  for (const d of docs) for (const t of d.tags || []) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count }));
});

function normalizeComment(c) {
  return {
    id: c.id,
    parentId: c.parent && typeof c.parent === "object" ? c.parent.id : c.parent || null,
    authorName: c.authorName,
    body: c.body,
    isTeamReply: Boolean(c.isTeamReply),
    createdAt: c.createdAt,
  };
}

/** Current slug of a published post that used to live at `oldSlug`, or null. */
export const findRenamedPost = cache(async (oldSlug) => {
  if (!CMS_ENABLED) return null;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "posts",
    where: { and: [PUBLISHED, { previousSlugs: { in: [oldSlug] } }] },
    depth: 0,
    limit: 1,
    select: { slug: true },
  });
  return docs[0]?.slug || null;
});

/** Publishes posts whose scheduled time has passed (Payload jobs queue). */
export async function runDueJobs() {
  if (!CMS_ENABLED) return;
  try {
    const payload = await getPayloadClient();
    await payload.jobs.run({ limit: 10 });
  } catch (err) {
    console.error("[jobs] scheduled publish failed", err);
  }
}

/** One published post, or the latest draft when `draft` is true (preview). */
export const getPost = cache(async (slug, lang, draft = false) => {
  if (!CMS_ENABLED) return null;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "posts",
    locale: lang,
    fallbackLocale: "en",
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, PUBLISHED] },
    draft,
    overrideAccess: draft,
    depth: 2,
    limit: 1,
  });
  const doc = docs[0];
  if (!doc) return null;

  // Related: chosen by hand, else same category/tags, else latest.
  let related = (doc.relatedPosts || []).filter((r) => r && typeof r === "object" && r._status === "published");
  if (related.length < 3) {
    const catIds = (doc.categories || []).map((c) => (typeof c === "object" ? c.id : c));
    const or = [];
    if (catIds.length) or.push({ categories: { in: catIds } });
    if (doc.tags?.length) or.push({ tags: { in: doc.tags } });
    const exclude = [doc.id, ...related.map((r) => r.id)];
    const pick = async (extra) =>
      (
        await payload.find({
          collection: "posts",
          locale: lang,
          fallbackLocale: "en",
          where: { and: [PUBLISHED, { id: { not_in: exclude } }, ...extra] },
          sort: "-publishedAt",
          depth: 1,
          limit: 3 - related.length,
        })
      ).docs;
    if (or.length) related = related.concat(await pick([{ or }]));
    if (related.length < 3) {
      exclude.push(...related.map((r) => r.id));
      related = related.concat(await pick([]));
    }
  }

  const { docs: comments } = doc.allowComments === false
    ? { docs: [] }
    : await payload.find({
        collection: "comments",
        where: { and: [{ post: { equals: doc.id } }, { status: { equals: "approved" } }] },
        sort: "createdAt",
        depth: 0,
        pagination: false,
      });

  return {
    ...normalizePostSummary(doc),
    coverImage: normalizeMedia(doc.coverImage, "hero"),
    content: doc.content || null,
    metaTitle: doc.metaTitle || doc.title,
    metaDescription: doc.metaDescription || doc.excerpt || "",
    ogImage: normalizeMedia(doc.ogImage || doc.coverImage, "hero"),
    canonicalUrl: doc.canonicalUrl || null,
    noindex: Boolean(doc.noindex),
    allowComments: doc.allowComments !== false,
    related: related.slice(0, 3).map(normalizePostSummary),
    comments: comments.map(normalizeComment),
  };
});
