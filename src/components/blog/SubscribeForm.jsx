"use client";

import { useState } from "react";

const COPY = {
  en: { title: "Get new articles by email", text: "Practical marketing and operations insights, no spam. Unsubscribe anytime.", placeholder: "you@company.com", cta: "Subscribe", done: "You're in! Watch your inbox for the next article." },
  es: { title: "Recibe los artículos nuevos por email", text: "Ideas prácticas de marketing y operaciones, sin spam. Date de baja cuando quieras.", placeholder: "tu@empresa.com", cta: "Suscribirme", done: "¡Listo! Te llegará el próximo artículo." },
  de: { title: "Neue Artikel per E-Mail", text: "Praxisnahe Marketing- und Operations-Tipps, kein Spam. Jederzeit abmeldbar.", placeholder: "du@firma.de", cta: "Abonnieren", done: "Geschafft! Der nächste Artikel kommt in dein Postfach." },
};

export default function SubscribeForm({ lang = "en", compact = false }) {
  const copy = COPY[lang] || COPY.en;
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const res = await fetch("/api/blog/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), website: form.get("website"), lang, source: window.location.pathname }),
    }).catch(() => null);
    if (res?.ok) setStatus("done");
    else {
      setStatus("idle");
      setError((await res?.json().catch(() => null))?.error || "Error");
    }
  }

  return (
    <section className={`rounded-2xl border border-hive-yellow/30 bg-gradient-to-br from-hive-yellow/10 to-transparent ${compact ? "p-5" : "p-6 sm:p-8"}`}>
      <h2 className="text-xl font-semibold text-slate-50 mb-1">{copy.title}</h2>
      <p className="text-sm text-slate-300 mb-4">{copy.text}</p>
      {status === "done" ? (
        <p className="text-sm text-emerald-400">{copy.done}</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input
            name="email"
            type="email"
            required
            placeholder={copy.placeholder}
            aria-label="Email"
            className="flex-1 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 focus:border-hive-yellow focus:outline-none"
          />
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button type="submit" disabled={status === "sending"} className="rounded-full bg-hive-yellow px-5 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60">
            {copy.cta}
          </button>
        </form>
      )}
      {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
    </section>
  );
}
