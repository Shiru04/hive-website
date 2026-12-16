import type { Block, Field } from 'payload'
import { CodeBlock } from '@payloadcms/richtext-lexical'

/**
 * Blocks available inside a blog post ("+" menu or "/" in the editor).
 * Each one has a matching React converter in src/components/blog/PostRichText.jsx.
 *
 * Images can be a Media upload or, for posts imported from the Operations
 * Hub, an external URL. New content should use the upload.
 */

const imageSource: Field[] = [
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    admin: { description: 'Upload or pick an image from Media.' },
  },
  {
    name: 'url',
    type: 'text',
    label: 'External image URL',
    admin: {
      description: 'Only for images hosted elsewhere (e.g. imported posts). Ignored when an image is chosen above.',
      condition: (_, sibling) => !sibling?.image,
    },
  },
]

export const ImageBlock: Block = {
  slug: 'postImage',
  interfaceName: 'PostImageBlock',
  labels: { singular: 'Image', plural: 'Images' },
  fields: [
    ...imageSource,
    { name: 'alt', type: 'text', admin: { description: 'Overrides the Media alt text.' } },
    { name: 'caption', type: 'text' },
    {
      name: 'size',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Normal (text width)', value: 'normal' },
        { label: 'Wide', value: 'wide' },
        { label: 'Small, centered', value: 'small' },
      ],
    },
    { name: 'link', type: 'text', admin: { description: 'Optional link when the image is clicked.' } },
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Gallery', plural: 'Galleries' },
  fields: [
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
        { label: 'Slider', value: 'slider' },
      ],
    },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: ['2', '3', '4'],
      admin: { condition: (_, s) => s?.layout !== 'slider' },
    },
    {
      name: 'images',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Image', plural: 'Images' },
      fields: [...imageSource, { name: 'alt', type: 'text' }, { name: 'caption', type: 'text' }],
    },
  ],
}

export const VideoBlock: Block = {
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      admin: { description: 'YouTube, Vimeo or Loom link.' },
    },
    { name: 'title', type: 'text' },
    { name: 'caption', type: 'text' },
  ],
}

export const ButtonBlock: Block = {
  slug: 'button',
  interfaceName: 'ButtonBlock',
  labels: { singular: 'Button', plural: 'Buttons' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true, admin: { description: '/es/contact, https://…' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'style',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primary (yellow)', value: 'primary' },
            { label: 'Outline', value: 'outline' },
            { label: 'Text link', value: 'link' },
          ],
        },
        {
          name: 'align',
          type: 'select',
          defaultValue: 'left',
          options: ['left', 'center', 'right'],
        },
        { name: 'newTab', type: 'checkbox', label: 'Open in new tab' },
      ],
    },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  interfaceName: 'CtaBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'buttonLabel', type: 'text', defaultValue: "Let's talk" },
        {
          name: 'buttonUrl',
          type: 'text',
          admin: { description: 'Empty = contact page in the post language.' },
        },
      ],
    },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'highlight',
      options: [
        { label: 'Highlight (yellow border)', value: 'highlight' },
        { label: 'Banner (full yellow)', value: 'banner' },
        { label: 'Subtle', value: 'subtle' },
      ],
    },
  ],
}

export const ServicesBlock: Block = {
  slug: 'services',
  interfaceName: 'ServicesBlock',
  labels: { singular: 'Services widget', plural: 'Services widgets' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: { description: 'Empty = the services featured on the home page.' },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'cards',
      options: [
        { label: 'Cards', value: 'cards' },
        { label: 'Compact list', value: 'list' },
      ],
    },
  ],
}

export const PricingBlock: Block = {
  slug: 'pricing',
  interfaceName: 'PricingBlock',
  labels: { singular: 'Pricing widget', plural: 'Pricing widgets' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      required: true,
      admin: { description: 'Shows the "starting at" plans of these services.' },
    },
  ],
}

export const CalloutBlock: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: '💡 Info', value: 'info' },
        { label: '✅ Tip', value: 'tip' },
        { label: '⚠️ Warning', value: 'warning' },
        { label: '🔴 Important', value: 'important' },
      ],
    },
    { name: 'title', type: 'text' },
    { name: 'text', type: 'textarea', required: true },
  ],
}

export const AccordionBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ / Accordion', plural: 'FAQs' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
}

export const ColumnsBlock: Block = {
  slug: 'columns',
  interfaceName: 'ColumnsBlock',
  labels: { singular: 'Columns', plural: 'Columns' },
  fields: [
    {
      name: 'ratio',
      type: 'select',
      defaultValue: '50-50',
      options: ['50-50', '60-40', '40-60', '67-33', '33-67', '33-33-33'],
    },
    {
      name: 'columns',
      type: 'array',
      minRows: 2,
      maxRows: 3,
      fields: [{ name: 'content', type: 'richText' }],
    },
  ],
}

export const QuoteBlock: Block = {
  slug: 'pullQuote',
  interfaceName: 'PullQuoteBlock',
  labels: { singular: 'Pull quote', plural: 'Pull quotes' },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'author', type: 'text' },
    { name: 'role', type: 'text' },
  ],
}

export const DividerBlock: Block = {
  slug: 'divider',
  interfaceName: 'DividerBlock',
  labels: { singular: 'Divider', plural: 'Dividers' },
  fields: [
    {
      name: 'style',
      type: 'select',
      defaultValue: 'solid',
      options: ['solid', 'dashed', 'dots', 'gradient', 'space'],
    },
  ],
}

export const GifBlock: Block = {
  slug: 'gif',
  interfaceName: 'GifBlock',
  labels: { singular: 'GIF', plural: 'GIFs' },
  fields: [
    {
      name: 'file',
      type: 'upload',
      relationTo: 'files',
      filterOptions: { mimeType: { equals: 'image/gif' } },
      admin: { description: 'Upload a .gif to Files (kept animated).' },
    },
    {
      name: 'url',
      type: 'text',
      admin: { description: 'Or paste a GIF link (e.g. from GIPHY: copy the "GIF link").', condition: (_, s) => !s?.file },
    },
    { name: 'alt', type: 'text' },
    { name: 'caption', type: 'text' },
  ],
}

export const AudioBlock: Block = {
  slug: 'audio',
  interfaceName: 'AudioBlock',
  labels: { singular: 'Audio', plural: 'Audio' },
  fields: [
    { name: 'file', type: 'upload', relationTo: 'files', filterOptions: { mimeType: { contains: 'audio' } } },
    {
      name: 'url',
      type: 'text',
      admin: { description: 'Or a link: .mp3 file, Spotify or SoundCloud.', condition: (_, s) => !s?.file },
    },
    { name: 'title', type: 'text' },
    { name: 'caption', type: 'text' },
  ],
}

export const FileBlock: Block = {
  slug: 'download',
  interfaceName: 'DownloadBlock',
  labels: { singular: 'File download', plural: 'File downloads' },
  fields: [
    { name: 'file', type: 'upload', relationTo: 'files', required: true },
    { name: 'label', type: 'text', admin: { description: 'Defaults to the file title or name.' } },
    { name: 'description', type: 'text' },
  ],
}

export const PollBlock: Block = {
  slug: 'poll',
  interfaceName: 'PollBlock',
  labels: { singular: 'Poll', plural: 'Polls' },
  fields: [
    { name: 'question', type: 'text', required: true },
    {
      name: 'options',
      type: 'array',
      minRows: 2,
      maxRows: 8,
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'showResults',
      type: 'select',
      defaultValue: 'afterVote',
      options: [
        { label: 'After voting', value: 'afterVote' },
        { label: 'Always', value: 'always' },
      ],
    },
  ],
}

export const SocialEmbedBlock: Block = {
  slug: 'socialEmbed',
  interfaceName: 'SocialEmbedBlock',
  labels: { singular: 'Social post', plural: 'Social posts' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      admin: { description: 'Link to a post on X, Instagram, TikTok, LinkedIn, Facebook, Pinterest or Spotify.' },
    },
    { name: 'caption', type: 'text' },
  ],
}

export const HtmlBlock: Block = {
  slug: 'html',
  interfaceName: 'HtmlBlock',
  labels: { singular: 'HTML embed', plural: 'HTML embeds' },
  fields: [
    {
      name: 'html',
      type: 'code',
      required: true,
      admin: {
        language: 'html',
        description: 'Embed code (forms, widgets, maps…). Runs isolated in a sandboxed frame.',
      },
    },
    { name: 'height', type: 'number', defaultValue: 400, admin: { description: 'Frame height in pixels.' } },
  ],
}

export const LinkPreviewBlock: Block = {
  slug: 'linkPreview',
  interfaceName: 'LinkPreviewBlock',
  labels: { singular: 'Link preview', plural: 'Link previews' },
  fields: [
    { name: 'url', type: 'text', required: true },
    {
      type: 'collapsible',
      label: 'Override (optional — filled automatically from the page)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}

export const BeforeAfterBlock: Block = {
  slug: 'beforeAfter',
  interfaceName: 'BeforeAfterBlock',
  labels: { singular: 'Before / after', plural: 'Before / after' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'before', type: 'upload', relationTo: 'media', required: true },
        { name: 'after', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'beforeLabel', type: 'text', defaultValue: 'Before' },
        { name: 'afterLabel', type: 'text', defaultValue: 'After' },
      ],
    },
    { name: 'caption', type: 'text' },
  ],
}

export const postBlocks: Block[] = [
  ImageBlock,
  GalleryBlock,
  GifBlock,
  BeforeAfterBlock,
  VideoBlock,
  AudioBlock,
  SocialEmbedBlock,
  LinkPreviewBlock,
  FileBlock,
  PollBlock,
  ButtonBlock,
  CtaBlock,
  ServicesBlock,
  PricingBlock,
  CalloutBlock,
  AccordionBlock,
  ColumnsBlock,
  QuoteBlock,
  DividerBlock,
  HtmlBlock,
  CodeBlock({
    defaultLanguage: 'ts',
    languages: { plaintext: 'Plain text', js: 'JavaScript', ts: 'TypeScript', html: 'HTML', css: 'CSS', bash: 'Shell', json: 'JSON' },
  }),
]
