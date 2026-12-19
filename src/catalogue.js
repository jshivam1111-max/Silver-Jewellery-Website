import { media } from "./media.js";
import catalogue from "./content/catalogue.json" with { type: "json" };
import assets from "./content/images.json" with { type: "json" };

// These quantities exist only for the SJ17 test ledger. SJ14 has no live stock.
const demoStock = {
  "SJ-E01-01": 24,
  "SJ-N01-01": 16,
  "SJ-B01-01": 14,
  "SJ-N02-01": 10,
};

export function imageFor(id) {
  const { file, alt } = assets[id];
  return { src: media("./images/" + file), alt };
}

export const products = catalogue.products.map((record) => {
  const {
    product_id: id,
    name,
    title,
    category,
    audience,
    description,
    markets,
    related_concepts,
  } = record;
  const prices = {};
  for (const entry of markets) {
    const { currency, fixture_price_minor: minor } = entry;
    if (
      !Number.isSafeInteger(minor) ||
      minor <= 0 ||
      minor % 100 !== 0 ||
      (currency in prices && prices[currency] !== minor / 100)
    )
      throw Error("Check preview prices for " + id);
    prices[currency] = minor / 100;
  }
  const simulation = markets.find(
    (m) => m.market === "AU" && m.currency === "AUD",
  );
  const sku =
    record.status === "preview_concept" &&
    simulation?.allow_local_simulation === true &&
    simulation.variant_id === record.sku &&
    Object.hasOwn(demoStock, record.sku)
      ? record.sku
      : null;
  const primary = imageFor(record.concept_image_id);
  const frames = [
    primary,
    ...related_concepts.map(imageFor),
    { ...primary, detail: true },
  ];
  const campaign = related_concepts.find(
    (key) => key === "CMP-W01" || key === "CMP-M01",
  );
  return {
    id,
    name,
    title,
    category,
    audience,
    description,
    prices,
    sku,
    stock: sku ? demoStock[sku] : 0,
    variant: record.proposed_size,
    benefit: record.benefit,
    bullets: record.bullets,
    metal: record.proposed_metal,
    measure: record.measurement_guide,
    faq: record.faq,
    care: record.care,
    guide: { Earrings: "hoops", Necklaces: "length", Bracelets: "wrist" }[
      category
    ],
    image: primary.src,
    frames,
    hero: campaign ? assets[campaign].file.replace(".webp", "") : null,
  };
});
export const product = (id) => products.find((p) => p.id === id);
export const variant = (sku) => products.find((p) => p.sku && p.sku === sku);
export const currencies = {
  AUD: "Australian dollar",
  USD: "US dollar",
  GBP: "British pound",
  CAD: "Canadian dollar",
  EUR: "Euro",
};
export const money = (cents, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
