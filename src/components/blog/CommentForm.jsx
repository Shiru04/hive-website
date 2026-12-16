"use client";

import { useEffect, useRef, useState } from "react";

const COPY = {
  en: { name: "Name", email: "Email (optional, never shown)", body: "Write a comment…", send: "Post comment", sending: "Sending…", pending: "Thanks! Your comment will appear once it's approved.", reply: "Reply", cancel: "Cancel" },
  es: { name: "Nombre", email: "Email (opcional, nunca se muestra)", body: "Escribe un comentario…", send: "Publicar comentario", sending: "Enviando…", pending: "¡Gracias! Tu comentario aparecerá cuando sea aprobado.", reply: "Responder", cancel: "Cancelar" },
  de: { name: "Name", email: "E-Mail (optional, nie angezeigt)", body: "Schreib einen Kommentar…", send: "Kommentar senden", sending: "Wird gesendet…", pending: "Danke! Dein Kommentar erscheint nach der Freigabe.", reply: "Antworten", cancel: "Abbrechen" },
};

export default function CommentForm({ postId, parentId = null, lang = "en", onDone }) {
  const copy = COPY[lang] || COPY.en;
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const res = await fetch("/api/blog/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId,
        parentId,
        lang,
        name: form.get("name"),
        email: form.get("email"),
        body: form.get("body"),
        website: form.get("website"),
        startedAt: started.current,
      }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      setStatus("done");
      e.target.reset();
      onDone?.();
    } else {
      setStatus("idle");
      setError(data.error || "Error");
    }
  }

  if (status === "done") return <p className="text-sm text-emerald-400">{copy.pending}</p>;

  const input = "w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-hive-yellow focus:outline-none";
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required maxLength={80} placeholder={copy.name} aria-label={copy.name} className={input} />
        <input name="email" type="email" maxLength={254} placeholder={copy.email} aria-label={copy.email} className={input} />
      </div>
      {/* Honeypot: hidden from people, bots fill it. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <textarea name="body" required minLength={2} maxLength={3000} rows={4} placeholder={copy.body} aria-label={copy.body} className={input} />
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={status === "sending"} className="px-4 py-2 rounded-full bg-hive-yellow text-slate-900 text-sm font-semibold disabled:opacity-60">
          {status === "sending" ? copy.sending : copy.send}
        </button>
        {parentId && onDone && (
          <button type="button" onClick={onDone} className="text-sm text-slate-400 hover:text-slate-200">
            {copy.cancel}
          </button>
        )}
      </div>
    </form>
  );
}

/** "Reply" toggle under a comment. */
export function ReplyButton({ postId, parentId, lang = "en" }) {
  const copy = COPY[lang] || COPY.en;
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-xs text-slate-400 hover:text-hive-yellow">
        {copy.reply}
      </button>
    );
  }
  return (
    <div className="mt-3">
      <CommentForm postId={postId} parentId={parentId} lang={lang} onDone={() => setOpen(false)} />
    </div>
  );
}
