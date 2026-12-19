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

test("SJ12 palette and SJ13 asset hashes match the imported brand and image records", () => {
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

test("SJ14 keeps six records unpublished and only four AU mock variants can be quoted", () => {
  assert.equal(master.can_publish, false);
  assert.equal(master.canonical_origin, null);
  assert.equal(products.length, 6);
  assert.equal(products.filter((p) => p.sku).length, 4);
  let eligible = 0;
  for (const row of master.products) {
    const p = product(row.product_id);
    assert.equal(row.publication_enabled, false);
    assert.equal(row.approved_for_sale, false);
    assert.equal(row.stock, null);
    assert.equal(row.sku, p.sku);
    assert.equal(row.preview_path, "/silver/index.html#/product/" + p.id);
    assert.equal(row.markets.length, 9);
    assert.deepEqual(
      Object.keys(p.priceMinor).sort(),
      Object.keys(currencies).sort(),
    );
    for (const entry of row.markets) {
      assert.equal(entry.price_minor, null);
      assert.equal(entry.allowed_to_sell, false);
      assert.equal(entry.allowed_to_publish, false);
      assert.ok(Number.isSafeInteger(p.priceMinor[entry.currency]));
      const payload = {
        lines: [{ sku: row.variant_id, qty: 1 }],
        market: entry.market,
        currency: entry.currency,
        delivery: "standard",
      };
      if (entry.allow_local_simulation) {
        assert.equal(entry.market, "AU");
        assert.equal(quote(payload).subtotal, p.priceMinor.AUD);
        eligible++;
      } else assert.throws(() => quote(payload));
    }
    if (!row.sku) assert.equal(variant(row.variant_id), undefined);
  }
  assert.equal(eligible, 4);
});

test("regional labels, units and currencies join every record in the intended market", () => {
  assert.equal(Object.keys(regions).length, 10);
  for (const locale of Object.keys(regions)) {
    const local = copyFor(locale);
    for (const row of master.products) {
      const note = local.pieces[row.product_id];
      assert.ok(note.title && local.notice);
      assert.equal(Boolean(note.proposed_measurements), Boolean(row.sku));
      assert.equal(
        row.markets.find((m) => m.market === local.market).currency,
        local.currency,
      );
    }
  }
});

test("the three guides and fifteen metadata records point to known content", () => {
  assert.deepEqual(
    Object.keys(metadata).sort(),
    [
      ...products.map((p) => p.id),
      "home",
      "women",
      "men",
      "shared",
      "gifts",
      "care",
      "hoops",
      "length",
      "wrist",
    ].sort(),
  );
  for (const p of products) if (p.guide) assert.ok(guides[p.guide]);
  assert.equal(Object.keys(guides).length, 3);
  for (const guide of Object.values(guides)) {
    assert.equal(guide.body.length, 3);
    for (const fragment of guide.body.flat()) {
      if (typeof fragment === "string")
        assert.doesNotMatch(fragment, /\/silver\//);
      else assert.ok(fragment.text && product(fragment.id));
    }
  }
});

test("all six USD prices have exactly one 20% premium before cent rounding", () => {
  const expectedCents = [7632, 10601, 16961, 23321, 4240, 12721];
  const weights = [3.6, 5, 8, 11, 2, 6];
  products.forEach((p, i) => {
    const reference = (weights[i] * 0.925 * 13.9) / (31.1034768 * 0.023397514);
    assert.equal(p.priceMinor.USD, Math.round(reference * 1.2 * 100));
    assert.equal(p.priceMinor.USD, expectedCents[i]);
    for (const [code, rate] of Object.entries({
      AUD: 1.54707046,
      CAD: 1.44223465,
      GBP: 0.78173536,
      EUR: 0.93209762,
    })) {
      assert.equal(p.priceMinor[code], Math.round(rate * expectedCents[i]));
    }
  });
});
