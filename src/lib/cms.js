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
    authorName: doc.authorName || "Hive Media",
    coverImage: normalizeMedia(doc.coverImage, "card"),
  };
}

/** Published posts, newest first. Empty list when the CMS is not configured. */
export const getPosts = cache(async (lang, { limit = 50 } = {}) => {
  if (!CMS_ENABLED) return [];
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "posts",
    locale: lang,
    fallbackLocale: "en",
    where: { _status: { equals: "published" } },
    sort: "-publishedAt",
    depth: 1,
    limit,
  });
  return docs.map(normalizePostSummary);
});

/** One published post, or the latest draft when `draft` is true (preview). */
export const getPost = cache(async (slug, lang, draft = false) => {
  if (!CMS_ENABLED) return null;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "posts",
    locale: lang,
    fallbackLocale: "en",
    where: draft
      ? { slug: { equals: slug } }
      : { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
    draft,
    overrideAccess: draft,
    depth: 2,
    limit: 1,
  });
  const doc = docs[0];
  if (!doc) return null;
  return {
    ...normalizePostSummary(doc),
    coverImage: normalizeMedia(doc.coverImage, "hero"),
    content: doc.content || null,
    metaTitle: doc.metaTitle || doc.title,
    metaDescription: doc.metaDescription || doc.excerpt || "",
    ogImage: normalizeMedia(doc.ogImage || doc.coverImage, "hero"),
    noindex: Boolean(doc.noindex),
  };
});
