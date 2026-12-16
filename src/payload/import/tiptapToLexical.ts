/**
 * Converts blog content written in the Operations Hub editor (TipTap JSON)
 * to Payload Lexical JSON, mapping the hub's custom blocks to the post blocks
 * in src/payload/blocks/postBlocks.ts. Used once, to import existing posts.
 *
 * Unknown nodes degrade to their text so nothing is silently dropped.
 */
import { randomBytes } from 'crypto'

type TT = {
  type: string
  text?: string
  attrs?: Record<string, any>
  marks?: { type: string; attrs?: Record<string, any> }[]
  content?: TT[]
}
type LNode = Record<string, any>

const FORMAT: Record<string, number> = {
  bold: 1,
  italic: 2,
  strike: 4,
  underline: 8,
  code: 16,
  subscript: 32,
  superscript: 64,
  highlight: 128,
}

const blockId = () => randomBytes(12).toString('hex')

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

const textNode = (text: string, format = 0): LNode => ({
  type: 'text',
  text,
  format,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})

const paragraph = (children: LNode[]): LNode => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children,
})

const block = (blockType: string, fields: Record<string, any>): LNode => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { id: blockId(), blockName: '', blockType, ...fields },
})

/** Plain text of a TipTap subtree. */
export function plainText(node?: TT | null): string {
  if (!node) return ''
  if (node.type === 'text') return node.text || ''
  if (node.type === 'hardBreak') return '\n'
  const inner = (node.content || []).map(plainText)
  const blockish = ['paragraph', 'heading', 'listItem', 'blockquote', 'doc', 'tableRow']
  return blockish.includes(node.type) ? inner.join(node.type === 'doc' ? '\n\n' : '\n') : inner.join('')
}

function parseJsonAttr<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return (value as T) ?? fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function safeUrl(href = ''): string {
  if (!href) return ''
  if (/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(href)) return href
  return `https://${href}`
}

/** Inline content (text with marks, links, line breaks). */
function inline(nodes: TT[] = []): LNode[] {
  const out: LNode[] = []
  for (const n of nodes) {
    if (n.type === 'hardBreak') {
      out.push({ type: 'linebreak', version: 1 })
      continue
    }
    if (n.type !== 'text') {
      // Inline image or unexpected inline node: keep its text.
      const t = plainText(n)
      if (t) out.push(textNode(t))
      continue
    }
    const marks = n.marks || []
    const format = marks.reduce((acc, m) => acc | (FORMAT[m.type] || 0), 0)
    const t = textNode(n.text || '', format)
    const link = marks.find((m) => m.type === 'link')
    if (link) {
      const url = safeUrl(link.attrs?.href)
      const prev = out[out.length - 1]
      // Merge adjacent text runs that share the same link.
      if (prev?.type === 'link' && prev.fields.url === url) {
        prev.children.push(t)
      } else {
        out.push({
          ...base,
          type: 'link',
          version: 3,
          fields: { linkType: 'custom', url, newTab: link.attrs?.target === '_blank' },
          children: [t],
        })
      }
    } else {
      out.push(t)
    }
  }
  return out
}

/** Flattens paragraphs inside a container (quote, list item) into one inline run. */
function flattenParagraphs(nodes: TT[] = []): LNode[] {
  const out: LNode[] = []
  nodes.forEach((n, i) => {
    if (i > 0) out.push({ type: 'linebreak', version: 1 })
    out.push(...(n.type === 'paragraph' || n.type === 'heading' ? inline(n.content) : inline([{ type: 'text', text: plainText(n) }])))
  })
  return out
}

function list(node: TT, listType: 'bullet' | 'number' | 'check'): LNode {
  const items: LNode[] = []
  let value = 1
  for (const item of node.content || []) {
    const text = (item.content || []).filter((c) => !['bulletList', 'orderedList', 'taskList'].includes(c.type))
    const nested = (item.content || []).filter((c) => ['bulletList', 'orderedList', 'taskList'].includes(c.type))
    items.push({
      ...base,
      type: 'listitem',
      value: value++,
      ...(listType === 'check' && { checked: Boolean(item.attrs?.checked) }),
      children: flattenParagraphs(text),
    })
    for (const sub of nested) {
      // Lexical nests a list inside its own list item.
      items.push({ ...base, type: 'listitem', value: value++, children: [convertBlock(sub)].flat() })
    }
  }
  return {
    ...base,
    type: 'list',
    listType,
    start: Number(node.attrs?.start) || 1,
    tag: listType === 'number' ? 'ol' : 'ul',
    children: items,
  }
}

function table(node: TT): LNode {
  return {
    ...base,
    type: 'table',
    children: (node.content || []).map((row) => ({
      ...base,
      type: 'tablerow',
      children: (row.content || []).map((cell) => ({
        ...base,
        type: 'tablecell',
        headerState: cell.type === 'tableHeader' ? 1 : 0,
        colSpan: Number(cell.attrs?.colspan) || 1,
        rowSpan: Number(cell.attrs?.rowspan) || 1,
        backgroundColor: null,
        children: (cell.content?.length ? cell.content : [{ type: 'paragraph' }]).map((p) =>
          paragraph(p.type === 'paragraph' ? inline(p.content) : inline([{ type: 'text', text: plainText(p) }])),
        ),
      })),
    })),
  }
}

/** Lexical root from a plain string (blank lines = paragraphs). */
export function richTextFromString(text = ''): { root: LNode } {
  const paras = String(text)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
  return {
    root: {
      ...base,
      type: 'root',
      children: (paras.length ? paras : ['']).map((p) => {
        const parts = p.split('\n')
        const children: LNode[] = []
        parts.forEach((part, i) => {
          if (i) children.push({ type: 'linebreak', version: 1 })
          if (part) children.push(textNode(part))
        })
        return paragraph(children)
      }),
    },
  }
}

function convertBlock(node: TT): LNode | LNode[] {
  const a = node.attrs || {}
  switch (node.type) {
    case 'paragraph':
      return paragraph(inline(node.content))
    case 'heading': {
      const level = Math.min(Math.max(Number(a.level) || 2, 2), 4)
      return { ...base, type: 'heading', tag: `h${level}`, children: inline(node.content) }
    }
    case 'bulletList':
      return list(node, 'bullet')
    case 'orderedList':
      return list(node, 'number')
    case 'taskList':
      return list(node, 'check')
    case 'blockquote':
      return { ...base, type: 'quote', children: flattenParagraphs(node.content) }
    case 'horizontalRule':
      return { type: 'horizontalrule', version: 1 }
    case 'dividerBlock':
      return block('divider', { style: ['solid', 'dashed', 'dots', 'gradient', 'space'].includes(a.style) ? a.style : 'solid' })
    case 'codeBlock':
      return block('Code', { language: a.language || 'plaintext', code: plainText(node) })
    case 'table':
      return table(node)
    case 'image':
    case 'imageBlock':
      if (!a.src) return []
      return block('postImage', {
        url: a.src,
        alt: a.alt || '',
        caption: a.caption || (node.type === 'image' ? a.title || '' : ''),
        size: a.alignment === 'full' || a.alignment === 'wide' ? 'wide' : 'normal',
      })
    case 'youtube':
    case 'videoEmbed':
      if (!a.src) return []
      return block('video', { url: a.src, title: a.title || '' })
    case 'galleryBlock': {
      const images = parseJsonAttr<{ url?: string; alt?: string; caption?: string }[]>(a.images, [])
        .filter((i) => i?.url)
        .map((i) => ({ id: blockId(), url: i.url, alt: i.alt || '', caption: i.caption || '' }))
      if (!images.length) return []
      return block('gallery', { layout: 'grid', columns: String([2, 3, 4].includes(Number(a.columns)) ? a.columns : 3), images })
    }
    case 'calloutBlock': {
      const tone = a.calloutType || a.type || 'info'
      return block('callout', {
        tone: ['info', 'tip', 'warning', 'important'].includes(tone) ? tone : 'info',
        text: a.text || plainText(node),
      })
    }
    case 'callToAction':
    case 'ctaBlock':
      return block('cta', {
        heading: a.heading || a.title || "Let's talk",
        text: a.subtitle || a.text || '',
        buttonLabel: a.buttonLabel || "Let's talk",
        buttonUrl: a.buttonUrl || a.href || '',
        variant: 'highlight',
      })
    case 'accordionBlock': {
      const items = parseJsonAttr<{ question?: string; answer?: string }[]>(a.items, [])
        .filter((i) => i?.question)
        .map((i) => ({ id: blockId(), question: i.question, answer: i.answer || '' }))
      if (!items.length) return []
      return block('faq', { items })
    }
    case 'columnLayout':
    case 'columnsBlock': {
      const left = a.leftContent ?? a.columns?.[0]?.content ?? ''
      const right = a.rightContent ?? a.columns?.[1]?.content ?? ''
      const ratio = a.ratio || a.layout || '50-50'
      return block('columns', {
        ratio: ['50-50', '60-40', '40-60', '67-33', '33-67', '33-33-33'].includes(ratio) ? ratio : '50-50',
        columns: [left, right].map((c) => ({ id: blockId(), content: richTextFromString(String(c)) })),
      })
    }
    default: {
      // Unknown block: keep its text as a paragraph.
      const t = plainText(node).trim()
      return t ? paragraph([textNode(t)]) : []
    }
  }
}

/** TipTap doc (or legacy plain string) → Lexical editor state. */
export function tiptapToLexical(content: unknown): { root: LNode } {
  if (typeof content === 'string') return richTextFromString(content)
  const doc = content as TT | null
  const children = (doc?.content || []).flatMap((n) => convertBlock(n))
  return {
    root: { ...base, type: 'root', children: children.length ? children : [paragraph([])] },
  }
}
