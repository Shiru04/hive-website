import Link from "next/link";
import { RichText, LinkJSXConverter } from "@payloadcms/richtext-lexical/react";
import ServiceCard from "../ServiceCard.jsx";
import PricingPlans from "../PricingPlans.jsx";
import { formatStartingAt } from "../../lib/pricing.js";
import { TEXT_STATES } from "../../payload/textStates.js";
import Poll from "./Poll.jsx";
import BeforeAfter from "./BeforeAfter.jsx";
import { AudioEmbed, Download, HtmlEmbed, LinkPreview, SocialEmbed } from "./embeds.jsx";
import en from "../../locales/en.json";
import es from "../../locales/es.json";
import de from "../../locales/de.json";

const LOCALES = { en, es, de };

/** Minimal i18next-style t() for server rendering ("a.b" keys, {{var}}). */
function serverT(lang) {
  return (key, vars = {}) => {
    const value = key.split(".").reduce((o, k) => o?.[k], LOCALES[lang] || en) ??
      key.split(".").reduce((o, k) => o?.[k], en) ?? key;
    return String(value).replace(/\{\{(\w+)\}\}/g, (_, v) => vars[v] ?? "");
  };
}

/** "Starting at …" for a service's cheapest plan, or null. */
function startingAt(plans, lang) {
  const cheapest = [...(plans || [])].sort((a, b) => a.amount - b.amount)[0];
  return cheapest ? formatStartingAt(cheapest, serverT(lang)) : null;
}

/**
 * Renders a blog post's Lexical content, including the custom blocks defined
 * in src/payload/blocks/postBlocks.ts. Server component: the services the
 * widgets need are passed in already normalized (see getServices in cms.js).
 */

// ─── helpers ──────────────────────────────────────────────────────────────

function imageFrom(fields) {
  const media = fields?.image && typeof fields.image === "object" ? fields.image : null;
  const url = media?.sizes?.hero?.url || media?.url || fields?.url || "";
  if (!url) return null;
  return {
    url,
    alt: fields?.alt || media?.alt || "",
    width: media?.sizes?.hero?.width || media?.width || undefined,
    height: media?.sizes?.hero?.height || media?.height || undefined,
  };
}

function embedUrl(src = "") {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const loom = src.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  return null;
}

function safeHref(href = "") {
  if (!href) return "#";
  if (/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(href)) return href;
  return `https://${href}`;
}

const isExternal = (href) => /^https?:\/\//i.test(href);

function relIds(value) {
  return (value || []).map((v) => (v && typeof v === "object" ? v.id : v)).filter((v) => v != null);
}

// ─── block components ─────────────────────────────────────────────────────

function Figure({ img, caption, size = "normal", link }) {
  const sizeCls = { normal: "", wide: "lg:-mx-16", small: "max-w-md mx-auto" }[size] || "";
  const pic = (
    <img
      src={img.url}
      alt={img.alt}
      width={img.width}
      height={img.height}
      loading="lazy"
      className="w-full h-auto rounded-2xl border border-slate-800"
    />
  );
  return (
    <figure className={`my-8 ${sizeCls}`}>
      {link ? <a href={safeHref(link)}>{pic}</a> : pic}
      {caption && <figcaption className="text-xs text-slate-400 mt-2 text-center">{caption}</figcaption>}
    </figure>
  );
}

function Gallery({ fields }) {
  const imgs = (fields.images || []).map((row) => ({ img: imageFrom(row), caption: row.caption })).filter((x) => x.img);
  if (!imgs.length) return null;
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" }[fields.columns] || "sm:grid-cols-3";
  const item = ({ img, caption }, i, cls) => (
    <figure key={i} className={cls}>
      <img src={img.url} alt={img.alt} loading="lazy" className="w-full h-full rounded-xl border border-slate-800 object-cover" />
      {caption && <figcaption className="text-xs text-slate-400 mt-1">{caption}</figcaption>}
    </figure>
  );
  if (fields.layout === "slider") {
    return (
      <div className="my-8 -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2">
        {imgs.map((x, i) => item(x, i, "snap-center shrink-0 w-4/5 sm:w-3/5"))}
      </div>
    );
  }
  if (fields.layout === "masonry") {
    const mcols = { 2: "sm:columns-2", 3: "sm:columns-3", 4: "sm:columns-4" }[fields.columns] || "sm:columns-3";
    return <div className={`my-8 columns-1 ${mcols} gap-3 [&>figure]:mb-3 [&>figure]:break-inside-avoid`}>{imgs.map((x, i) => item(x, i, ""))}</div>;
  }
  return <div className={`my-8 grid grid-cols-2 ${cols} gap-3`}>{imgs.map((x, i) => item(x, i, "aspect-square"))}</div>;
}

function Video({ fields }) {
  const src = embedUrl(fields.url);
  if (!src) return null;
  return (
    <figure className="my-8">
      <div className="aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
        <iframe
          src={src}
          title={fields.title || "Video"}
          className="w-full h-full"
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {fields.caption && <figcaption className="text-xs text-slate-400 mt-2 text-center">{fields.caption}</figcaption>}
    </figure>
  );
}

const BUTTON_STYLES = {
  primary: "bg-hive-yellow text-slate-900 hover:bg-yellow-300",
  outline: "border border-hive-yellow text-hive-yellow hover:bg-hive-yellow/10",
  link: "text-hive-yellow underline underline-offset-4 px-0",
};

function Button({ label, url, style = "primary", newTab }) {
  const href = safeHref(url);
  const cls = `inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors no-underline ${BUTTON_STYLES[style] || BUTTON_STYLES.primary}`;
  const ext = newTab || isExternal(href);
  return ext ? (
    <a href={href} className={cls} target={newTab ? "_blank" : undefined} rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {label}
    </Link>
  );
}

function Cta({ fields, lang }) {
  const variant = {
    highlight: "border border-hive-yellow/40 bg-hive-yellow/5",
    banner: "bg-hive-yellow text-slate-900 [&_p]:text-slate-800",
    subtle: "border border-slate-800 bg-slate-900/70",
  }[fields.variant] || "border border-hive-yellow/40 bg-hive-yellow/5";
  const banner = fields.variant === "banner";
  return (
    <aside className={`not-prose my-10 p-6 sm:p-8 rounded-2xl ${variant}`}>
      <h3 className={`text-xl sm:text-2xl font-semibold mb-2 ${banner ? "text-slate-900" : "text-slate-50"}`}>{fields.heading}</h3>
      {fields.text && <p className="text-sm sm:text-base text-slate-300 mb-5 whitespace-pre-line">{fields.text}</p>}
      <Button
        label={fields.buttonLabel || "Let's talk"}
        url={fields.buttonUrl || `/${lang}/contact`}
        style={banner ? "outline" : "primary"}
      />
    </aside>
  );
}

function pickServices(fields, services) {
  const ids = relIds(fields.services);
  if (!ids.length) return services.filter((s) => s.featuredOnHome);
  return ids.map((id) => services.find((s) => s.id === id)).filter(Boolean);
}

function ServicesWidget({ fields, services, lang }) {
  const list = pickServices(fields, services);
  if (!list.length) return null;
  return (
    <section className="not-prose my-10">
      {fields.heading && <h3 className="text-xl font-semibold text-slate-50 mb-4">{fields.heading}</h3>}
      {fields.layout === "list" ? (
        <ul className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/60">
          {list.map((s) => {
            const from = startingAt(s.plans, lang);
            return (
              <li key={s.slug}>
                <Link href={`/${lang}/services/${s.slug}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-800/50 transition">
                  <span>
                    <span className="block font-semibold text-slate-100">{s.shortTitle || s.title}</span>
                    <span className="block text-sm text-slate-400">{s.subtitle || s.description}</span>
                  </span>
                  {from && <span className="shrink-0 text-sm text-hive-yellow">{from}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((s) => (
            <ServiceCard key={s.slug} {...s} />
          ))}
        </div>
      )}
    </section>
  );
}

function PricingWidget({ fields, services }) {
  const ids = relIds(fields.services);
  const plans = ids
    .map((id) => services.find((s) => s.id === id))
    .filter(Boolean)
    .flatMap((s) => s.plans);
  if (!plans.length) return null;
  return (
    <section className="not-prose my-10">
      {fields.heading && <h3 className="text-xl font-semibold text-slate-50 mb-4">{fields.heading}</h3>}
      <PricingPlans plans={plans} />
    </section>
  );
}

const CALLOUT = {
  info: { icon: "💡", cls: "border-sky-500/50 bg-sky-500/5" },
  tip: { icon: "✅", cls: "border-emerald-500/50 bg-emerald-500/5" },
  warning: { icon: "⚠️", cls: "border-amber-500/50 bg-amber-500/5" },
  important: { icon: "🔴", cls: "border-rose-500/50 bg-rose-500/5" },
};

function Callout({ fields }) {
  const c = CALLOUT[fields.tone] || CALLOUT.info;
  return (
    <div className={`not-prose my-6 flex gap-3 p-4 rounded-xl border-l-4 ${c.cls}`}>
      <span aria-hidden="true">{c.icon}</span>
      <div className="text-slate-200">
        {fields.title && <p className="font-semibold text-slate-50 mb-1">{fields.title}</p>}
        <p className="whitespace-pre-line">{fields.text}</p>
      </div>
    </div>
  );
}

function Faq({ fields }) {
  const items = (fields.items || []).filter((i) => i.question);
  if (!items.length) return null;
  return (
    <section className="not-prose my-8">
      {fields.heading && <h3 className="text-xl font-semibold text-slate-50 mb-3">{fields.heading}</h3>}
      <div className="space-y-2">
        {items.map((item, i) => (
          <details key={i} className="group border border-slate-800 rounded-xl overflow-hidden">
            <summary className="flex justify-between items-center gap-4 px-4 py-3 cursor-pointer bg-slate-900/70 hover:bg-slate-800 font-medium text-slate-100 list-none">
              {item.question}
              <span className="text-hive-yellow transition group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <div className="px-4 py-3 text-slate-300 leading-relaxed whitespace-pre-line">{item.answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

const RATIO = {
  "50-50": "sm:grid-cols-2",
  "60-40": "sm:grid-cols-[3fr_2fr]",
  "40-60": "sm:grid-cols-[2fr_3fr]",
  "67-33": "sm:grid-cols-[2fr_1fr]",
  "33-67": "sm:grid-cols-[1fr_2fr]",
  "33-33-33": "sm:grid-cols-3",
};

function Columns({ fields, converters }) {
  const cols = fields.columns || [];
  if (!cols.length) return null;
  return (
    <div className={`my-8 grid gap-6 ${RATIO[fields.ratio] || RATIO["50-50"]}`}>
      {cols.map((col, i) => (
        <div key={i} className="cms-content">
          {col.content ? <RichText data={col.content} converters={converters} disableContainer /> : null}
        </div>
      ))}
    </div>
  );
}

function PullQuote({ fields }) {
  return (
    <figure className="not-prose my-10 border-l-4 border-hive-yellow pl-6">
      <blockquote className="text-xl sm:text-2xl font-medium text-slate-50 leading-snug">“{fields.quote}”</blockquote>
      {(fields.author || fields.role) && (
        <figcaption className="mt-3 text-sm text-slate-400">
          {fields.author && <span className="text-slate-200 font-semibold">{fields.author}</span>}
          {fields.author && fields.role && " · "}
          {fields.role}
        </figcaption>
      )}
    </figure>
  );
}

const DIVIDER = {
  solid: "border-t border-slate-700",
  dashed: "border-t border-dashed border-slate-700",
  dots: "border-0 text-center text-slate-500 tracking-[1em] before:content-['•••']",
  gradient: "h-px border-0 bg-gradient-to-r from-transparent via-hive-yellow/60 to-transparent",
  space: "h-8 border-0",
};

function Code({ fields }) {
  return (
    <pre className="not-prose my-6 bg-slate-950 border border-slate-800 rounded-xl p-4 overflow-x-auto text-sm">
      <code className="font-mono text-slate-200" data-language={fields.language}>
        {fields.code}
      </code>
    </pre>
  );
}

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" };

// ─── converters ───────────────────────────────────────────────────────────

function internalDocToHref(lang) {
  return ({ linkNode }) => {
    const { relationTo, value } = linkNode.fields.doc || {};
    const slug = value && typeof value === "object" ? value.slug : null;
    if (!slug) return "#";
    if (relationTo === "posts") return `/${lang}/blog/${slug}`;
    if (relationTo === "services") return `/${lang}/services/${slug}`;
    return "#";
  };
}

/** CSS for a text node's color/highlight state ($: { color: "yellow" }). */
function textStateStyle(state) {
  if (!state) return null;
  const style = {};
  for (const [key, value] of Object.entries(state)) {
    const css = TEXT_STATES[key]?.[value]?.css;
    if (!css) continue;
    for (const [prop, v] of Object.entries(css)) {
      style[prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    }
  }
  return Object.keys(style).length ? style : null;
}

const fileUrl = (f) => (f && typeof f === "object" ? f.url : null);

function buildConverters({ lang, services, postId }) {
  const converters = ({ defaultConverters }) => ({
    ...defaultConverters,
    text: (args) => {
      let out = defaultConverters.text(args);
      if (args.node.format & 128) out = <mark>{out}</mark>;
      const style = textStateStyle(args.node.$);
      return style ? <span style={style}>{out}</span> : out;
    },
    ...LinkJSXConverter({ internalDocToHref: internalDocToHref(lang) }),
    upload: ({ node }) => {
      const img = imageFrom({ image: node.value, alt: node.fields?.alt });
      return img ? <Figure img={img} caption={node.fields?.caption} /> : null;
    },
    blocks: {
      postImage: ({ node }) => {
        const img = imageFrom(node.fields);
        return img ? <Figure img={img} caption={node.fields.caption} size={node.fields.size} link={node.fields.link} /> : null;
      },
      gallery: ({ node }) => <Gallery fields={node.fields} />,
      video: ({ node }) => <Video fields={node.fields} />,
      button: ({ node }) => (
        <div className={`not-prose my-6 ${ALIGN[node.fields.align] || ALIGN.left}`}>
          <Button {...node.fields} />
        </div>
      ),
      cta: ({ node }) => <Cta fields={node.fields} lang={lang} />,
      services: ({ node }) => <ServicesWidget fields={node.fields} services={services} lang={lang} />,
      pricing: ({ node }) => <PricingWidget fields={node.fields} services={services} />,
      callout: ({ node }) => <Callout fields={node.fields} />,
      faq: ({ node }) => <Faq fields={node.fields} />,
      columns: ({ node }) => <Columns fields={node.fields} converters={converters} />,
      pullQuote: ({ node }) => <PullQuote fields={node.fields} />,
      divider: ({ node }) => <hr className={`my-10 ${DIVIDER[node.fields.style] || DIVIDER.solid}`} />,
      Code: ({ node }) => <Code fields={node.fields} />,
      gif: ({ node }) => {
        const src = fileUrl(node.fields.file) || node.fields.url;
        return src ? (
          <Figure img={{ url: src, alt: node.fields.alt || node.fields.file?.alt || "" }} caption={node.fields.caption} />
        ) : null;
      },
      audio: ({ node }) => (
        <AudioEmbed src={fileUrl(node.fields.file) || node.fields.url} title={node.fields.title} caption={node.fields.caption} />
      ),
      download: ({ node }) => (
        <Download file={node.fields.file} label={node.fields.label} description={node.fields.description} />
      ),
      poll: ({ node }) => (
        <Poll
          postId={postId}
          pollId={node.fields.id}
          question={node.fields.question}
          options={node.fields.options || []}
          showResults={node.fields.showResults}
          lang={lang}
        />
      ),
      beforeAfter: ({ node }) => (
        <BeforeAfter
          before={imageFrom({ image: node.fields.before })}
          after={imageFrom({ image: node.fields.after })}
          beforeLabel={node.fields.beforeLabel || undefined}
          afterLabel={node.fields.afterLabel || undefined}
          caption={node.fields.caption}
        />
      ),
      socialEmbed: ({ node }) => <SocialEmbed url={node.fields.url} caption={node.fields.caption} />,
      html: ({ node }) => <HtmlEmbed html={node.fields.html} height={node.fields.height} />,
      linkPreview: ({ node }) => (
        <LinkPreview
          url={node.fields.url}
          title={node.fields.title}
          description={node.fields.description}
          image={typeof node.fields.image === "object" ? node.fields.image : null}
        />
      ),
    },
  });
  return converters;
}

export default function PostRichText({ data, lang = "en", services = [], postId = null }) {
  if (!data?.root) return null;
  return (
    <RichText
      data={data}
      converters={buildConverters({ lang, services, postId })}
      className="cms-content cms-post"
    />
  );
}

/** FAQPage JSON-LD from the post's FAQ blocks (null when there are none). */
export function faqSchemaFromContent(data) {
  const questions = [];
  const walk = (node) => {
    if (!node) return;
    if (node.type === "block" && node.fields?.blockType === "faq") {
      for (const item of node.fields.items || []) {
        if (item.question && item.answer) {
          questions.push({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          });
        }
      }
    }
    (node.children || []).forEach(walk);
  };
  walk(data?.root);
  return questions.length
    ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions }
    : null;
}
