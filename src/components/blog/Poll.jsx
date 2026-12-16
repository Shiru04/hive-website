"use client";

import { useEffect, useState } from "react";

const COPY = {
  en: { vote: "Vote", votes: "votes", thanks: "Thanks for voting!", error: "Could not save your vote." },
  es: { vote: "Votar", votes: "votos", thanks: "¡Gracias por votar!", error: "No pudimos guardar tu voto." },
  de: { vote: "Abstimmen", votes: "Stimmen", thanks: "Danke fürs Abstimmen!", error: "Stimme konnte nicht gespeichert werden." },
};

/** Reader poll. One vote per browser (cookie) and per anonymous visitor hash (server). */
export default function Poll({ postId, pollId, question, options = [], showResults = "afterVote", lang = "en" }) {
  const copy = COPY[lang] || COPY.en;
  const [counts, setCounts] = useState(null);
  const [voted, setVoted] = useState(null);
  const [choice, setChoice] = useState(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    const mine = window.localStorage.getItem(`poll:${pollId}`);
    fetch(`/api/blog/poll?pollId=${encodeURIComponent(pollId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCounts(d.counts || {});
        if (mine != null) setVoted(Number(mine));
      })
      .catch(() => {});
  }, [pollId]);

  async function submit(e) {
    e.preventDefault();
    if (choice == null) return;
    setStatus("saving");
    const res = await fetch("/api/blog/poll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, pollId, option: choice }),
    }).catch(() => null);
    if (res?.ok) {
      const d = await res.json();
      setCounts(d.counts || {});
      setVoted(choice);
      window.localStorage.setItem(`poll:${pollId}`, String(choice));
      setStatus("done");
    } else {
      setStatus("error");
    }
  }

  const total = Object.values(counts || {}).reduce((a, b) => a + b, 0);
  const reveal = voted != null || showResults === "always";

  return (
    <form onSubmit={submit} className="not-prose my-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <p className="font-semibold text-slate-50 mb-4">{question}</p>
      <div className="space-y-2">
        {options.map((opt, i) => {
          const n = counts?.[i] || 0;
          const pct = total ? Math.round((n / total) * 100) : 0;
          return (
            <label
              key={i}
              className={`relative flex items-center gap-3 rounded-xl border px-4 py-2.5 overflow-hidden cursor-pointer transition ${
                voted === i || choice === i ? "border-hive-yellow" : "border-slate-700 hover:border-slate-500"
              }`}
            >
              {reveal && (
                <span className="absolute inset-y-0 left-0 bg-hive-yellow/15" style={{ width: `${pct}%` }} aria-hidden="true" />
              )}
              <input
                type="radio"
                name={`poll-${pollId}`}
                className="relative accent-hive-yellow"
                disabled={voted != null}
                checked={(voted ?? choice) === i}
                onChange={() => setChoice(i)}
              />
              <span className="relative flex-1 text-slate-200">{opt.label}</span>
              {reveal && <span className="relative text-sm text-slate-400">{pct}%</span>}
            </label>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm">
        {voted == null && (
          <button
            type="submit"
            disabled={choice == null || status === "saving"}
            className="px-4 py-2 rounded-full bg-hive-yellow text-slate-900 font-semibold disabled:opacity-50"
          >
            {copy.vote}
          </button>
        )}
        {reveal && <span className="text-slate-400">{total} {copy.votes}</span>}
        {status === "done" && <span className="text-emerald-400">{copy.thanks}</span>}
        {status === "error" && <span className="text-rose-400">{copy.error}</span>}
      </div>
    </form>
  );
}
