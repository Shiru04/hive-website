import Home from "@/views/Home.jsx";
import { buildMetadata, t } from "@/seo/metadata.js";
import PageTransition from "@/components/PageTransition.jsx";
import { getServices } from "@/lib/cms.js";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return buildMetadata({
    lang,
    path: "",
    title: t(lang, "seo.home_title"),
    description: t(lang, "seo.home_desc"),
  });
}

export default async function Page({ params }) {
  const { lang } = await params;
  const services = await getServices(lang);
  return (
    <PageTransition>
      <Home services={services.filter((s) => s.featuredOnHome)} />
    </PageTransition>
  );
}
