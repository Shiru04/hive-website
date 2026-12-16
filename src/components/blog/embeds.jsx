import Script from "next/script";

/**
 * Embeds for blog posts: social posts, audio links, link preview cards and
 * sandboxed HTML. Server components (no client JS except the providers' own
 * widget scripts for X / Instagram / TikTok).
 */

function match(url, re) {
  const m = String(url || "").match(re);
  return m ? m[1] : null;
}

/** Social post embed by URL. Unknown providers fall back to a link card. */
export function SocialEmbed({ url, caption }) {
  let body = null;
  const xId = match(url, /(?:twitter|x)\.com\/[^/]+\/status\/(\d+)/);
  const igId = match(url, /instagram\.com\/(?:p|reel|tv)\/([\w-]+)/);
  const ttId = match(url, /tiktok\.com\/@[^/]+\/video\/(\d+)/);
  const liUrn = match(url, /linkedin\.com\/(?:feed\/update|embed\/feed\/update)\/(urn:li:[\w:]+)/) ||
    (match(url, /linkedin\.com\/posts\/[^?]*-(activity-\d+)/)?.replace("activity-", "urn:li:activity:") ?? null);
  const pinId = match(url, /pinterest\.[a-z.]+\/pin\/(\d+)/);
  const spotify = match(url, /open\.spotify\.com\/((?:track|album|playlist|episode|show)\/[\w]+)/);

  if (xId) {
    body = (
      <>
        <blockquote className="twitter-tweet" data-theme="dark" data-dnt="true">
          <a href={`https://twitter.com/i/status/${xId}`}>View post on X</a>
        </blockquote>
        <Script src="https://platform.twitter.com/widgets.js" strategy="lazyOnload" />
      </>
    );
  } else if (igId) {
    body = (
      <iframe
        src={`https://www.instagram.com/p/${igId}/embed/`}
        title="Instagram post"
        className="w-full max-w-[540px] mx-auto h-[640px] rounded-xl bg-white"
        loading="lazy"
      />
    );
  } else if (ttId) {
    body = (
      <iframe
        src={`https://www.tiktok.com/embed/v2/${ttId}`}
        title="TikTok video"
        className="w-full max-w-[340px] mx-auto h-[740px] rounded-xl"
        loading="lazy"
        allow="encrypted-media; fullscreen"
      />
    );
  } else if (liUrn) {
    body = (
      <iframe
        src={`https://www.linkedin.com/embed/feed/update/${liUrn}`}
        title="LinkedIn post"
        className="w-full max-w-[540px] mx-auto h-[600px] rounded-xl bg-white"
        loading="lazy"
      />
    );
  } else if (/facebook\.com|fb\.watch/.test(url)) {
    body = (
      <iframe
        src={`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=true&width=500`}
        title="Facebook post"
        className="w-full max-w-[500px] mx-auto h-[600px] rounded-xl bg-white"
        loading="lazy"
      />
    );
  } else if (pinId) {
    body = (
      <iframe
        src={`https://assets.pinterest.com/ext/embed.html?id=${pinId}`}
        title="Pinterest pin"
        className="w-full max-w-[345px] mx-auto h-[620px] rounded-xl"
        loading="lazy"
      />
    );
  } else if (spotify) {
    body = (
      <iframe
        src={`https://open.spotify.com/embed/${spotify}`}
        title="Spotify"
        className="w-full h-[152px] rounded-xl"
        loading="lazy"
        allow="encrypted-media"
      />
    );
  }

  if (!body) return <LinkPreview url={url} />;
  return (
    <figure className="not-prose my-8 flex flex-col items-center">
      <div className="w-full flex justify-center">{body}</div>
      {caption && <figcaption className="text-xs text-slate-400 mt-2">{caption}</figcaption>}
    </figure>
  );
}

/** Audio: uploaded file / direct link → native player; Spotify/SoundCloud → their player. */
export function AudioEmbed({ src, title, caption }) {
  if (!src) return null;
  const spotify = match(src, /open\.spotify\.com\/((?:track|album|playlist|episode|show)\/[\w]+)/);
  const soundcloud = /soundcloud\.com\//.test(src);
  let player;
  if (spotify) {
    player = <iframe src={`https://open.spotify.com/embed/${spotify}`} title={title || "Spotify"} className="w-full h-[152px] rounded-xl" loading="lazy" allow="encrypted-media" />;
  } else if (soundcloud) {
    player = (
      <iframe
        src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(src)}&color=%23facc15&visual=false`}
        title={title || "SoundCloud"}
        className="w-full h-[166px] rounded-xl"
        loading="lazy"
      />
    );
  } else {
    player = <audio controls preload="none" src={src} className="w-full" />;
  }
  return (
    <figure className="not-prose my-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      {title && <p className="font-semibold text-slate-100 mb-3">🎧 {title}</p>}
      {player}
      {caption && <figcaption className="text-xs text-slate-400 mt-2">{caption}</figcaption>}
    </figure>
  );
}

/** Downloadable file card. */
export function Download({ file, label, description }) {
  if (!file?.url) return null;
  const ext = (file.filename || "").split(".").pop()?.toUpperCase();
  const size = file.filesize ? `${(file.filesize / 1024 / 1024).toFixed(file.filesize > 1048576 ? 1 : 2)} MB` : "";
  return (
    <a
      href={file.url}
      download
      className="not-prose my-6 flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-hive-yellow/60 transition no-underline"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-hive-yellow/10 text-xs font-bold text-hive-yellow">
        {ext || "FILE"}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-slate-100 truncate">{label || file.title || file.filename}</span>
        <span className="block text-sm text-slate-400">{[description, size].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="text-hive-yellow" aria-hidden="true">↓</span>
    </a>
  );
}

/** Third-party HTML in an isolated, sandboxed frame (no access to the site). */
export function HtmlEmbed({ html, height = 400 }) {
  if (!html) return null;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:system-ui,sans-serif;color:#e2e8f0;background:transparent}</style></head><body>${html}</body></html>`;
  return (
    <iframe
      srcDoc={doc}
      title="Embedded content"
      sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
      className="not-prose my-8 w-full rounded-xl border border-slate-800"
      style={{ height: Math.min(Math.max(Number(height) || 400, 80), 2000) }}
      loading="lazy"
    />
  );
}

// ─── Link preview ─────────────────────────────────────────────────────────

function meta(html, ...names) {
  for (const name of names) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${name}["']`,
      "i"
    );
    const m = html.match(re);
    if (m) return (m[1] || m[2]).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }
  return null;
}

/** Open Graph data for a URL, cached for a day. Never throws. */
async function fetchPreview(url) {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return null;
    // Only public hosts: no localhost / private / link-local addresses.
    if (/^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|\[?f[cd])/i.test(u.hostname)) return null;
    const res = await fetch(u, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; HiveLinkPreview/1.0)" },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok || !(res.headers.get("content-type") || "").includes("html")) return null;
    const html = (await res.text()).slice(0, 200_000);
    const image = meta(html, "og:image", "twitter:image");
    return {
      title: meta(html, "og:title", "twitter:title") || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || null,
      description: meta(html, "og:description", "twitter:description", "description"),
      image: image ? new URL(image, u).toString() : null,
      site: meta(html, "og:site_name") || u.hostname.replace(/^www\./, ""),
    };
  } catch {
    return null;
  }
}

export async function LinkPreview({ url, title, description, image }) {
  if (!url) return null;
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  const og = title && description ? null : await fetchPreview(url);
  const t = title || og?.title || host;
  const d = description || og?.description;
  const img = image?.url || og?.image;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="not-prose my-6 flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 hover:border-hive-yellow/60 transition no-underline"
    >
      {img && (
        // External OG images: plain <img> (no next/image domain allow-list).
        <img src={img} alt="" loading="lazy" className="sm:w-56 aspect-[1.91/1] sm:aspect-auto object-cover bg-slate-800" />
      )}
      <span className="flex-1 p-4 min-w-0">
        <span className="block text-xs text-slate-400 mb-1">{og?.site || host}</span>
        <span className="block font-semibold text-slate-100 line-clamp-2">{t}</span>
        {d && <span className="block mt-1 text-sm text-slate-400 line-clamp-2">{d}</span>}
      </span>
    </a>
  );
}
