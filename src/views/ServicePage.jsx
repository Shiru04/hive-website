"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import JsonLd from "../seo/JsonLd.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import { buildServiceSchema } from "../seo/schemaHelpers.js";
import { useLang } from "../hooks/useLang.js";
import { SERVICE_ICONS } from "../components/serviceIcons.jsx";
import PricingPlans from "../components/PricingPlans.jsx";
import { unstable_ViewTransition as ViewTransition } from "react";

/**
 * `service` and `related` come from the CMS (see src/lib/cms.js); `content`
 * is the service's optional rich text, already rendered on the server.
 */
export default function ServicePage({ service, related = [], content = null }) {
  const { slug } = service;
  const { t } = useTranslation();
  const { lp } = useLang();

  return (
    <>
      <JsonLd schema={buildServiceSchema(service, t)} />
      <section className="pt-8 pb-14 space-y-14">
        {/* Breadcrumbs */}
        <div>
          <Breadcrumbs
            items={[
              { label: t("service_page.breadcrumb_home"), to: lp("/") },
              { label: t("service_page.breadcrumb_services"), to: lp("/services") },
              { label: service.shortTitle },
            ]}
          />

          {/* Hero */}
          <div className={service.heroImage ? "grid gap-10 lg:grid-cols-2 lg:items-center" : ""}>
          <div className="max-w-3xl">
            {SERVICE_ICONS[slug] && (
              <ViewTransition name={`svc-${slug}`} share="morph" default="none">
                <div className="w-14 h-14 rounded-xl border border-hive-yellow/30 bg-hive-yellow/10 flex items-center justify-center text-hive-yellow mb-5">
                  {SERVICE_ICONS[slug]}
                </div>
              </ViewTransition>
            )}
            <p className="inline-flex items-center gap-2 rounded-full border border-hive-yellow/30 bg-hive-yellow/5 px-4 py-1.5 text-sm font-medium text-hive-yellow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-hive-yellow" />
              {service.shortTitle}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              {service.heroTagline}
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed mb-6">
              {service.heroDescription}
            </p>
            <Link
              href={lp("/contact")}
              className="group inline-flex items-center gap-2 rounded-full border border-hive-yellow bg-hive-yellow px-6 py-3 text-base font-semibold text-slate-950 shadow-hive-glow hover:brightness-105 transition"
            >
              {t("service_page.get_strategy")}
              <svg aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
          {service.heroImage && (
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
              <Image
                src={service.heroImage.url}
                alt={service.heroImage.alt}
                width={service.heroImage.width || 1600}
                height={service.heroImage.height || 900}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-auto w-full object-cover"
                priority
              />
            </div>
          )}
          </div>
        </div>

        {/* What's included */}
        <div className="pt-8 border-t border-slate-800">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-50 mb-6">
            {t("service_page.whats_included")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 max-w-4xl">
            {service.includes.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-md bg-hive-yellow/10 border border-hive-yellow/30 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="w-3.5 h-3.5 text-hive-yellow" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <span className="text-sm text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Our process */}
        <div className="pt-8 border-t border-slate-800 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-50 mb-6">
            {t("service_page.our_process")}
          </h2>
          <div className="space-y-5">
            {service.process.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-hive-yellow/10 border border-hive-yellow/30 flex items-center justify-center text-sm font-bold text-hive-yellow shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-50 mb-1">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Extra content (CMS rich text) */}
        {content && (
          <div className="pt-8 border-t border-slate-800 max-w-3xl cms-content">
            {content}
          </div>
        )}

        {/* Pricing */}
        {service.plans?.length > 0 && (
          <div className="pt-8 border-t border-slate-800">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-50 mb-6">
              {t("pricing.service_heading")}
            </h2>
            <PricingPlans plans={service.plans} />
          </div>
        )}

        {/* Who this is for */}
        <div className="rounded-2xl border border-hive-yellow/30 bg-gradient-to-br from-hive-yellow/5 to-transparent p-8 max-w-4xl">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-hive-yellow" />
            <p className="text-sm font-semibold text-hive-yellow tracking-wide uppercase">
              {t("service_page.who_this_is_for")}
            </p>
          </div>
          <p className="text-base text-slate-200 leading-relaxed">
            {service.idealFor}
          </p>
        </div>

        {/* Related services */}
        {related.length > 0 && (
          <div className="pt-8 border-t border-slate-800">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-50 mb-6">
              {t("service_page.related_services")}
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((s) => (
                <ServiceCard key={s.slug} slug={s.slug} {...s} />
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="rounded-2xl border border-slate-700/80 bg-gradient-to-r from-slate-900 via-slate-900/95 to-hive-yellow/5 p-8 sm:p-10 text-center max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold mb-3">
            {t("service_page.cta_heading", { service: service.shortTitle.toLowerCase() })}
          </h2>
          <p className="text-base text-slate-300 max-w-xl mx-auto mb-6">
            {t("service_page.cta_sub")}
          </p>
          <Link
            href={lp("/contact")}
            className="group inline-flex items-center gap-2 rounded-full border border-hive-yellow bg-hive-yellow px-6 py-3 text-base font-semibold text-slate-950 shadow-hive-glow hover:brightness-105 transition"
          >
            {t("service_page.cta_btn")}
            <svg aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </section>
    </>
  );
}
