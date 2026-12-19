import { chromium } from "playwright-core";
import { preview } from "vite";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";

const host = await preview({ preview: { port: 0, host: "127.0.0.1" } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
mkdirSync("evidence/phones", { recursive: true });

async function swipe(page, target) {
  const bounds = await page.locator(target).boundingBox();
  const y = bounds.y + bounds.height * 0.35;
  const session = await page.context().newCDPSession(page);
  for (const [type, ratio] of [
    ["touchStart", 0.8],
    ["touchMove", 0.65],
    ["touchMove", 0.5],
    ["touchMove", 0.35],
    ["touchMove", 0.2],
    ["touchEnd", 0],
  ]) {
    // Space actual touch points so Chromium does not interpret this as a fling.
    await page.waitForTimeout(type === "touchEnd" ? 135 : 55);
    const x = bounds.x + bounds.width * ratio;
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: ratio ? [{ x, y }] : [],
    });
  }
  await session.detach();
}
try {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [360, 800],
    [430, 932],
    [412, 915],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(response.url());
    });
    const tap = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" }).tap();
    async function capture(label) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(360);
      await page.screenshot({
        path: "evidence/phones/" + width + "-" + label + ".png",
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        label + " overflow",
      );
    }
    await page.goto(host.resolvedUrls.local[0]);
    await page.locator(".campaign").evaluate((i) => i.decode());
    await page.waitForTimeout(600);
    assert.match(
      await page.locator(".campaign").evaluate((i) => i.currentSrc),
      /muse-mobile/,
    );
    await capture("home");
    await swipe(page, ".hero");
    await page.waitForTimeout(740);
    await page.locator(".scene.form img").evaluate((i) => i.decode());
    await capture("second");
    await tap("Previous slide");
    await tap("Open navigation");
    await capture("menu");
    await tap("Close");
    await page.locator(".tile a").first().tap();
    await page.locator(".gallery img").evaluate((i) => i.decode());
    await capture("product");
    const bar = await page.locator(".buy").boundingBox();
    assert.ok(
      bar.y > 0 && bar.y + bar.height <= height + 1,
      "Purchase controls within reach",
    );
    await swipe(page, ".gallery");
    await page
      .locator(".thumbs button:nth-child(2)[aria-pressed=true]")
      .waitFor();
    await page.waitForTimeout(700);
    assert.equal(await page.locator(".fit-label").innerText(), "42 / 45 cm");

    await tap(/Add to bag/i);
    await page.getByRole("dialog", { name: /Your bag/ }).waitFor();
    await capture("bag");
    await tap(/^Checkout$/i);
    await page.locator(".summary").waitFor();
    await capture("checkout");
    await tap(/Continue to test payment/i);
    await tap(/Simulate success/i);
    await page.getByText("Test order confirmed").waitFor();
    assert.ok((await page.locator(".summary").innerText()).includes("US$126"));
    await capture("receipt");
    assert.deepEqual(errors, []);
    console.log(
      "Touch passed",
      width,
      height,
      "swipes, menu, fit, bag, checkout, receipt and width checks",
    );
    await page.close();
  }
} finally {
  await browser.close();
  await host.close();
}
