import path from 'path'
import tls from 'tls'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'

import { Users } from './payload/collections/Users'
import { Media } from './payload/collections/Media'
import { Services } from './payload/collections/Services'
import { Posts } from './payload/collections/Posts'
import {
  Authors,
  Categories,
  Comments,
  Files,
  PollVotes,
  PostStats,
  Subscribers,
} from './payload/collections/blogSupport'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const blobToken = process.env.BLOB_READ_WRITE_TOKEN
const databaseUri = process.env.DATABASE_URI || ''
const caCert = process.env.DATABASE_CA_CERT?.replace(/\\n/g, '\n')
// pg doesn't pass a TLS servername when the host is an IP, so Node would check
// the cert against "localhost". Check it against the real host instead.
const dbHost = databaseUri ? new URL(databaseUri).hostname : ''

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' — Hive Media CMS' },
    importMap: {
      baseDir: path.resolve(dirname),
      importMapFile: path.resolve(dirname, '../app/(payload)/admin/importMap.js'),
    },
  },
  collections: [
    Services,
    Posts,
    Categories,
    Authors,
    Comments,
    Subscribers,
    PostStats,
    PollVotes,
    Media,
    Files,
    Users,
  ],
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'es', label: 'Español' },
      { code: 'de', label: 'Deutsch' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: databaseUri,
      // The database is the hive-website-pg container on the Hive VPS, which
      // uses a self-signed certificate. DATABASE_CA_CERT holds that cert
      // (PEM; "\n" escapes allowed) so TLS is verified, not just encrypted.
      // Leave DATABASE_URI without an sslmode param so this setting applies.
      ...(caCert && {
        ssl: {
          ca: caCert,
          rejectUnauthorized: true,
          checkServerIdentity: (_host: string, cert: tls.PeerCertificate) =>
            tls.checkServerIdentity(dbHost, cert),
        },
      }),
    },
    // Schema changes go through migrations (npm run payload migrate:create),
    // applied on deploy by the build script — never auto-pushed.
    push: false,
    migrationDir: path.resolve(dirname, 'payload/migrations'),
  }),
  sharp,
  plugins: [
    // Production uploads go to Vercel Blob (the Vercel filesystem is read-only).
    // Without a token, uploads are stored in ./media for local development.
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      collections: {
        media: { disablePayloadAccessControl: true },
        files: { disablePayloadAccessControl: true },
      },
      token: blobToken,
      // Upload straight from the browser to Blob, bypassing Vercel's 4.5 MB body limit.
      clientUploads: true,
    }),
  ],
})
