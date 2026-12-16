"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useLang } from "../hooks/useLang.js";
import { formatStartingAt } from "../lib/pricing.js";

/**
 * Grid of "Starting at" plan cards. Plans from the CMS carry their own
 * name/desc/features; the static fallback data only has an id, so those are
 * looked up in the locale files.
 */
export default function PricingPlans({ plans }) {
  const { t } = useTranslation();
  const { lp } = useLang();
  if (!plans?.length) return null;

  return (
    <div className={`grid gap-6 ${plans.length > 1 ? "md:grid-cols-2" : ""} max-w-4xl`}>
      {plans.map((plan) => {
        const name = plan.name || t(`pricing.plans.${plan.id}.name`);
        const desc = plan.desc ?? t(`pricing.plans.${plan.id}.desc`);
        const features = plan.features?.length
          ? plan.features
          : plan.name
            ? []
            : t(`pricing.plans.${plan.id}.features`, { returnObjects: true });
        return (
          <article
            key={`${plan.id}-${plan.amount}`}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 flex flex-col hover:border-hive-yellow/60 transition"
          >
            <h3 className="text-lg font-semibold text-slate-50 mb-2">
              {name}
            </h3>
            <p className="text-2xl sm:text-3xl font-bold text-hive-yellow mb-3">
              {formatStartingAt(plan, t)}
            </p>
            {desc && (
              <p className="text-sm text-slate-300 leading-relaxed mb-5">{desc}</p>
            )}
            {Array.isArray(features) && features.length > 0 && (
              <ul className="text-sm text-slate-300 space-y-2 mb-6">
                {features.map((item, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <svg aria-hidden="true" className="w-3.5 h-3.5 text-hive-yellow shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={lp("/contact")}
              className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-hive-yellow hover:underline"
            >
              {t("pricing.cta")}
              <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
