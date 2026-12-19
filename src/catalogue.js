import { pieces } from "../edit/products.js";
import { previewPrices } from "./pricing.js";
import { media } from "./media.js";
import catalogue from "./content/catalogue.json" with { type: "json" };
import assets from "./content/images.json" with { type: "json" };

export function imageFor(id) {
  const { file, alt } = assets[id];
  return { src: media("./images/" + file), alt };
}

export const products = catalogue.products.map((record) => {
  const { product_id: id, category, audience, related_concepts } = record;
  const piece = pieces[id];
  const priceMinor = previewPrices(piece.priceUSD);
  const sku = record.sku;
  const primary = imageFor(record.concept_image_id);
  const frames = [
    primary,
    ...related_concepts.map(imageFor),
    { ...primary, detail: true },
  ];
  return {
    ...piece,
    id,
    category,
    audience,
    priceMinor,
    sku,
    stock: record.demo_units,
    variant: record.proposed_size,
    metal: record.proposed_metal,
    guide: { Earrings: "studs", Necklaces: "length", Bracelets: "wrist" }[
      category
    ],
    image: primary.src,
    frames,
    hero: record.hero,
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
// Use explicit dollar prefixes so the same amount is unambiguous on every browser.
const symbols = { USD: "US$", AUD: "A$", CAD: "CA$", GBP: "£", EUR: "€" };
export const money = (cents, currency = "USD") =>
  symbols[currency] +
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
