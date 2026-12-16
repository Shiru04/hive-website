// Server-only client for the Operations Hub public blog API.
//
// The hub moved off Render (operations-hub-cb65.onrender.com, now suspended)
// to the Hive VPS, and the public blog API is now multi-tenant: every request
// must identify the site with `X-Site-Key`. Both values come from the hub's
// "Sites" module, which writes them to Vercel:
//
//   HIVE_BLOG_API_URL   (default: https://hub-api.hivemediastop.com)
//   HIVE_BLOG_SITE_KEY  site_<48 hex>
//
// Neither is NEXT_PUBLIC_: this module must only run on the server.

const API_URL = (
  process.env.HIVE_BLOG_API_URL || "https://hub-api.hivemediastop.com"
).replace(/\/+$/, "");
const SITE_KEY = process.env.HIVE_BLOG_SITE_KEY || "";

/**
 * GET a public blog endpoint. Returns `{ res }` or `{ error }`; never throws.
 * `path` is relative to /api/public/blog (e.g. "/posts?limit=20").
 */
export async function blogFetch(path) {
  if (!SITE_KEY) {
    console.error("[hive-blog] HIVE_BLOG_SITE_KEY is not set");
    return { error: "missing-key" };
  }
  try {
    const res = await fetch(`${API_URL}/api/public/blog${path}`, {
      headers: { "X-Site-Key": SITE_KEY },
      cache: "no-store",
    });
    if (res.status === 401) {
      console.error(`[hive-blog] 401 for ${path} — check HIVE_BLOG_SITE_KEY`);
    }
    return { res };
  } catch (error) {
    console.error(`[hive-blog] request failed for ${path}:`, error);
    return { error: "network" };
  }
}
