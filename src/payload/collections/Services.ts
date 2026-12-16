import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../revalidate'

/**
 * Services shown on /services, /services/[slug], the home page and industry
 * pages. Text fields are localized (en / es / de); switch locale in the admin
 * header to edit each translation.
 */
export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'order', 'featuredOnHome', 'updatedAt'],
    preview: (doc) => (doc?.slug ? `/en/services/${doc.slug}` : null),
  },
  defaultSort: 'order',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'URL segment: /services/<slug>. Changing it breaks existing links.' },
        },
        {
          name: 'order',
          type: 'number',
          defaultValue: 100,
          admin: { description: 'Lower numbers show first.' },
        },
        {
          name: 'featuredOnHome',
          type: 'checkbox',
          defaultValue: false,
          label: 'Featured on home page',
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Card',
          description: 'What shows on the service card (home, /services, related services).',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            { name: 'shortTitle', type: 'text', required: true, localized: true },
            { name: 'subtitle', type: 'text', localized: true },
            { name: 'description', type: 'textarea', required: true, localized: true },
            {
              name: 'bullets',
              type: 'array',
              localized: true,
              labels: { singular: 'Bullet', plural: 'Bullets' },
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional. Shown on the card and in the service page hero.' },
            },
          ],
        },
        {
          label: 'Page',
          description: 'The /services/<slug> page.',
          fields: [
            { name: 'heroTagline', type: 'text', required: true, localized: true },
            { name: 'heroDescription', type: 'textarea', required: true, localized: true },
            {
              name: 'includes',
              label: "What's included",
              type: 'array',
              localized: true,
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            {
              name: 'process',
              label: 'Our process',
              type: 'array',
              localized: true,
              admin: { description: 'Steps are numbered in the order listed.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea', required: true },
              ],
            },
            {
              name: 'content',
              label: 'Extra content',
              type: 'richText',
              localized: true,
              admin: {
                description: 'Optional free-form section (text, images, links) shown after the process.',
              },
            },
            { name: 'idealFor', label: 'Who this is for', type: 'textarea', localized: true },
            {
              name: 'relatedServices',
              type: 'relationship',
              relationTo: 'services',
              hasMany: true,
              maxRows: 3,
            },
          ],
        },
        {
          label: 'Pricing',
          fields: [
            {
              name: 'plans',
              type: 'array',
              labels: { singular: 'Plan', plural: 'Plans' },
              admin: {
                description:
                  'All prices are USD and shown as "Starting at $x.xx" (with "/mo" for monthly plans).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'key',
                      type: 'text',
                      required: true,
                      admin: { description: 'Stable id, e.g. "website".', width: '30%' },
                    },
                    {
                      name: 'amount',
                      label: 'Starting at (USD)',
                      type: 'number',
                      required: true,
                      min: 0,
                      admin: { step: 0.01, width: '30%' },
                    },
                    {
                      name: 'interval',
                      type: 'select',
                      defaultValue: 'once',
                      options: [
                        { label: 'One-time', value: 'once' },
                        { label: 'Monthly', value: 'month' },
                      ],
                      admin: { width: '40%' },
                    },
                  ],
                },
                { name: 'name', type: 'text', required: true, localized: true },
                { name: 'description', type: 'textarea', localized: true },
                {
                  name: 'features',
                  type: 'array',
                  localized: true,
                  fields: [{ name: 'text', type: 'text', required: true }],
                },
                {
                  name: 'showOnServicesPage',
                  label: 'Also show in the pricing section of /services',
                  type: 'checkbox',
                  defaultValue: true,
                },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', required: true, localized: true },
            { name: 'metaDescription', type: 'textarea', required: true, localized: true },
          ],
        },
      ],
    },
  ],
}
