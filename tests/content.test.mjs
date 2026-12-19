import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import master from "../src/content/catalogue.json" with { type: "json" };
import images from "../src/content/images.json" with { type: "json" };
import guides from "../src/content/guides.json" with { type: "json" };
import metadata from "../src/content/metadata.json" with { type: "json" };
import brand from "../src/content/brand.json" with { type: "json" };
import { products, product, variant, currencies } from "../src/catalogue.js";
import { regions, copyFor } from "../src/regions.js";
import { quote } from "../src/commerce.js";

test("SJ12 palette and updated asset hashes match the imported brand and image records", () => {
  const css = readFileSync("src/style.css", "utf8").toLowerCase();
  assert.equal(master.working_name, brand.brand);
  for (const color of Object.values(brand.colors))
    assert.ok(css.includes(color.toLowerCase()));
  assert.equal(Object.keys(images).length, 10);
  for (const [id, image] of Object.entries(images)) {
    const file = readFileSync("public/images/" + image.file);
    assert.equal(createHash("sha256").update(file).digest("hex"), image.sha256);
    const linked = master.products.filter((p) =>
      [p.concept_image_id, ...p.related_concepts].includes(id),
    );
    assert.deepEqual(
      linked.map((p) => p.product_id).sort(),
      [...image.products].sort(),
    );
    for (const p of linked)
      assert.ok(
        product(p.product_id).frames.some(
          (frame) =>
            frame.src.endsWith("/" + image.file) && frame.alt === image.alt,
        ),
      );
  }
});

test("SJ09 pilot variants, mock stock and AU-only checkout agree", () => {
  assert.equal(master.can_publish, false);
  assert.equal(master.can_sell, false);
  assert.equal(master.canonical_origin, null);
  assert.deepEqual(
    products.map((p) => [p.sku, p.stock]),
    [
      ["SJ-N03-42P3CM", 8],
      ["SJ-N04-52CM", 7],
      ["SJ-E03-PAIR", 9],
      ["SJ-B02-17-20CM", 6],
    ],
  );
  for (const p of products) {
    assert.equal(variant(p.sku), p);
    const base = {
      lines: [{ sku: p.sku, qty: 1 }],
      market: "AU",
      delivery: "standard",
    };
    for (const currency of Object.keys(currencies)) {
      if (["USD", "AUD"].includes(currency))
        assert.equal(
          quote({ ...base, currency }).subtotal,
          p.priceMinor[currency],
        );
      else assert.throws(() => quote({ ...base, currency }));
      assert.throws(() => quote({ ...base, market: "US", currency }));
    }
  }
  for (const id of [
    "SJ-E01",
    "SJ-N01",
    "SJ-N02",
    "SJ-B01",
    "SJ-E02",
    "SJ-R01",
    "SJ-R02",
    "SJ-E06",
  ])
    assert.equal(product(id), undefined);
});
test("ten regions have four titles, dimensions and a supported currency", () => {
  assert.equal(Object.keys(regions).length, 10);
  for (const locale of Object.keys(regions)) {
    const copy = copyFor(locale);
    assert.ok(currencies[copy.currency]);
    for (const p of products) {
      assert.ok(copy.pieces[p.id].title);
      assert.match(copy.pieces[p.id].proposed_measurements, /cm|mm/);
    }
  }
});
test("fit guides, product links and page titles resolve", () => {
  assert.equal(Object.keys(guides).length, 3);
  for (const p of products) {
    assert.ok(guides[p.guide]);
    assert.ok(metadata[p.id].page_title.startsWith(p.title));
  }
  for (const [key, guide] of Object.entries(guides)) {
    assert.ok(metadata[key].page_title.startsWith(guide.title));
    for (const part of guide.body.flat())
      if (typeof part !== "string") assert.ok(product(part.id));
  }
});
test("SJ11 US targets plus 20% once and the four fixed currency conversions", () => {
  const expected = [
    [12600, 19479, 9846, 18190, 11771],
    [15480, 23932, 12097, 22348, 14462],
    [6600, 10203, 5158, 9528, 6166],
    [11400, 17624, 8909, 16458, 10650],
  ];
  products.forEach((piece, i) => {
    const price = piece.priceMinor;
    assert.equal(price.USD, Math.round([105, 129, 55, 95][i] * 120));
    assert.deepEqual(
      [price.USD, price.AUD, price.GBP, price.CAD, price.EUR],
      expected[i],
    );
  });
});
