import basis from "./content/pricing.json" with { type: "json" };

// The shop uses the final price from edit/products.js. Convert to cents
// before doing any arithmetic. See docs/price-research.md for the estimates.
export function previewPrices(priceUSD) {
  if (!Number.isFinite(priceUSD) || priceUSD <= 0) {
    throw new Error(
      "Every priceUSD in edit/products.js must be a positive number.",
    );
  }
  const usdCents = Math.round(priceUSD * 100);
  return Object.fromEntries(
    Object.entries(basis.unitsPerUSD).map(([currency, rate]) => [
      currency,
      Math.round(usdCents * rate),
    ]),
  );
}

// Australia remains the sole fixture destination, even for a USD-denominated preview.
export const canSimulate = (currency) =>
  currency === "USD" || currency === "AUD";
export function shippingRates(currency) {
  if (!canSimulate(currency)) return null;
  const rate = currency === "USD" ? 1 / basis.unitsPerUSD.AUD : 1;
  return {
    // Conservative limit for the small-parcel demo, not a customs valuation.
    maxItemsValue: Math.round(100000 * rate),
    standard: Math.round(1200 * rate),
    express: Math.round(2500 * rate),
    freeFrom: Math.round(12900 * rate),
  };
}
