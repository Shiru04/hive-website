import type { CollectionConfig } from 'payload'
import { authenticated } from '../access'
import { isAdmin, roleOf } from '../roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    defaultColumns: ['email', 'name', 'role'],
  },
  // API keys let automations (scripts, AI agents) create and edit posts
  // through the REST API with the same permissions as the user's role.
  auth: { useAPIKey: true },
  access: {
    read: authenticated,
    create: isAdmin,
    // Users can edit themselves; only admins edit others.
    update: ({ req }) => (roleOf(req.user) === 'admin' ? true : { id: { equals: req.user?.id } }),
    delete: isAdmin,
    admin: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'writer',
      saveToJWT: true,
      access: { update: ({ req }) => roleOf(req.user) === 'admin' },
      options: [
        { label: 'Admin — everything, including users', value: 'admin' },
        { label: 'Editor — all posts, publish, categories', value: 'editor' },
        { label: 'Writer — own posts, can publish', value: 'writer' },
        { label: 'Guest writer — own drafts, cannot publish', value: 'guest' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
