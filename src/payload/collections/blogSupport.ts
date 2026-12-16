import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../access'
import { isAdminOrEditor } from '../roles'
import { revalidateAfterChange, revalidateAfterDelete } from '../revalidate'

/**
 * Collections that support the blog: authors, categories, downloadable
 * files, reader comments, newsletter subscribers, per-post stats and poll
 * votes. Public writes (comments, likes, votes, subscriptions) only happen
 * through the site's /api/blog/* routes, which validate input and use
 * overrideAccess — the collections themselves only accept CMS users.
 */

const slugField = {
  name: 'slug',
  type: 'text' as const,
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar' as const },
}

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: { useAsTitle: 'name', group: 'Blog', defaultColumns: ['name', 'slug', 'title'] },
  access: { read: anyone, create: isAdminOrEditor, update: authenticated, delete: isAdminOrEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField,
    { name: 'title', type: 'text', localized: true, admin: { description: 'e.g. Founder, Performance Marketing Lead' } },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea', localized: true },
    {
      name: 'links',
      type: 'group',
      fields: [
        { name: 'website', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'x', type: 'text', label: 'X / Twitter' },
        { name: 'instagram', type: 'text' },
      ],
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', description: 'CMS account of this author (new posts default to it).' },
    },
  ],
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: { useAsTitle: 'name', group: 'Blog', defaultColumns: ['name', 'slug', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField,
    { name: 'description', type: 'textarea', localized: true },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
}

export const Files: CollectionConfig = {
  slug: 'files',
  labels: { singular: 'File', plural: 'Files' },
  admin: {
    group: 'Content',
    description: 'GIFs, audio, PDFs and other downloads. Stored as-is (no resizing). Use Media for regular images.',
    defaultColumns: ['filename', 'title', 'mimeType', 'filesize'],
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  upload: {
    mimeTypes: [
      'image/gif',
      'image/svg+xml',
      'audio/*',
      'video/mp4',
      'video/webm',
      'application/pdf',
      'application/zip',
      'application/vnd.openxmlformats-officedocument.*',
      'application/msword',
      'application/vnd.ms-excel',
      'text/csv',
    ],
  },
  fields: [
    { name: 'title', type: 'text', localized: true },
    { name: 'alt', type: 'text', localized: true, admin: { description: 'For GIFs: describe the animation.' } },
  ],
}

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'body',
    group: 'Blog',
    defaultColumns: ['body', 'authorName', 'post', 'status', 'createdAt'],
    description: 'Reader comments. New comments wait here as "Pending" until approved.',
  },
  defaultSort: '-createdAt',
  access: {
    read: ({ req }) => (req.user ? true : { status: { equals: 'approved' } }),
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true, index: true },
    { name: 'parent', type: 'relationship', relationTo: 'comments', admin: { description: 'Reply to this comment.' } },
    { name: 'authorName', type: 'text', required: true },
    {
      name: 'authorEmail',
      type: 'email',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: 'Never shown publicly.' },
    },
    { name: 'body', type: 'textarea', required: true, maxLength: 3000 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Spam', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'isTeamReply', type: 'checkbox', label: 'Reply from Hive Media', admin: { position: 'sidebar' } },
    { name: 'locale', type: 'text', admin: { position: 'sidebar', readOnly: true } },
  ],
}

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    group: 'Blog',
    defaultColumns: ['email', 'status', 'locale', 'createdAt'],
    description: 'Newsletter sign-ups from the blog. Export to your email tool from the list view.',
  },
  access: { read: authenticated, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'unsubscribed'],
      admin: { position: 'sidebar' },
    },
    { name: 'locale', type: 'text', admin: { position: 'sidebar' } },
    { name: 'source', type: 'text', admin: { description: 'Page where they subscribed.' } },
    { name: 'unsubscribeToken', type: 'text', index: true, admin: { readOnly: true, hidden: true } },
  ],
}

export const PostStats: CollectionConfig = {
  slug: 'post-stats',
  labels: { singular: 'Post stats', plural: 'Post stats' },
  admin: { group: 'Blog', defaultColumns: ['post', 'views', 'likes', 'updatedAt'], description: 'Views and likes per post (updated by the site).' },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true, unique: true, index: true },
    { name: 'views', type: 'number', defaultValue: 0 },
    { name: 'likes', type: 'number', defaultValue: 0 },
  ],
}

export const PollVotes: CollectionConfig = {
  slug: 'poll-votes',
  admin: { group: 'Blog', hidden: ({ user }) => !user, defaultColumns: ['pollId', 'option', 'createdAt'] },
  access: { read: authenticated, create: authenticated, update: authenticated, delete: authenticated },
  indexes: [{ fields: ['pollId', 'voter'], unique: true }],
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true },
    { name: 'pollId', type: 'text', required: true, index: true },
    { name: 'option', type: 'number', required: true },
    { name: 'voter', type: 'text', required: true, admin: { description: 'Anonymous hash, one vote per reader.' } },
  ],
}
