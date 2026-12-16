"use client";

import { useState } from "react";

/** Drag/keyboard slider comparing two images. */
export default function BeforeAfter({ before, after, beforeLabel = "Before", afterLabel = "After", caption }) {
  const [pos, setPos] = useState(50);
  if (!before?.url || !after?.url) return null;
  return (
    <figure className="not-prose my-8">
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 select-none">
        <img src={after.url} alt={after.alt || afterLabel} className="block w-full h-auto" loading="lazy" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before.url} alt={before.alt || beforeLabel} className="block w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-hive-yellow pointer-events-none" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-hive-yellow text-slate-900 text-sm font-bold shadow">
            ⇆
          </span>
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-slate-950/70 px-2 py-0.5 text-xs text-slate-100">{beforeLabel}</span>
        <span className="absolute top-3 right-3 rounded-full bg-slate-950/70 px-2 py-0.5 text-xs text-slate-100">{afterLabel}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${beforeLabel} / ${afterLabel}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      {caption && <figcaption className="text-xs text-slate-400 mt-2 text-center">{caption}</figcaption>}
    </figure>
  );
}
