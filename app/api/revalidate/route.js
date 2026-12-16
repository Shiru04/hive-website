// On-demand revalidation webhook called by the Operations Hub when a blog post
// is published, edited, unpublished or deleted (header X-Hive-Secret).
// The hub sends unprefixed paths (/blog, /blog/<slug>, /sitemap.xml); this
// site serves the blog under /<lang>/, so each path is expanded per language.
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { SUPPORTED_LANGS } from "@/seo/metadata.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PATHS = 200;

function secretsMatch(provided, expected) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function isSafePath(path) {
  return (
    typeof path === "string" &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("..") &&
    path.length < 512
  );
}

export async function POST(request) {
  const expected = process.env.HIVE_REVALIDATE_SECRET;
  if (!expected) {
    return NextResponse.json(
      { message: "HIVE_REVALIDATE_SECRET is not configured" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const provided = request.headers.get("x-hive-secret") || body.secret || "";
  if (!secretsMatch(String(provided), expected)) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  const requested = Array.isArray(body.paths) ? body.paths.filter(isSafePath) : [];
  const paths = new Set();
  for (const path of requested) {
    paths.add(path);
    if (path.startsWith("/blog")) {
      for (const lang of SUPPORTED_LANGS) paths.add(`/${lang}${path}`);
    }
  }
  const list = [...paths].slice(0, MAX_PATHS);
  if (list.length === 0) {
    return NextResponse.json({ message: "No valid paths" }, { status: 400 });
  }

  for (const path of list) revalidatePath(path);

  return NextResponse.json({ revalidated: list, reason: body.reason || null, now: Date.now() });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    configured: Boolean(process.env.HIVE_REVALIDATE_SECRET),
  });
}
