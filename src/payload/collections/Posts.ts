import type { Access, CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import {
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { authenticated } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../revalidate'
import { postBlocks } from '../blocks/postBlocks'

/** Public site sees published posts only; signed-in editors see drafts too. */
const publishedOrSignedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

/** Words in a Lexical tree, for the "x min read" label. */
function countWords(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  const n = node as { text?: unknown; children?: unknown[]; fields?: Record<string, unknown> }
  let words = typeof n.text === 'string' ? n.text.split(/\s+/).filter(Boolean).length : 0
  for (const child of n.children || []) words += countWords(child)
  for (const value of Object.values(n.fields || {})) {
    if (typeof value === 'string') words += value.split(/\s+/).filter(Boolean).length
  }
  return words
}

const setReadingTime: CollectionBeforeChangeHook = ({ data }) => {
  const root = (data?.content as { root?: unknown } | undefined)?.root
  if (root) data.readingTime = Math.max(1, Math.round(countWords(root) / 220))
  return data
}

/**
 * Blog posts at /<lang>/blog/<slug>. Text is localized (en / es / de) with
 * fallback to English, so a post written in one language shows everywhere
 * until it is translated.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Blog posts' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', '_status', 'publishedAt', 'updatedAt'],
    preview: (doc, { locale }) =>
      doc?.slug ? `/api/preview?path=${encodeURIComponent(`/${locale || 'en'}/blog/${doc.slug}`)}` : null,
  },
  defaultSort: '-publishedAt',
  versions: {
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  access: {
    read: publishedOrSignedIn,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [setReadingTime],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              localized: true,
              admin: { description: 'Short summary for the blog list and social previews.' },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'content',
              type: 'richText',
              localized: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures.filter((f) => f.key !== 'heading'),
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  EXPERIMENTAL_TableFeature(),
                  BlocksFeature({ blocks: postBlocks }),
                ],
              }),
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', localized: true, admin: { description: 'Defaults to the title.' } },
            {
              name: 'metaDescription',
              type: 'textarea',
              localized: true,
              admin: { description: 'Defaults to the excerpt. ~155 characters.' },
            },
            { name: 'ogImage', type: 'upload', relationTo: 'media', admin: { description: 'Defaults to the cover image.' } },
            { name: 'noindex', type: 'checkbox', label: 'Hide from search engines' },
          ],
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL: /blog/<slug>. Lowercase, hyphens.' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
      hooks: {
        beforeChange: [
          ({ value, siblingData }) =>
            value || (siblingData?._status === 'published' ? new Date().toISOString() : value),
        ],
      },
    },
    { name: 'authorName', type: 'text', defaultValue: 'Hive Media', admin: { position: 'sidebar' } },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes, calculated on save.' },
    },
    {
      name: 'importedFrom',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true, condition: (data) => Boolean(data?.importedFrom) },
    },
  ],
}
