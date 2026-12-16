import { findPublishedPost, isEmail, json, payloadClient, rateLimited, readJson, visitorHash } from "@/lib/blogApi.js";

export const dynamic = "force-dynamic";

/**
 * POST { postId, parentId?, name, email?, body, website (honeypot), startedAt }
 * Comments are saved as "pending" and only show once approved in the admin.
 */
export async function POST(request) {
  const data = await readJson(request);
  if (!data) return json({ error: "Invalid request" }, 400);

  // Honeypot + minimum fill time: bots fill hidden fields and submit instantly.
  if (data.website || (Number(data.startedAt) && Date.now() - Number(data.startedAt) < 3000)) {
    return json({ ok: true, pending: true });
  }
  if (rateLimited(`comment:${visitorHash(request)}`, 5, 10 * 60_000)) return json({ error: "Too many comments, try later." }, 429);

  const name = String(data.name || "").trim().slice(0, 80);
  const body = String(data.body || "").trim();
  const email = String(data.email || "").trim();
  if (!name || body.length < 2 || body.length > 3000) return json({ error: "Name and comment are required." }, 400);
  if (email && !isEmail(email)) return json({ error: "Invalid email." }, 400);

  const payload = await payloadClient();
  const post = await findPublishedPost(payload, data.postId);
  if (!post || post.allowComments === false) return json({ error: "Comments are closed." }, 404);

  let parent;
  if (data.parentId) {
    const p = await payload
      .findByID({ collection: "comments", id: Number(data.parentId), depth: 0, overrideAccess: true })
      .catch(() => null);
    if (p && (typeof p.post === "object" ? p.post.id : p.post) === post.id) parent = p.id;
  }

  await payload.create({
    collection: "comments",
    data: {
      post: post.id,
      parent,
      authorName: name,
      authorEmail: email || undefined,
      body,
      status: "pending",
      locale: String(data.lang || "").slice(0, 5),
    },
    overrideAccess: true,
    context: { disableRevalidate: true },
  });
  return json({ ok: true, pending: true });
}
