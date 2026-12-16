import { randomBytes } from "node:crypto";
import { isEmail, json, payloadClient, rateLimited, readJson, visitorHash } from "@/lib/blogApi.js";

export const dynamic = "force-dynamic";

/** POST { email, lang, source, website (honeypot) } → newsletter sign-up. */
export async function POST(request) {
  const data = await readJson(request, 2000);
  if (!data) return json({ error: "Invalid request" }, 400);
  if (data.website) return json({ ok: true });
  if (rateLimited(`sub:${visitorHash(request)}`, 5, 10 * 60_000)) return json({ error: "Too many requests" }, 429);

  const email = String(data.email || "").trim().toLowerCase();
  if (!isEmail(email)) return json({ error: "Invalid email." }, 400);

  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "subscribers",
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (docs[0]) {
    if (docs[0].status !== "active") {
      await payload.update({ collection: "subscribers", id: docs[0].id, data: { status: "active" }, overrideAccess: true });
    }
  } else {
    await payload.create({
      collection: "subscribers",
      data: {
        email,
        status: "active",
        locale: String(data.lang || "").slice(0, 5),
        source: String(data.source || "").slice(0, 300),
        unsubscribeToken: randomBytes(24).toString("hex"),
      },
      overrideAccess: true,
    });
  }
  return json({ ok: true });
}

/** GET ?token= → unsubscribe link target. */
export async function GET(request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!/^[a-f0-9]{48}$/.test(token)) return json({ error: "Invalid link" }, 400);
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "subscribers",
    where: { unsubscribeToken: { equals: token } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (docs[0]) {
    await payload.update({ collection: "subscribers", id: docs[0].id, data: { status: "unsubscribed" }, overrideAccess: true });
  }
  return new Response("You have been unsubscribed. / Te has dado de baja.", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
