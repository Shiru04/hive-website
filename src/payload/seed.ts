/**
 * Imports the bundled static service data (src/data/services*.js + the pricing
 * copy in src/locales/*.json) into Payload, in all three locales.
 *
 *   npm run seed   (reads .env.local)
 *
 * Idempotent: services that already exist (matched by slug) are updated, so
 * running it again overwrites CMS edits to those services. Run it once to
 * bootstrap a new database, not as part of deploys.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SERVICES } from '../data/services.js'
import { SERVICES_I18N } from '../data/services.i18n.js'

type Lang = 'en' | 'es' | 'de'
const LANGS: Lang[] = ['en', 'es', 'de']
const FEATURED = ['google-ads', 'websites', 'internal-tools']

const dirname = path.dirname(fileURLToPath(import.meta.url))
const locales = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(fs.readFileSync(path.resolve(dirname, `../locales/${l}.json`), 'utf8'))]),
) as Record<Lang, any>

const rows = (list?: string[]) => (list || []).map((text) => ({ text }))

/** Localized fields of a service for one language. */
function localizedData(slug: string, lang: Lang) {
  const base = SERVICES.find((s) => s.slug === slug)!
  const s = lang === 'en' ? base : { ...base, ...(SERVICES_I18N[lang]?.[slug] || {}) }
  return {
    title: s.title,
    shortTitle: s.shortTitle,
    subtitle: s.subtitle,
    description: s.description,
    bullets: rows(s.bullets),
    heroTagline: s.heroTagline,
    heroDescription: s.heroDescription,
    includes: rows(s.includes),
    process: (s.process || []).map((p: any) => ({ title: p.title, text: p.text })),
    idealFor: s.idealFor,
    metaTitle: s.metaTitle,
    metaDescription: s.metaDescription,
  }
}

function planCopy(id: string, lang: Lang) {
  const p = locales[lang]?.pricing?.plans?.[id] || locales.en.pricing.plans[id] || {}
  return { name: p.name || id, description: p.desc || '', features: rows(p.features) }
}

async function seed() {
  const payload = await getPayload({ config })
  const context = { disableRevalidate: true }
  const ids: Record<string, number | string> = {}

  for (const [i, service] of SERVICES.entries()) {
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: service.slug } },
      limit: 1,
      depth: 0,
    })

    const enData = {
      slug: service.slug,
      order: (i + 1) * 10,
      featuredOnHome: FEATURED.includes(service.slug),
      ...localizedData(service.slug, 'en'),
      plans: (service.plans || []).map((p: any) => ({
        key: p.id,
        amount: p.amount,
        interval: p.interval === 'month' ? 'month' : 'once',
        showOnServicesPage: true,
        ...planCopy(p.id, 'en'),
      })),
    }

    const doc = existing.docs[0]
      ? await payload.update({ collection: 'services', id: existing.docs[0].id, locale: 'en', data: enData as any, context })
      : await payload.create({ collection: 'services', locale: 'en', data: enData as any, context })
    ids[service.slug] = doc.id

    // Plans aren't a localized array, only their text is — reuse the row ids
    // so each translation lands on the same plan.
    for (const lang of ['es', 'de'] as Lang[]) {
      await payload.update({
        collection: 'services',
        id: doc.id,
        locale: lang,
        context,
        data: {
          ...localizedData(service.slug, lang),
          plans: (doc.plans || []).map((row: any) => ({ ...row, ...planCopy(row.key, lang) })),
        } as any,
      })
    }
    payload.logger.info(`${existing.docs[0] ? 'Updated' : 'Created'} service "${service.slug}"`)
  }

  for (const service of SERVICES) {
    await payload.update({
      collection: 'services',
      id: ids[service.slug],
      context,
      data: {
        relatedServices: (service.relatedSlugs || []).map((s: string) => ids[s]).filter(Boolean),
      } as any,
    })
  }

  payload.logger.info(`Seeded ${SERVICES.length} services.`)
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
