'use client'

import { useFormFields } from '@payloadcms/ui'

type Node = { type?: string; text?: string; tag?: string; children?: Node[]; fields?: Record<string, any> }

function walk(node: Node | undefined, visit: (n: Node) => void) {
  if (!node) return
  visit(node)
  for (const c of node.children || []) walk(c, visit)
}

/**
 * Live SEO checks in the post's SEO tab. Advisory only — nothing blocks
 * saving. Mirrors the checks the Operations Hub editor used to show.
 */
export function SeoChecklist() {
  const v = useFormFields(([fields]) => ({
    title: fields.title?.value as string | undefined,
    metaTitle: fields.metaTitle?.value as string | undefined,
    metaDescription: fields.metaDescription?.value as string | undefined,
    excerpt: fields.excerpt?.value as string | undefined,
    slug: fields.slug?.value as string | undefined,
    cover: fields.coverImage?.value,
    content: fields.content?.value as { root?: Node } | undefined,
    categories: fields.categories?.value as unknown[] | undefined,
  }))

  let words = 0
  let h2 = 0
  let internalLinks = 0
  let images = 0
  let imagesNoAlt = 0
  walk(v.content?.root, (n) => {
    if (n.type === 'text' && n.text) words += n.text.split(/\s+/).filter(Boolean).length
    if (n.type === 'heading' && n.tag === 'h2') h2 += 1
    if ((n.type === 'link' || n.type === 'autolink') && n.fields) {
      const url: string = n.fields.url || ''
      if (n.fields.linkType === 'internal' || url.startsWith('/') || url.includes('hivemediastop.com')) internalLinks += 1
    }
    if (n.type === 'upload') images += 1
    if (n.type === 'block' && ['postImage', 'gif'].includes(n.fields?.blockType)) {
      images += 1
      if (!n.fields?.alt && !n.fields?.image?.alt) imagesNoAlt += 1
    }
  })

  const title = v.metaTitle || v.title || ''
  const desc = v.metaDescription || v.excerpt || ''
  const checks: [boolean, string][] = [
    [title.length >= 30 && title.length <= 60, `SEO title 30–60 characters (now ${title.length})`],
    [desc.length >= 120 && desc.length <= 160, `Meta description 120–160 characters (now ${desc.length})`],
    [Boolean(v.slug) && /^[a-z0-9-]+$/.test(v.slug || '') && (v.slug || '').length <= 75, 'Short, clean slug (lowercase, hyphens)'],
    [Boolean(v.cover), 'Cover image set'],
    [words >= 600, `At least 600 words (now ${words})`],
    [h2 >= 2, `At least 2 H2 sections (now ${h2})`],
    [internalLinks >= 1, `At least one link to another page of the site (now ${internalLinks})`],
    [images === 0 || imagesNoAlt === 0, 'All images have alt text'],
    [Boolean(v.categories?.length), 'Has a category'],
  ]
  const score = Math.round((checks.filter(([ok]) => ok).length / checks.length) * 100)
  const color = score >= 80 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'

  return (
    <div style={{ marginBottom: 24, padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <strong style={{ fontSize: 28, color }}>{score}</strong>
        <span>SEO score — advisory checks, updated as you write</span>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {checks.map(([ok, label]) => (
          <li key={label} style={{ display: 'flex', gap: 8 }}>
            <span aria-hidden="true">{ok ? '✅' : '⬜'}</span>
            <span style={{ opacity: ok ? 0.7 : 1 }}>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
