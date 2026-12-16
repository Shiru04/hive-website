import Services from "@/views/Services.jsx";
import { buildMetadata, t } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getServices, getPricingPlans } from "@/lib/cms.js";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return buildMetadata({
    lang,
    path: "/services",
    title: t(lang, "seo.services_title"),
    description: t(lang, "seo.services_desc"),
  });
}

export default async function Page({ params }) {
  const { lang } = await params;
  const [services, plans] = await Promise.all([getServices(lang), getPricingPlans(lang)]);
  return (
    <PageTransition>
      <Services services={services} plans={plans} />
    </PageTransition>
  );
}
