import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

/**
 * Shared helpers for the public blog endpoints under app/api/blog/*.
 * These are the only way readers write to the CMS (likes, views, votes,
 * comments, subscriptions): input is validated here and writes use
 * overrideAccess on collections that otherwise only accept CMS users.
 */

export const payloadClient = () => getPayload({ config });

export const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function readJson(request, maxBytes = 10_000) {
  const text = await request.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Anonymous, non-reversible visitor id (IP + user agent + secret, hashed). */
export function visitorHash(request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "";
  const ua = request.headers.get("user-agent") || "";
  return createHash("sha256").update(`${ip}|${ua}|${process.env.PAYLOAD_SECRET || ""}`).digest("hex").slice(0, 32);
}

// Best-effort per-instance rate limit (serverless instances don't share it,
// but it stops a single client hammering one instance).
const buckets = new Map();
export function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) buckets.clear();
    return false;
  }
  b.count += 1;
  return b.count > limit;
}

/** The published post with this id, or null. */
export async function findPublishedPost(payload, postId) {
  const id = Number(postId);
  if (!Number.isInteger(id) || id <= 0) return null;
  const { docs } = await payload.find({
    collection: "posts",
    where: { and: [{ id: { equals: id } }, { _status: { equals: "published" } }] },
    depth: 0,
    limit: 1,
  });
  return docs[0] || null;
}

export const isEmail = (v) => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
