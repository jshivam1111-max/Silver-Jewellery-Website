// This quick check works with Node alone, before downloading other dependencies.
import { pieces } from "../edit/products.js";
import { home, colors } from "../edit/home.js";
import { pages } from "../edit/policies.js";
import catalogue from "../src/content/catalogue.json" with { type: "json" };
const { products } = catalogue;
const errors = [];
function requireText(text, field) {
  if (typeof text !== "string" || !text.trim())
    errors.push(field + " needs text inside quotes.");
}
for (const { product_id: id } of products) {
  const piece = pieces[id];
  if (!piece) {
    errors.push("products.js is missing the product " + id);
    continue;
  }
  for (const key of [
    "name",
    "title",
    "description",
    "measure",
    "care",
    "benefit",
  ]) {
    requireText(piece[key], "products.js • " + id + " • " + key);
  }
  requireText(piece.faq?.question, id + " • FAQ question");
  requireText(piece.faq?.answer, id + " • FAQ answer");
  if (!Array.isArray(piece.bullets) || !piece.bullets.length)
    errors.push(id + " needs at least one design note.");
  if (
    !Number.isFinite(piece.priceUSD) ||
    !/^\d+(\.\d{1,2})?$/.test(String(piece.priceUSD)) ||
    piece.priceUSD < 0.01
  )
    errors.push(
      id +
        " needs a positive price in dollars with at most two decimal places.",
    );
}
if (Object.keys(pieces).length !== products.length)
  errors.push(
    "Match the IDs in products.js to the catalogue before adding a new design.",
  );
for (const slide of ["firstSlide", "secondSlide"]) {
  for (const field of ["title", "italic", "label", "button"]) {
    requireText(home[slide]?.[field], "home.js • " + slide + " • " + field);
  }
}
for (const field of [
  "featuredTitle",
  "sharedTitle",
  "giftTitle",
  "journalIntro",
])
  requireText(home[field], "home.js • " + field);
if (
  !Array.isArray(home.featured) ||
  home.featured.length !== 4 ||
  new Set(home.featured).size !== 4 ||
  home.featured.some((id) => !Object.hasOwn(pieces, id))
)
  errors.push(
    "home.js needs four different featured product IDs from products.js.",
  );
for (const key of ["paper", "ink", "muted", "line", "choc"]) {
  if (!/^#[0-9a-f]{6}$/i.test(colors[key]))
    errors.push("home.js • " + key + " needs a colour such as #FCFBF8.");
}
for (const key of [
  "about",
  "faq",
  "shipping",
  "returns",
  "care",
  "terms",
  "privacy",
  "contact",
  "accessibility",
]) {
  if (!Array.isArray(pages[key]) || pages[key].length < 2) {
    errors.push("policies.js needs a page title and sections for " + key);
    continue;
  }
  const [heading, ...sections] = pages[key];
  requireText(heading, "policies.js • " + key);
  for (const section of sections) {
    if (!Array.isArray(section) || section.length !== 2)
      errors.push(key + " needs [heading, paragraph] pairs.");
    else section.forEach((text) => requireText(text, key));
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    "Edit checks passed. Check the visual layout on a phone and desktop next.",
  );
}
