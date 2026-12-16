import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * The marketing pages are statically generated. When content changes in the
 * CMS, mark every page under the root layout stale so the next request
 * regenerates it. The site is small, so revalidating everything is simpler
 * and safer than tracking which pages use which document.
 *
 * Skipped when running outside Next (seed script, CLI) or when the caller
 * passes `context: { disableRevalidate: true }`.
 */
async function revalidateSite(context: Record<string, unknown>) {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside a Next.js request (e.g. `payload run`) — nothing to revalidate.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  // Draft autosaves (posts) don't change the public site: skip them unless
  // the doc was published before (unpublish / revert must still refresh).
  if (doc?._status === 'draft' && previousDoc?._status !== 'published') return doc
  await revalidateSite(req.context)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidateSite(req.context)
  return doc
}
