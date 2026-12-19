import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({ offline: true });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (r) => {
    if (!r.isNavigationRequest() && /^https?:/.test(r.url()))
      errors.push("Network request");
  });
  await page.route("http://127.0.0.1/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: readFileSync("offline/Avela-Loom.html"),
    }),
  );
  await page.goto("http://127.0.0.1/");
  await page.locator(".campaign").first().waitFor();
  await page.locator(".tile a").first().click();
  await page.getByRole("button", { name: "12 mm · Pair" }).click();
  for (const name of [
    /Add to bag/i,
    /^Checkout$/i,
    /Continue to test payment/i,
    /Simulate success/i,
  ])
    await page.getByRole("button", { name }).click();
  await page.getByText("Test order confirmed").waitFor();
  assert.ok((await page.locator(".summary").innerText()).includes("US$86.02"));
  await page.evaluate(() =>
    Promise.all([...document.images].map((img) => img.decode())),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Offline file passed with network disabled, including a simulated purchase.",
  );
} finally {
  await browser.close();
}
