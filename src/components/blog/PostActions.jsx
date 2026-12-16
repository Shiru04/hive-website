"use client";

import { useEffect, useState } from "react";

const COPY = {
  en: { like: "Like", liked: "Liked", views: "views", share: "Share", copy: "Copy link", copied: "Link copied" },
  es: { like: "Me gusta", liked: "Te gusta", views: "vistas", share: "Compartir", copy: "Copiar enlace", copied: "Enlace copiado" },
  de: { like: "Gefällt mir", liked: "Gefällt dir", views: "Aufrufe", share: "Teilen", copy: "Link kopieren", copied: "Link kopiert" },
};

async function post(postId, action) {
  const res = await fetch("/api/blog/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, action }),
    keepalive: true,
  }).catch(() => null);
  return res?.ok ? res.json() : null;
}

/** Likes, view count and share buttons for an article. Counts a view once per session. */
export default function PostActions({ postId, url, title, lang = "en" }) {
  const copy = COPY[lang] || COPY.en;
  const [stats, setStats] = useState({ views: 0, likes: 0 });
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!postId) return;
    const likedBefore = window.localStorage.getItem(`liked:${postId}`) === "1";
    const seenKey = `viewed:${postId}`;
    const firstView = !window.sessionStorage.getItem(seenKey);
    if (firstView) window.sessionStorage.setItem(seenKey, "1");
    const load = firstView
      ? post(postId, "view")
      : fetch(`/api/blog/stats?postId=${postId}`).then((r) => (r.ok ? r.json() : null));
    load
      .then((s) => {
        if (s) setStats(s);
        setLiked(likedBefore);
      })
      .catch(() => {});
  }, [postId]);

  async function toggleLike() {
    const next = !liked;
    setLiked(next);
    setStats((s) => ({ ...s, likes: Math.max(0, s.likes + (next ? 1 : -1)) }));
    window.localStorage.setItem(`liked:${postId}`, next ? "1" : "0");
    const s = await post(postId, next ? "like" : "unlike");
    if (s) setStats(s);
  }

  const enc = encodeURIComponent;
  const shares = [
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button
        type="button"
        onClick={toggleLike}
        aria-pressed={liked}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 transition ${
          liked ? "border-hive-yellow bg-hive-yellow/10 text-hive-yellow" : "border-slate-700 text-slate-300 hover:border-slate-500"
        }`}
      >
        <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
        {liked ? copy.liked : copy.like}
        <span className="text-slate-400">{stats.likes}</span>
      </button>
      <span className="text-slate-400">
        {stats.views} {copy.views}
      </span>
      <span className="ml-auto flex items-center gap-2">
        <span className="text-slate-500 hidden sm:inline">{copy.share}:</span>
        {shares.map((s) => (
          <a
            key={s.name}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-slate-700 px-3 py-1 text-slate-300 hover:border-hive-yellow hover:text-hive-yellow transition"
          >
            {s.name}
          </a>
        ))}
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true))}
          className="rounded-full border border-slate-700 px-3 py-1 text-slate-300 hover:border-hive-yellow hover:text-hive-yellow transition"
        >
          {copied ? copy.copied : copy.copy}
        </button>
      </span>
    </div>
  );
}
