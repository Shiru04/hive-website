import { sql } from "@payloadcms/db-postgres";
import { findPublishedPost, json, payloadClient, rateLimited, readJson, visitorHash } from "@/lib/blogApi.js";

export const dynamic = "force-dynamic";

/** GET ?postId= → { views, likes } */
export async function GET(request) {
  const postId = Number(new URL(request.url).searchParams.get("postId"));
  if (!Number.isInteger(postId)) return json({ error: "postId required" }, 400);
  const payload = await payloadClient();
  const { docs } = await payload.find({ collection: "post-stats", where: { post: { equals: postId } }, depth: 0, limit: 1 });
  return json({ views: docs[0]?.views || 0, likes: docs[0]?.likes || 0 });
}

/**
 * POST { postId, action: "view" | "like" | "unlike" } → { views, likes }
 * Atomic increment in Postgres so concurrent readers don't lose counts.
 */
export async function POST(request) {
  const body = await readJson(request);
  const action = body?.action;
  if (!["view", "like", "unlike"].includes(action)) return json({ error: "Invalid action" }, 400);
  if (rateLimited(`stats:${visitorHash(request)}`, 60, 60_000)) return json({ error: "Too many requests" }, 429);

  const payload = await payloadClient();
  const post = await findPublishedPost(payload, body.postId);
  if (!post) return json({ error: "Not found" }, 404);

  const dv = action === "view" ? 1 : 0;
  const dl = action === "like" ? 1 : action === "unlike" ? -1 : 0;
  const result = await payload.db.drizzle.execute(sql`
    INSERT INTO post_stats (post_id, views, likes, updated_at, created_at)
    VALUES (${post.id}, ${dv}, ${Math.max(dl, 0)}, now(), now())
    ON CONFLICT (post_id) DO UPDATE
      SET views = post_stats.views + ${dv},
          likes = GREATEST(post_stats.likes + ${dl}, 0),
          updated_at = now()
    RETURNING views, likes
  `);
  const row = result.rows?.[0] || {};
  return json({ views: Number(row.views) || 0, likes: Number(row.likes) || 0 });
}
