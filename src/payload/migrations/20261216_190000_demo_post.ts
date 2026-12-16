import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { randomBytes } from 'crypto'
import sharp from 'sharp'

/**
 * Data migration: one complete example post (es + en) to try the new blog
 * in production — author, category, generated images uploaded to Media
 * (Vercel Blob), and most block types. Idempotent; delete it from the admin
 * (or run `down`) once it is no longer needed.
 */

const SLUG = 'convertir-visitas-en-clientes'
const AUTHOR_SLUG = 'hive-media'
const CATEGORY_SLUG = 'marketing-digital'

// ─── generated images (shapes only: no fonts needed on the build machine) ──

function hexagons(w: number, h: number, color: string, opacity: number) {
  const r = 46
  const dx = r * Math.sqrt(3)
  let out = ''
  for (let y = 0, row = 0; y < h + r; y += r * 1.5, row++) {
    for (let x = row % 2 ? dx / 2 : 0; x < w + dx; x += dx) {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i + Math.PI / 6
        return `${(x + r * 0.92 * Math.cos(a)).toFixed(1)},${(y + r * 0.92 * Math.sin(a)).toFixed(1)}`
      }).join(' ')
      out += `<polygon points="${pts}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2"/>`
    }
  }
  return out
}

function bars(w: number, h: number, values: number[], color: string) {
  const n = values.length
  const bw = (w * 0.6) / n
  return values
    .map((v, i) => {
      const bh = h * 0.55 * v
      const x = w * 0.2 + i * (w * 0.6) / n + bw * 0.15
      return `<rect x="${x}" y="${h * 0.8 - bh}" width="${bw * 0.7}" height="${bh}" rx="10" fill="${color}"/>`
    })
    .join('')
}

export const svgImages: Record<string, { alt: { es: string; en: string }; svg: string }> = {
  cover: {
    alt: { es: 'Patrón de hexágonos amarillos sobre fondo oscuro', en: 'Yellow hexagon pattern on a dark background' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020617"/><stop offset="1" stop-color="#1e293b"/></linearGradient><radialGradient id="glow" cx="0.7" cy="0.4" r="0.6"><stop offset="0" stop-color="#facc15" stop-opacity="0.45"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${hexagons(1600, 900, '#facc15', 0.18)}<rect width="1600" height="900" fill="url(#glow)"/>${bars(1600, 900, [0.25, 0.4, 0.55, 0.7, 0.95], '#facc15')}</svg>`,
  },
  funnel: {
    alt: { es: 'Embudo de conversión de visitas a clientes', en: 'Conversion funnel from visitors to customers' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#0f172a"/>${hexagons(1600, 900, '#334155', 0.5)}<polygon points="300,150 1300,150 1100,370 500,370" fill="#facc15" fill-opacity="0.35"/><polygon points="500,400 1100,400 960,590 640,590" fill="#facc15" fill-opacity="0.6"/><polygon points="640,620 960,620 860,780 740,780" fill="#facc15"/></svg>`,
  },
  before: {
    alt: { es: 'Antes: página saturada con métricas en caída', en: 'Before: cluttered page with falling metrics' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#1e293b"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${80 + (i % 7) * 210}" y="${90 + Math.floor(i / 7) * 160}" width="${150 + (i * 37) % 60}" height="110" rx="6" fill="#475569" fill-opacity="${0.4 + (i % 3) * 0.2}"/>`).join('')}${bars(1600, 900, [0.9, 0.7, 0.55, 0.4, 0.25], '#64748b')}</svg>`,
  },
  after: {
    alt: { es: 'Después: página limpia con métricas en alza', en: 'After: clean page with rising metrics' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#020617"/><rect x="200" y="110" width="1200" height="150" rx="24" fill="#facc15"/><rect x="200" y="290" width="700" height="40" rx="12" fill="#e2e8f0" fill-opacity="0.7"/>${bars(1600, 900, [0.3, 0.45, 0.6, 0.8, 1], '#facc15')}</svg>`,
  },
  g1: {
    alt: { es: 'Panel de métricas de campañas', en: 'Campaign metrics dashboard' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><rect width="1200" height="1200" fill="#0f172a"/>${bars(1200, 1200, [0.3, 0.5, 0.45, 0.75, 0.9], '#facc15')}</svg>`,
  },
  g2: {
    alt: { es: 'Diseño de sitio web en móvil y escritorio', en: 'Website design on mobile and desktop' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><rect width="1200" height="1200" fill="#1e293b"/><rect x="150" y="260" width="650" height="440" rx="24" fill="none" stroke="#facc15" stroke-width="10"/><rect x="190" y="300" width="570" height="80" rx="12" fill="#facc15"/><rect x="850" y="420" width="220" height="400" rx="30" fill="none" stroke="#e2e8f0" stroke-width="10"/><rect x="880" y="460" width="160" height="50" rx="10" fill="#facc15"/></svg>`,
  },
  g3: {
    alt: { es: 'Panal: el sistema de Hive Media', en: 'Honeycomb: the Hive Media system' },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><rect width="1200" height="1200" fill="#020617"/>${hexagons(1200, 1200, '#facc15', 0.6)}</svg>`,
  },
}

// ─── Lexical builders ─────────────────────────────────────────────────────

const base = { format: '', indent: 0, version: 1, direction: 'ltr' }
const id = () => randomBytes(12).toString('hex')
const t = (text: string, format = 0) => ({ type: 'text', text, format, style: '', mode: 'normal', detail: 0, version: 1 })
const p = (...children: any[]) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: children.map((c) => (typeof c === 'string' ? t(c) : c)) })
const b = (text: string) => t(text, 1)
const h2 = (text: string) => ({ ...base, type: 'heading', tag: 'h2', children: [t(text)] })
const link = (text: string, url: string) => ({ ...base, type: 'link', version: 3, fields: { linkType: 'custom', url, newTab: false }, children: [t(text)] })
const ul = (items: string[]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: items.map((x, i) => ({ ...base, type: 'listitem', value: i + 1, children: [t(x)] })),
})
const quote = (text: string) => ({ ...base, type: 'quote', children: [t(text)] })
const block = (blockType: string, fields: Record<string, any>) => ({ type: 'block', version: 2, format: '', fields: { id: id(), blockName: '', blockType, ...fields } })
const table = (rows: string[][]) => ({
  ...base,
  type: 'table',
  children: rows.map((r, ri) => ({
    ...base,
    type: 'tablerow',
    children: r.map((cell) => ({ ...base, type: 'tablecell', headerState: ri === 0 ? 1 : 0, colSpan: 1, rowSpan: 1, backgroundColor: null, children: [p(cell)] })),
  })),
})
const doc = (children: any[]) => ({ root: { ...base, type: 'root', children } })

type Ids = { cover: number; funnel: number; before: number; after: number; g1: number; g2: number; g3: number; services: number[] }

function content(lang: 'es' | 'en', m: Ids) {
  const es = lang === 'es'
  const L = (a: string, c: string) => (es ? a : c)
  return doc([
    p(
      L('La mayoría de los sitios de empresas de servicios reciben visitas pero no las convierten. ', 'Most service-business websites get traffic but fail to convert it. '),
      b(L('El problema casi nunca es el tráfico: es lo que pasa en los primeros segundos.', 'The problem is rarely traffic — it is what happens in the first few seconds.')),
      L(' Estos son los siete ajustes que aplicamos primero cuando un cliente nos pide más leads.', ' These are the seven fixes we apply first when a client asks us for more leads.'),
    ),
    block('callout', {
      tone: 'tip',
      title: L('Antes de empezar', 'Before you start'),
      text: L('Mide tu tasa de conversión actual (leads ÷ visitas) para saber si cada cambio realmente mejora algo.', 'Measure your current conversion rate (leads ÷ visits) so you know whether each change actually helps.'),
    }),
    h2(L('1. Una propuesta de valor clara en 5 segundos', '1. A clear value proposition in 5 seconds')),
    p(L('Quien llega a tu página tiene que entender qué haces, para quién y cuál es el siguiente paso sin hacer scroll. Un titular concreto le gana siempre a un eslogan creativo.', 'Visitors should understand what you do, who it is for and what to do next without scrolling. A concrete headline always beats a clever slogan.')),
    block('postImage', { image: m.funnel, caption: L('Cada paso del embudo pierde gente: el trabajo es reducir esas fugas.', 'Every funnel step leaks people: the job is to plug those leaks.'), size: 'wide' }),
    h2(L('2. Velocidad: cada segundo cuenta', '2. Speed: every second counts')),
    p(L('Un sitio lento pierde visitas antes de que vean tu oferta. Estos son los objetivos que usamos como referencia:', 'A slow site loses visitors before they ever see your offer. These are the targets we use:')),
    table([
      [L('Métrica', 'Metric'), L('Objetivo', 'Target'), L('Por qué importa', 'Why it matters')],
      ['LCP', '< 2.5 s', L('El contenido principal aparece rápido', 'Main content shows up fast')],
      ['INP', '< 200 ms', L('La página responde al tocar', 'The page responds to taps')],
      ['CLS', '< 0.1', L('Nada salta mientras lees', 'Nothing jumps while reading')],
    ]),
    h2(L('3. Prueba social donde se toma la decisión', '3. Social proof where the decision happens')),
    p(L('Las reseñas funcionan mejor junto al botón de contacto que escondidas en una página aparte.', 'Reviews work better next to the contact button than hidden on a separate page.')),
    quote(L('“Duplicamos las solicitudes de presupuesto en tres meses sin aumentar la inversión en anuncios.”', '“We doubled quote requests in three months without increasing ad spend.”')),
    h2(L('4. Formularios cortos', '4. Short forms')),
    p(L('Cada campo extra es una razón para abandonar. Pide solo lo que necesitas para la primera llamada:', 'Every extra field is a reason to leave. Ask only for what you need for the first call:')),
    ul(es ? ['Nombre', 'Teléfono o email', 'Qué necesita, en una línea'] : ['Name', 'Phone or email', 'What they need, in one line']),
    block('beforeAfter', {
      before: m.before,
      after: m.after,
      beforeLabel: L('Antes', 'Before'),
      afterLabel: L('Después', 'After'),
      caption: L('Arrastra para comparar: menos ruido, una sola acción principal.', 'Drag to compare: less noise, one main action.'),
    }),
    h2(L('5. Una llamada a la acción por pantalla', '5. One call to action per screen')),
    p(L('Si todo es importante, nada lo es. Elige la acción principal y repítela en los puntos clave de la página.', 'If everything is important, nothing is. Pick the main action and repeat it at the key points of the page.')),
    block('button', { label: L('Ver nuestros servicios', 'See our services'), url: `/${lang}/services`, style: 'outline', align: 'left' }),
    h2(L('6. Contenido que responde objeciones', '6. Content that answers objections')),
    p(
      L('Precio, plazos y garantías son las dudas que frenan una decisión. Respóndelas en la página, como hacemos en ', 'Price, timelines and guarantees are the doubts that stall a decision. Answer them on the page, like we do on '),
      link(L('nuestra página de servicios', 'our services page'), `/${lang}/services`),
      '.',
    ),
    block('gallery', {
      layout: 'grid',
      columns: '3',
      images: [
        { id: id(), image: m.g1, caption: L('Campañas medibles', 'Measurable campaigns') },
        { id: id(), image: m.g2, caption: L('Sitios rápidos', 'Fast websites') },
        { id: id(), image: m.g3, caption: L('Un solo sistema', 'One system') },
      ],
    }),
    h2(L('7. Mide, ajusta y repite', '7. Measure, adjust, repeat')),
    p(L('Ningún cambio es definitivo. Prueba una cosa a la vez durante dos o tres semanas y quédate con lo que mueve la tasa de conversión.', 'No change is final. Test one thing at a time for two or three weeks and keep what moves the conversion rate.')),
    block('services', { heading: L('Cómo te podemos ayudar', 'How we can help'), services: m.services, layout: 'list' }),
    block('poll', {
      question: L('¿Cuál de estos ajustes vas a aplicar primero?', 'Which of these fixes will you apply first?'),
      options: (es
        ? ['Propuesta de valor', 'Velocidad', 'Formularios', 'Llamadas a la acción']
        : ['Value proposition', 'Speed', 'Forms', 'Calls to action']
      ).map((label) => ({ id: id(), label })),
      showResults: 'afterVote',
    }),
    block('faq', {
      heading: L('Preguntas frecuentes', 'Frequently asked questions'),
      items: [
        {
          id: id(),
          question: L('¿Cuánto tarda en notarse una mejora?', 'How long until I see an improvement?'),
          answer: L('Con tráfico constante, entre dos y cuatro semanas por cada cambio.', 'With steady traffic, two to four weeks per change.'),
        },
        {
          id: id(),
          question: L('¿Necesito rediseñar todo el sitio?', 'Do I need to redesign the whole site?'),
          answer: L('No. La mayoría de estos ajustes se hacen sobre el sitio actual.', 'No. Most of these fixes can be made on your current site.'),
        },
      ],
    }),
    block('divider', { style: 'gradient' }),
    block('cta', {
      heading: L('¿Quieres que revisemos tu sitio?', 'Want us to review your website?'),
      text: L('Te decimos qué ajustes harían la mayor diferencia, sin compromiso.', "We'll tell you which fixes would make the biggest difference, no strings attached."),
      buttonLabel: L('Agendar una llamada', 'Book a call'),
      buttonUrl: `/${lang}/contact`,
      variant: 'highlight',
    }),
  ])
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const exists = await payload.find({ collection: 'posts', where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req })
  if (exists.docs.length) return

  // Images → Media (Vercel Blob when BLOB_READ_WRITE_TOKEN is set).
  const media: Record<string, number> = {}
  for (const [key, img] of Object.entries(svgImages)) {
    const png = await sharp(Buffer.from(img.svg)).png().toBuffer()
    const doc = await payload.create({
      collection: 'media',
      locale: 'es',
      data: { alt: img.alt.es },
      file: { data: png, mimetype: 'image/png', name: `blog-demo-${key}.png`, size: png.length },
      // No shared req: Payload caches resized images on the request object,
      // so reusing it would store the first image's bytes for every upload.
    })
    await payload.update({ collection: 'media', id: doc.id, locale: 'en', data: { alt: img.alt.en } })
    media[key] = doc.id as number
  }

  const author =
    (await payload.find({ collection: 'authors', where: { slug: { equals: AUTHOR_SLUG } }, limit: 1, req })).docs[0] ||
    (await payload.create({
      collection: 'authors',
      locale: 'es',
      data: {
        name: 'Hive Media',
        slug: AUTHOR_SLUG,
        title: 'Equipo de marketing y desarrollo',
        bio: 'Ayudamos a empresas de servicios a conseguir más clientes con campañas, sitios web y sistemas que trabajan juntos.',
        links: { website: 'https://hivemediastop.com' },
      },
      req,
    }))
  await payload.update({
    collection: 'authors',
    id: author.id,
    locale: 'en',
    data: {
      title: 'Marketing & development team',
      bio: 'We help service businesses win more customers with campaigns, websites and systems that work together.',
    },
    req,
  })

  const category =
    (await payload.find({ collection: 'categories', where: { slug: { equals: CATEGORY_SLUG } }, limit: 1, req })).docs[0] ||
    (await payload.create({
      collection: 'categories',
      locale: 'es',
      data: { name: 'Marketing digital', slug: CATEGORY_SLUG, description: 'Campañas, conversión y crecimiento.', order: 10 },
      req,
    }))
  await payload.update({
    collection: 'categories',
    id: category.id,
    locale: 'en',
    data: { name: 'Digital marketing', description: 'Campaigns, conversion and growth.' },
    req,
  })

  const { docs: services } = await payload.find({
    collection: 'services',
    where: { slug: { in: ['websites', 'google-ads', 'seo'] } },
    depth: 0,
    limit: 3,
    req,
  })
  const ids: Ids = {
    cover: media.cover,
    funnel: media.funnel,
    before: media.before,
    after: media.after,
    g1: media.g1,
    g2: media.g2,
    g3: media.g3,
    services: services.map((s) => s.id as number),
  }

  const common = {
    slug: SLUG,
    coverImage: ids.cover,
    author: author.id,
    categories: [category.id],
    tags: ['conversion', 'web', 'leads'],
    featured: true,
    allowComments: true,
    publishedAt: new Date().toISOString(),
  }

  const post = await payload.create({
    collection: 'posts',
    locale: 'es',
    draft: false,
    data: {
      ...common,
      _status: 'published',
      title: 'Cómo convertir más visitas en clientes: 7 ajustes para tu sitio web',
      excerpt: 'Siete cambios concretos que aplicamos primero cuando un cliente necesita más leads: propuesta de valor, velocidad, prueba social, formularios y más.',
      metaDescription: 'Siete ajustes concretos para convertir más visitas en clientes: propuesta de valor, velocidad, prueba social, formularios cortos y llamadas a la acción.',
      content: content('es', ids) as any,
    },
    req,
  })
  await payload.update({
    collection: 'posts',
    id: post.id,
    locale: 'en',
    draft: false,
    data: {
      _status: 'published',
      title: 'How to turn more visitors into customers: 7 website fixes',
      excerpt: 'Seven concrete changes we apply first when a client needs more leads: value proposition, speed, social proof, forms and more.',
      metaDescription: 'Seven concrete fixes to turn more website visitors into customers: value proposition, speed, social proof, short forms and calls to action.',
      content: content('en', ids) as any,
    },
    req,
  })
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'posts', where: { slug: { equals: SLUG } }, req })
  await payload.delete({ collection: 'media', where: { filename: { like: 'blog-demo-' } }, req })
}
