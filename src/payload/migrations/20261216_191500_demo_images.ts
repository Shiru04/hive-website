import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import { svgImages } from './20261216_190000_demo_post'

/**
 * Fix for 20261216_190000_demo_post: its uploads shared one request object,
 * and Payload caches resized images on the request, so every example image
 * was stored with the cover's bytes. Re-upload each image in place (same
 * Media ids, so the post keeps pointing at them).
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  for (const [key, img] of Object.entries(svgImages)) {
    if (key === 'cover') continue
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { like: `blog-demo-${key}` } },
      depth: 0,
      limit: 1,
    })
    if (!docs[0]) continue
    const png = await sharp(Buffer.from(img.svg)).png().toBuffer()
    await payload.update({
      collection: 'media',
      id: docs[0].id,
      data: {},
      file: { data: png, mimetype: 'image/png', name: `blog-demo-${key}-v2.png`, size: png.length },
      overrideAccess: true,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
