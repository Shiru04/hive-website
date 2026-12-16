import { APIError } from 'payload'
import type { Access, CollectionBeforeChangeHook, CollectionConfig, FieldHook } from 'payload'
import {
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  LinkFeature,
  TextStateFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { authenticated } from '../access'
import { isAdminOrEditorField, ownPostsOrEditor, roleOf } from '../roles'
import { revalidateAfterChange, revalidateAfterDelete } from '../revalidate'
import { postBlocks } from '../blocks/postBlocks'
import { TEXT_STATES } from '../textStates.js'

/** Public site sees published posts only; signed-in users see drafts too. */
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

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

const beforeChange: CollectionBeforeChangeHook = async ({ data, req, operation, originalDoc }) => {
  // Reading time
  const root = (data?.content as { root?: unknown } | undefined)?.root
  if (root) data.readingTime = Math.max(1, Math.round(countWords(root) / 220))

  // Owner + default author on create
  if (operation === 'create' && req.user) {
    data.createdBy = req.user.id
    if (!data.author) {
      const { docs } = await req.payload.find({
        collection: 'authors',
        where: { user: { equals: req.user.id } },
        limit: 1,
        depth: 0,
        req,
      })
      if (docs[0]) data.author = docs[0].id
    }
  }

  // Keep old slugs of published posts so their URLs redirect to the new one.
  if (operation === 'update' && originalDoc?.slug && data.slug && data.slug !== originalDoc.slug && originalDoc._status === 'published') {
    data.previousSlugs = [...new Set([...(originalDoc.previousSlugs || []), originalDoc.slug])].filter((s) => s !== data.slug)
  }

  // Guest writers can save drafts but not publish.
  if (roleOf(req.user) === 'guest' && data._status === 'published' && originalDoc?._status !== 'published') {
    throw new APIError('Guest writers cannot publish. Save as draft and ask an editor to publish it.', 403)
  }
  return data
}

const slugFromTitle: FieldHook = ({ value, data }) =>
  value ? slugify(String(value)) : data?.title ? slugify(String(data.title)) : value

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
    group: 'Blog',
    defaultColumns: ['title', 'author', '_status', 'featured', 'publishedAt'],
    listSearchableFields: ['title', 'slug', 'excerpt'],
    preview: (doc, { locale }) =>
      doc?.slug ? `/api/preview?path=${encodeURIComponent(`/${locale || 'en'}/blog/${doc.slug}`)}` : null,
  },
  defaultSort: '-publishedAt',
  versions: {
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  access: {
    read: publishedOrSignedIn,
    create: authenticated,
    update: ownPostsOrEditor,
    delete: ownPostsOrEditor,
  },
  hooks: {
    beforeChange: [beforeChange],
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
              admin: { description: 'Short summary for the blog list, RSS and social previews.' },
            },
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
            {
              name: 'content',
              type: 'richText',
              localized: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures.filter((f) => f.key !== 'heading' && f.key !== 'link'),
                  LinkFeature({ enabledCollections: ['posts', 'services'] }),
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  EXPERIMENTAL_TableFeature(),
                  TextStateFeature({ state: TEXT_STATES }),
                  BlocksFeature({ blocks: postBlocks }),
                ],
              }),
            },
          ],
        },
        {
          label: 'Related',
          fields: [
            {
              name: 'relatedPosts',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              maxRows: 3,
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
              admin: { description: 'Leave empty to pick automatically by category and tags.' },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seoChecklist',
              type: 'ui',
              admin: { components: { Field: './payload/components/SeoChecklist#SeoChecklist' } },
            },
            { name: 'metaTitle', type: 'text', localized: true, admin: { description: 'Defaults to the title. ~60 characters.' } },
            {
              name: 'metaDescription',
              type: 'textarea',
              localized: true,
              admin: { description: 'Defaults to the excerpt. ~155 characters.' },
            },
            { name: 'ogImage', type: 'upload', relationTo: 'media', admin: { description: 'Defaults to the cover image.' } },
            { name: 'canonicalUrl', type: 'text', admin: { description: 'Only if this post was first published elsewhere.' } },
            { name: 'noindex', type: 'checkbox', label: 'Hide from search engines' },
          ],
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      hooks: { beforeValidate: [slugFromTitle] },
      admin: { position: 'sidebar', description: 'URL: /blog/<slug>. Filled from the title if empty.' },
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
    { name: 'author', type: 'relationship', relationTo: 'authors', admin: { position: 'sidebar' } },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    { name: 'tags', type: 'text', hasMany: true, admin: { position: 'sidebar' } },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Featured (pinned to the top of the blog)',
      access: { update: isAdminOrEditorField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'allowComments',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes, calculated on save.' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      access: { update: isAdminOrEditorField },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'previousSlugs',
      type: 'text',
      hasMany: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Old URLs that redirect to this post.',
        condition: (data) => Boolean(data?.previousSlugs?.length),
      },
    },
    // Legacy byline (imported posts). New posts use the Author relationship.
    { name: 'authorName', type: 'text', admin: { hidden: true } },
    {
      name: 'importedFrom',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true, condition: (data) => Boolean(data?.importedFrom) },
    },
  ],
}
