/**
 * Price helpers. All prices are USD and always shown as a "starting at" figure
 * with two decimals (e.g. "Starting at $3,500.00", "Starting at $149.00/mo").
 */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsd(amount) {
  return usd.format(amount);
}

/** Returns the localized "Starting at $x.xx[/mo]" label. `t` is an i18next t(). */
export function formatStartingAt(plan, t) {
  const price = formatUsd(plan.amount) + (plan.interval === "month" ? t("pricing.per_month") : "");
  return t("pricing.starting_at", { price });
}

/** schema.org Offer for a plan. */
export function buildOffer(plan, name, url) {
  const spec = {
    "@type": plan.interval === "month" ? "UnitPriceSpecification" : "PriceSpecification",
    price: plan.amount.toFixed(2),
    priceCurrency: "USD",
    minPrice: plan.amount.toFixed(2),
  };
  if (plan.interval === "month") {
    spec.unitCode = "MON";
    spec.referenceQuantity = { "@type": "QuantitativeValue", value: 1, unitCode: "MON" };
  }
  return {
    "@type": "Offer",
    name,
    url,
    price: plan.amount.toFixed(2),
    priceCurrency: "USD",
    priceSpecification: spec,
  };
}
