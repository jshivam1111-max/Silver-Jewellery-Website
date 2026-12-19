import { chromium } from "playwright-core";
import { preview } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync } from "node:fs";
import { makeServer } from "../server/app.mjs";
import { money, products } from "../src/catalogue.js";
import { regions, copyFor } from "../src/regions.js";
import metadata from "../src/content/metadata.json" with { type: "json" };
import guides from "../src/content/guides.json" with { type: "json" };
import { pages } from "../edit/policies.js";
import { once } from "node:events";
const staticSite = await preview({ preview: { port: 0, host: "127.0.0.1" } });
const app = makeServer({ ORDER_DB: ":memory:" });
app.listen(0, "127.0.0.1");
await once(app, "listening");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const results = [],
  violations = [];
mkdirSync("evidence", { recursive: true });
try {
  for (const width of [360, 768, 1440]) {
    const origin =
      width === 1440
        ? "http://127.0.0.1:" + app.address().port + "/service/"
        : staticSite.resolvedUrls.local[0];
    const page = await browser.newPage({
      viewport: { width, height: width === 360 ? 800 : 1000 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const errors = [],
      requests = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log("Page error", e.message);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (!url.startsWith(new URL(origin).origin + "/")) {
        requests.push(url);
        return route.abort();
      }
      return route.continue();
    });
    const btn = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const goto = async (route) => {
      await page.goto(origin + "#/" + route);
      await page.waitForTimeout(100);
      await page.waitForSelector("main");
      assert.ok((await page.title()).includes("Avela Loom"));
    };
    const evidence = (note) => {
      console.log(width, note);
      results.push([width, note]);
    };
    const fit = async () => {
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        page.url() + " overflow",
      );
      assert.equal(await page.locator("img:not([alt])").count(), 0);
      await page.evaluate(async () => {
        const imgs = [...document.images];
        await Promise.all(
          imgs.map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
      });
    };
    const shot = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      await page.screenshot({
        path: "evidence/" + width + "-" + name + ".png",
        fullPage: name !== "bag",
      });
    };
    const audit = async (name) => {
      if (!(await page.evaluate(() => !!window.axe)))
        await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      const v = await page.evaluate(async () => {
        const r = await window.axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        });
        return r.violations.map((i) => [
          i.id,
          i.nodes.map((n) => n.target + " " + n.failureSummary).slice(0, 3),
        ]);
      });
      if (v.length) {
        console.log(name, JSON.stringify(v).slice(0, 700));
        violations.push({ width, name, v });
      }
    };
    const logs = () =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem("al:v1:events") || "[]"),
      );
    await goto("");
    await fit();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.dataset.checkout === "server",
      ),
      width === 1440,
    );
    const destinations = await page
      .locator("a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    assert.ok(
      destinations.every(
        (path) =>
          path === "#main" ||
          /^#\/(|shop|product\/SJ-[A-Z]\d{2}|men|women|shared|gifts|wishlist|about|journal|faq|terms|privacy|accessibility|contact|status|shipping|care|returns)$/.test(
            path,
          ),
      ),
    );
    const snapshot = await page.locator("main").ariaSnapshot();
    assert.match(snapshot, /heading.*Silver/);
    assert.match(snapshot, /Explore the collection/i);
    assert.equal(await page.title(), metadata.home.page_title);
    assert.equal(await page.locator("footer select").inputValue(), "en-US");
    assert.equal(
      await page.locator(".tile-details span").first().textContent(),
      "US$76.32",
    );
    assert.match(
      await page.locator("header .logo img").getAttribute("src"),
      /^data:image\/svg/,
    );
    for (const locale of Object.keys(regions).reverse()) {
      await page.locator("footer select").selectOption(locale);
      const code = copyFor(locale).currency;
      await fit();
      const expected = money(products[0].priceMinor[code], code);
      assert.equal(
        await page.locator(".tile-details span").first().textContent(),
        expected,
      );
    }
    await fit();
    await page.locator("footer select").selectOption("en-US");
    await shot("home");
    await audit("home");
    const perf = await page.evaluate(() => [
      performance.getEntriesByType("navigation")[0].loadEventEnd,
      performance
        .getEntriesByType("resource")
        .reduce((s, r) => s + r.transferSize, 0),
    ]);
    evidence(
      "home local load " +
        Math.round(perf[0]) +
        " ms and " +
        perf[1] +
        " resource bytes",
    );
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      "Skip to content",
    );
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "main");
    await btn("Next slide").click();
    await page.getByText("A study", { exact: false }).first().waitFor();
    await btn("Shop the look").click();
    await page.getByRole("dialog").waitFor();
    assert.equal(await page.locator(".result").count(), 2);
    await page.keyboard.press("Escape");
    await btn("Search").click();
    await page.getByLabel("Search pieces").fill("oval");
    assert.equal(await page.locator(".result").count(), 3);
    await page.keyboard.press("Escape");
    await goto("shop");
    await fit();
    await audit("catalogue");
    await page.getByLabel("Category").selectOption("Necklaces");
    assert.equal(await page.locator(".tile").count(), 2);
    await page.getByLabel("Sort by").selectOption("High to low");
    assert.equal(
      await page.locator(".tile h3").first().innerText(),
      "Reed chain",
    );
    await page.getByLabel("Search this collection").fill("nonsense");
    await btn("Clear filters").click();
    await page.getByLabel("Available", { exact: true }).check();
    assert.equal(await page.locator(".tile").count(), 4);
    await btn("Save Arc huggies").click();
    await page.reload();
    await page.getByLabel(/Wishlist, 1/).click();
    await page.getByRole("heading", { name: "Your wishlist" }).waitFor();
    assert.equal(await page.locator(".tile").count(), 1);
    await btn("Unsave Arc huggies").click();
    await page.getByText("Your wishlist is empty").waitFor();
    evidence(
      "keyboard, carousel, drawers, search, filters, sort, wishlist and persistence",
    );
    for (const p of products) {
      await goto("product/" + p.id);
      await fit();
      assert.equal(await page.title(), metadata[p.id].page_title);
      assert.equal(
        await page.locator('meta[name="description"]').getAttribute("content"),
        metadata[p.id].meta_description,
      );
      assert.match(
        await page.locator('meta[name="robots"]').getAttribute("content"),
        /noindex/,
      );
      assert.equal(
        await page
          .locator('script[type="application/ld+json"],link[rel="canonical"]')
          .count(),
        0,
      );
      assert.equal(await page.locator("h1").innerText(), p.title);
      assert.equal(
        await page.locator(".thumbs button").count(),
        p.frames.length,
      );
      assert.equal(
        await page.locator(".gallery img").getAttribute("alt"),
        p.frames[0].alt,
      );
      await page.getByText(p.faq.question, { exact: true }).click();
      await page.getByText(p.faq.answer, { exact: true }).waitFor();
      await page.getByText(p.faq.question, { exact: true }).click();
      if (!p.sku) {
        assert.ok(await btn(/Study only/i).isDisabled());
        continue;
      }
      if (p.id === "SJ-E01") {
        await shot("product");
        await audit("product");
      }
      await btn("Fit guide").click();
      await page.getByRole("dialog").getByText(p.measure).waitFor();
      await page.keyboard.press("Escape");
      for (let index = 1; index < p.frames.length; index++) {
        await btn("Show image " + (index + 1)).click();
        await btn("Enlarge image").click();
        const zoom = page.locator(".zoom img");
        await zoom.evaluate((i) => i.decode());
        assert.equal(await zoom.getAttribute("src"), p.frames[index].src);
        await page.keyboard.press("Escape");
      }
      await btn(/Add to bag/i).click();
      await page.getByRole("alert").waitFor();
      await btn(p.variant).click();
      await btn(/Add to bag/i).click();
      await page.getByRole("dialog").waitFor();
      await btn("Increase " + p.name).click();
      await btn("Reduce " + p.name).click();
      if (p.id === "SJ-E01") {
        await shot("bag");
        await audit("bag");
      }
      await btn(/Remove$/i)
        .first()
        .click();
      await page.getByText("Your bag is empty").waitFor();
      await page.keyboard.press("Escape");
    }
    assert.equal((await logs()).length, 0);
    evidence(
      "six products, gallery, FAQs, fit notes, preview metadata, no schema, size guards, four bag updates and two blocked studies",
    );
    await goto("product/SJ-E01");
    for (const locale of Object.keys(regions).reverse()) {
      await page.locator("footer select").selectOption(locale);
      const copy = copyFor(locale);
      assert.equal(
        await page.locator("h1").textContent(),
        copy.pieces["SJ-E01"].title,
      );
      assert.equal(
        await page.locator(".proportion span").textContent(),
        copy.pieces["SJ-E01"].proposed_measurements,
      );
      if (locale === "fr-CA") {
        await page.reload();
        await page.getByRole("heading", { name: "Créoles Arc" }).waitFor();
        await btn("Search").click();
        await page.getByLabel("Search pieces").fill("Créoles");
        assert.ok(await page.locator(".result").count());
        await page.keyboard.press("Escape");
      }
    }
    await goto("journal");
    await fit();
    await audit("journal");
    for (const [key, guide] of Object.entries(guides)) {
      await page.locator('a[href="#/journal/' + key + '"]').click();
      await page
        .getByRole("heading", { name: guide.title, level: 1 })
        .waitFor();
      await fit();
      await page.waitForFunction(
        (expected) => document.title === expected,
        metadata[key].page_title,
      );
      assert.equal(await page.title(), metadata[key].page_title);
      const links = page.locator(".reading p a");
      assert.equal(await links.count(), 2);
      const target = await links.first().getAttribute("href");
      await links.first().click();
      await page.waitForURL(origin + target);
      await page.locator(".gallery").waitFor();
      await goto("journal");
    }
    evidence(
      "ten regional title and fit previews, saved locale, journal and product links",
    );
    await btn("Privacy choices").click();
    await btn("Reject optional").click();
    await goto("product/SJ-E01");
    assert.equal((await logs()).length, 0);
    await btn("Privacy choices").click();
    await btn("Allow both").click();
    await page.locator("footer select").selectOption("en-GB");
    await btn("12 mm · Pair").click();
    await btn(/Add to bag/i).click();
    await page.reload();
    await btn(/Shopping bag, 1/).click();
    await btn(/Checkout$/i).click();
    await btn(/Review in USD/i).click();
    await page.getByLabel("Destination").selectOption("GB");
    assert.ok(await btn(/Continue to test payment/i).isDisabled());
    await page.getByLabel("Destination").selectOption("AU");
    await page.getByLabel("Sample postcode").fill("x");
    await btn(/Continue to test payment/i).click();
    await page.getByRole("alert").waitFor();
    await page.getByLabel("Sample postcode").fill("2000");
    await page.getByLabel("Discount code").fill("EDIT10");
    await btn("Apply").click();
    await page.getByLabel(/Express/).check();
    assert.ok(
      (await page.locator(".summary").innerText()).includes("US$84.85"),
    );
    await fit();
    await shot("checkout");
    await audit("checkout");
    await btn(/Continue to test payment/i).click();
    await btn(/Simulate decline/i).click();
    await page.getByText("Payment declined", { exact: true }).waitFor();
    await btnOrLink("Try checkout again");
    await page.locator(".summary").waitFor();
    assert.ok(
      (await page.locator(".summary").innerText()).includes("US$84.85"),
    );
    assert.equal(await page.getByLabel("Discount code").inputValue(), "EDIT10");
    await btn(/Continue to test payment/i).click();
    await btn(/Cancel checkout/i).click();
    await page.getByText("Checkout cancelled").waitFor();
    await btnOrLink("Try checkout again");
    await page.locator(".summary").waitFor();
    assert.ok(
      (await page.locator(".summary").innerText()).includes("US$84.85"),
    );
    assert.equal(await page.getByLabel("Discount code").inputValue(), "EDIT10");
    await btn(/Continue to test payment/i).click();
    await btn(/Simulate success/i).click();
    await page.getByText("Test order confirmed").waitFor();
    await page.reload();
    await page.getByText("Test order confirmed").waitFor();
    assert.equal((await logs()).filter((i) => i.ga4 === "purchase").length, 1);
    const purchase = (await logs()).find((e) => e.ga4 === "purchase");
    assert.deepEqual(
      [purchase.currency, purchase.value, purchase.shipping],
      ["USD", 68.69, 16.16],
    );
    assert.ok(
      (await page.locator(".summary").innerText()).includes("US$84.85"),
    );
    assert.ok(!JSON.stringify(await logs()).includes("@"));
    await btn("Privacy choices").click();
    await btn("Reject optional").click();
    await page.reload();
    await page.getByText("Test order confirmed").waitFor();
    assert.equal((await logs()).length, 0);
    evidence(
      "currency, market, form validation, discount, delivery, decline, cancellation, retry, confirmation, consent and deduplication",
    );
    for (const path of [
      ...Object.keys(pages),
      "women",
      "men",
      "shared",
      "gifts",
      "bad-link",
    ]) {
      await goto(path);
      await fit();
      if (path === "shared" || path === "gifts") {
        await audit(path);
        const asset = path === "gifts" ? "pack" : "shared";
        assert.equal(
          await page.locator(".feature img").getAttribute("src"),
          "./images/" + asset + ".webp",
        );
        assert.equal(
          await page.locator(".tile").count(),
          path === "gifts" ? 4 : 3,
        );
      }
      const text = await page.locator("main").innerText();
      assert.ok(
        text.includes(
          pages[path]?.[0] || (path === "bad-link" ? "Page not found" : ""),
        ),
        path,
      );
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    evidence(
      "all editorial and policy routes, recovery, images, no overflow, errors or external requests",
    );
    await page.close();
    async function btnOrLink(text) {
      await page.getByRole("link", { name: new RegExp(text, "i") }).click();
    }
  }
  writeFileSync(
    "evidence/browser.json",
    JSON.stringify({ results, violations }, null, 2),
  );
  assert.equal(violations.length, 0, "axe violations");
  console.log("All browser checks passed");
} finally {
  await browser.close();
  await staticSite.close();
  await new Promise((r) => app.close(r));
}
