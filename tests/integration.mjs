import { chromium } from "playwright-core";
import { build, preview } from "vite";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
import { writeFileSync, readFileSync } from "node:fs";

// The packager supplies a fresh temporary directory with the actual extracted ZIP.
const root = resolve(process.argv[2]);
const home = resolve(root, "index.html"),
  about = resolve(root, "about.html");
const original =
  '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Existing site</title><style>body{color:navy}</style></head><body><h1>Existing home</h1><a href="/about.html">About</a><a href="/silver/index.html">Silver Jewellery</a></body></html>';
writeFileSync(home, original, { flag: "wx" });
writeFileSync(about, "<h1>About fixture</h1>", { flag: "wx" });
await build({
  root,
  configFile: false,
  build: { rolldownOptions: { input: { home, about } } },
});
const server = await preview({
  root,
  configFile: false,
  preview: { port: 0, host: "127.0.0.1" },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  // Start from an empty shop on phone and desktop. Also check a returning visitor.
  for (const width of [360, 1440, 768]) {
    const returning = width === 768;
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const base = server.resolvedUrls.local[0];
    await page.goto(base);
    await page.evaluate((returning) => {
      localStorage.setItem("parent-cart", "untouched");
      if (!returning) return;
      localStorage.setItem("al:v1:currency", JSON.stringify("GBP"));
      localStorage.setItem("al:v1:saved", JSON.stringify(["SJ-N01"]));
    }, returning);
    await page.getByText("About", { exact: true }).click();
    await page.getByText("About fixture").waitFor();
    await page.goBack();
    await page.route("**/*", (route) => {
      if (
        route
          .request()
          .url()
          .startsWith(base + "silver/") ||
        route.request().url() === base
      )
        return route.continue();
      errors.push(route.request().url());
      return route.abort();
    });
    await page.getByText("Silver Jewellery").click();
    await page.locator(".hero").waitFor();
    assert.equal(
      await page.locator("footer select").inputValue(),
      returning ? "en-GB" : "en-US",
    );
    if (returning) await page.getByLabel(/Wishlist, 1 saved/).waitFor();
    else
      assert.equal(
        await page.locator(".tile-details span").first().textContent(),
        "US$76.32",
      );
    await page.locator(".tile a").first().click();
    assert.equal(page.url(), base + "silver/index.html#/product/SJ-E01");
    await page.reload();
    await page.locator(".gallery img").evaluate((el) => el.decode());
    const button = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    await button("Save Arc huggies").click();
    await button("Fit guide").click();
    await page.getByRole("dialog").getByRole("link").click();
    await page.locator(".reading").waitFor();
    await page.reload();
    await page.locator(".reading img").evaluate((el) => el.decode());
    await page.locator(".reading p a").first().click();
    await page
      .getByLabel(returning ? /Wishlist, 2 saved/ : /Wishlist, 1 saved/)
      .waitFor();
    for (const name of [
      "12 mm · Pair",
      /Add to bag/i,
      /^Checkout$/i,
      ...(returning ? [/Review in AUD/i] : []),
      /Continue to test payment/i,
      /Simulate success/i,
    ])
      await button(name).click();
    await page.getByText("Test order confirmed").waitFor();
    assert.ok(
      (await page.locator(".summary").innerText()).includes(
        returning ? "A$133.07" : "US$86.02",
      ),
    );
    await page.locator("footer .parent-link").click();
    await page.getByText("Existing home").waitFor();
    assert.equal(await page.title(), "Existing site");
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.body).color),
      "rgb(0, 0, 128)",
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("parent-cart")),
      "untouched",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      returning ? "saved preferences" : "first visit",
      "existing pages, store deep links, fit guide, wishlist, bag, local checkout and parent return",
    );
    await page.close();
  }
  assert.equal(readFileSync(home, "utf8"), original);

  // Work only on the temporary parent build. There is no rebuild after these edits.
  const sample = resolve(root, "dist/silver/edit");
  function tryEdit(file, before, after) {
    const path = resolve(sample, file);
    const text = readFileSync(path, "utf8");
    assert.ok(text.includes(before), file);
    writeFileSync(path, text.replace(before, after));
  }
  tryEdit("home.js", "Signature pieces", "Test collection");
  tryEdit("home.js", "#FCFBF8", "#FFFAF0");
  tryEdit("products.js", "priceUSD: 76.32", "priceUSD: 81.75");
  tryEdit("products.js", "Arc huggie hoops", "Arc sample hoops");
  tryEdit("policies.js", "The first sketches", "Sample story");

  const testPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  testPage.setDefaultTimeout(5000);
  const url = server.resolvedUrls.local[0] + "silver/index.html";
  await testPage.goto(url);
  await testPage.getByRole("heading", { name: "Test collection" }).waitFor();
  assert.equal(
    await testPage
      .locator("body")
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--paper").trim(),
      ),
    "#FFFAF0",
  );
  assert.equal(
    await testPage.locator(".tile-details span").first().textContent(),
    "US$81.75",
  );
  await testPage.locator(".tile a").first().click();
  await testPage.getByRole("heading", { name: "Arc sample hoops" }).waitFor();
  for (const name of ["12 mm · Pair", /Add to bag/i, /^Checkout$/i])
    await testPage.getByRole("button", { name }).click();
  await testPage.locator(".summary").waitFor();
  assert.ok(
    (await testPage.locator(".summary").innerText()).includes("US$91.45"),
  );
  await testPage.goto(url + "#/about");
  await testPage.getByRole("heading", { name: "Sample story" }).waitFor();
  console.log(
    "PASS direct edits without a rebuild • home, colour, name, item price, checkout total and story",
  );
  await testPage.close();
} finally {
  await browser.close();
  await server.close();
}
