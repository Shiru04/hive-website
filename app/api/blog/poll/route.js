import { findPublishedPost, json, payloadClient, rateLimited, readJson, visitorHash } from "@/lib/blogApi.js";

export const dynamic = "force-dynamic";

async function counts(payload, pollId) {
  const { docs } = await payload.find({
    collection: "poll-votes",
    where: { pollId: { equals: pollId } },
    depth: 0,
    pagination: false,
    select: { option: true },
    overrideAccess: true,
  });
  const out = {};
  for (const d of docs) out[d.option] = (out[d.option] || 0) + 1;
  return out;
}

/** Find the poll block with this id inside the post's content. */
function findPoll(node, pollId) {
  if (!node) return null;
  if (node.type === "block" && node.fields?.blockType === "poll" && node.fields.id === pollId) return node.fields;
  for (const child of node.children || []) {
    const hit = findPoll(child, pollId);
    if (hit) return hit;
  }
  return null;
}

export async function GET(request) {
  const pollId = new URL(request.url).searchParams.get("pollId");
  if (!pollId || pollId.length > 64) return json({ error: "pollId required" }, 400);
  const payload = await payloadClient();
  return json({ counts: await counts(payload, pollId) });
}

export async function POST(request) {
  const body = await readJson(request);
  const pollId = typeof body?.pollId === "string" ? body.pollId : "";
  const option = Number(body?.option);
  if (!pollId || pollId.length > 64 || !Number.isInteger(option)) return json({ error: "Invalid vote" }, 400);
  const voter = visitorHash(request);
  if (rateLimited(`poll:${voter}`, 20, 60_000)) return json({ error: "Too many requests" }, 429);

  const payload = await payloadClient();
  const post = await findPublishedPost(payload, body.postId);
  if (!post) return json({ error: "Not found" }, 404);
  // The poll must exist in the post (any locale) and the option must be valid.
  const full = await payload.findByID({ collection: "posts", id: post.id, locale: "all", depth: 0 });
  const poll = Object.values(full.content || {})
    .map((c) => findPoll(c?.root, pollId))
    .find(Boolean);
  if (!poll || option < 0 || option >= (poll.options || []).length) return json({ error: "Invalid vote" }, 400);

  try {
    await payload.create({
      collection: "poll-votes",
      data: { post: post.id, pollId, option, voter },
      overrideAccess: true,
    });
  } catch {
    // Unique (pollId, voter): already voted — just return the results.
  }
  return json({ counts: await counts(payload, pollId) });
}
