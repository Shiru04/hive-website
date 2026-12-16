import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import ServicePage from "@/views/ServicePage.jsx";
import { buildMetadata } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getServices, getService, getServicesBySlugs } from "@/lib/cms.js";

export async function generateStaticParams() {
  const services = await getServices("en");
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const service = await getService(slug, lang);
  if (!service) return {};
  return buildMetadata({
    lang,
    path: `/services/${slug}`,
    title: service.metaTitle,
    description: service.metaDescription,
    ...(service.heroImage?.url && { ogImage: service.heroImage.url }),
  });
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  const service = await getService(slug, lang);
  if (!service) notFound();
  const related = await getServicesBySlugs(service.relatedSlugs, lang, 3);
  // Rich text is rendered here on the server so the lexical renderer never
  // ships to the browser; the client view just places the result.
  const { content, ...rest } = service;
  return (
    <PageTransition>
      <ServicePage
        service={rest}
        related={related.map(({ content: _c, ...r }) => r)}
        content={content ? <RichText data={content} /> : null}
      />
    </PageTransition>
  );
}
