import basis from "./content/pricing.json" with { type: "json" };

// Frozen assumptions for this preview, documented in docs/price-research.md.
// Keep full precision until applying the premium, then use integer cents throughout.
export function previewPrices(id) {
  const grams = basis.targetGrams[id];
  if (!Number.isFinite(grams) || grams <= 0)
    throw Error("Missing weight for " + id);
  const meltUSD =
    (grams * basis.purity) / basis.gramsPerTroyOunce / basis.xagPerUSD;
  const usdCents = Math.round(
    meltUSD * basis.retailMultiple * (100 + basis.premiumPercent),
  );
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
    standard: Math.round(1500 * rate),
    express: Math.round(2500 * rate),
    freeFrom: Math.round(20000 * rate),
  };
}
