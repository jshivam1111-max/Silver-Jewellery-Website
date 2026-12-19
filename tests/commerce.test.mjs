import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import {
  newLedger,
  quote,
  reserve,
  applyEvent,
  available,
} from "../src/commerce.js";
import { products } from "../src/catalogue.js";
import { record } from "../src/analytics.js";
import { operate } from "../server/ledger.mjs";
import { makeServer } from "../server/app.mjs";
import { checkConfig } from "../server/provider.mjs";
const sku = "SJ-N03-42P3CM",
  lines = [{ sku, qty: 1 }];
const body = { market: "AU", currency: "AUD", delivery: "standard", lines };
function fresh() {
  const d = newLedger(),
    o = reserve(d, body, "demo", 100);
  const send = (type, id = type, props = {}, now = 201) =>
    applyEvent(
      d,
      o.id,
      { type, id, currency: "AUD", amount: o.total, ...props },
      now,
    );
  return { d, o, send };
}
test("pricing ignores supplied unit prices, delivery charge, total, tax and discounts", () => {
  const o = quote({
    ...body,
    lines: [{ ...lines[0], unit: 1 }],
    total: 1,
    discount: 1000,
    tax: 0,
    shipping: 0,
  });
  assert.deepEqual(
    [o.total, o.tax, o.discount, o.shipping],
    [19479, 1771, 0, 0],
  );
});
test("discount, inclusive GST rounding and free delivery threshold", () => {
  const a = quote({ ...body, coupon: "EDIT5", delivery: "express" });
  assert.deepEqual([a.discount, a.total, a.tax], [974, 21005, 1910]);
  assert.equal(quote({ ...body, lines: [{ sku, qty: 2 }] }).shipping, 0);
  for (const patch of [
    { market: "UK" },
    { currency: "GBP" },
    { coupon: "FREE" },
    { delivery: "other" },
  ])
    assert.throws(() => quote({ ...body, ...patch }));
});
test("all opening sizes, retired SKU, duplicate lines and tampered quantities", () => {
  for (const p of products) {
    const order = { ...body, lines: [{ sku: p.sku, qty: 1 }] };
    if (p.sku) assert.equal(quote(order).subtotal, p.priceMinor.AUD);
    else assert.throws(() => quote(order));
  }
  for (const list of [
    [],
    [...lines, ...lines],
    [{ sku: "SJ-E01-02", qty: 1 }],
    ...[0, 25, -1, 1.5, "1"].map((qty) => [{ sku, qty }]),
  ])
    assert.throws(() => quote({ ...body, lines: list }));
});
test("stock reservation prevents oversell and expires", () => {
  const { d, o } = fresh();
  assert.equal(available(d, 200)[sku], 7);
  const four = { ...body, lines: [{ sku, qty: 4 }] };
  reserve(d, four, "second", 200);
  assert.throws(() => reserve(d, four, "third", 300), /quantity/);
  assert.equal(available(d, o.expires)[sku], 4);

  assert.equal(available(d, o.expires + 100)[sku], 8);
});
test("replay and late failed notifications cannot change paid stock twice", () => {
  const { o, d, send } = fresh();
  send("paid");
  send("paid");
  send("paid", "duplicate");
  send("declined");
  assert.deepEqual([d.stock[sku], o.state], [7, "paid"]);
});
test("wrong amount or currency rejected", () => {
  for (const patch of [{ amount: 1 }, { currency: "USD" }])
    assert.throws(() => fresh().send("paid", "x", patch));
});
test("decline, cancellation and delayed success release or quarantine", () => {
  for (const type of ["declined", "cancelled"]) {
    const { d, o, send } = fresh();
    send(type);
    assert.equal(available(d, 300)[sku], 8);
    send("paid");
    assert.equal(o.state, type);
    assert.equal(o.review, true);
    assert.throws(() => operate(d, o.id, "export"));
  }
  const { o, send } = fresh();
  send("paid", "late", {}, o.expires + 1);
  assert.equal(o.state, "expired");
  assert.ok(o.review);
});
test("courier export, tracking, return, partial and final refund plus inspected restock", () => {
  const { d, o, send } = fresh();
  const op = (a, arg, ref = a) => operate(d, o.id, a, arg, ref, 400);
  assert.throws(() => op("export"));
  assert.throws(() => op("refund", 1));
  send("paid");
  assert.equal(op("export").items[0].sku, sku);
  op("ship", "TRACK123");
  assert.equal(o.tracking, "TRACK123");
  op("return", "-");
  op("refund", 3000);
  op("refund", 3000);
  assert.equal(o.refunded, 3000);
  assert.throws(() => op("refund", 19000, "too-much"));
  op("refund", 16479, "rest");
  assert.equal(o.state, "refunded");
  assert.throws(() => op("restock", "unchecked"));
  op("restock", "inspected");
  op("restock", "inspected");
  assert.equal(d.stock[sku], 8);
});
test("local event allowlist, consent, reconciliation and deduplication", () => {
  const { o, send } = fresh();
  send("paid");
  const yes = { analytics: true, marketing: true };
  assert.deepEqual(record([], {}, "view_item", lines, "AUD"), []);
  let e = record([], yes, "purchase", lines, "AUD", {
    ...o,
    email: "synthetic",
  });
  e = record(e, yes, "purchase", lines, "AUD", o);
  assert.equal(e.length, 1);
  assert.equal(e[0].value + e[0].shipping, o.total / 100);
  assert.ok(!JSON.stringify(e).includes("synthetic"));
  send("refund", "r", { amount: 5200 });
  e = record(e, yes, "refund", lines, "AUD", o, o.refunds[0]);
  assert.equal(e[1].value, 52);
  assert.equal(e[1].meta, null);
  assert.equal(
    record([], { marketing: true }, "add_to_cart", lines, "AUD")[0].ga4,
    null,
  );
});
async function serve(t, settings = {}, request) {
  const server = makeServer({ ORDER_DB: ":memory:", ...settings }, request);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  return async (path, body, signature = "") => {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Razorpay-Signature": signature,
        },
        body: JSON.stringify(body),
      },
    );
    return { status: res.status, data: await res.json() };
  };
}
test("HTTP order privacy, service pricing and disabled webhook", async (t) => {
  const post = await serve(t);
  const {
    data: { order, token },
  } = await post("orders", { ...body, total: 1 });
  assert.equal(order.total, 19479);
  assert.ok(!order.digest);
  assert.equal((await post("status", { id: order.id })).status, 400);
  assert.equal(
    (await post("simulate", { id: order.id, token, type: "paid" })).data.state,
    "paid",
  );
  assert.equal((await post("webhook", {})).status, 400);
});
const env = {
  CHECKOUT_MODE: "razorpay-test",
  RAZORPAY_KEY_ID: "rzp_test_fixture",
  RAZORPAY_KEY_SECRET: randomBytes(20).toString("hex"),
  RAZORPAY_WEBHOOK_SECRET: randomBytes(20).toString("hex"),
};
test("hosted adapter with injected response and signed synthetic notifications", async (t) => {
  const post = await serve(t, env, async (url, options) => {
    const link = JSON.parse(options.body);
    assert.equal(link.currency, "AUD");
    return {
      ok: true,
      json: () => ({
        ...link,
        id: "fixture",
        short_url: "https://rzp.io/i/synthetic",
      }),
    };
  });
  const {
    data: { order, token, url },
  } = await post("orders", body);
  assert.equal(url, "https://rzp.io/i/synthetic");
  const key = { id: order.id, token };
  assert.equal((await post("simulate", { ...key, type: "paid" })).status, 400);
  const entity = {
    reference_id: order.id,
    id: "fixture",
    amount: 19479,
    amount_paid: 19479,
    status: "paid",
    currency: "AUD",
  };
  const event = {
    event: "payment_link.paid",
    payload: { payment_link: { entity } },
  };
  const signed = () =>
    post(
      "webhook",
      event,
      createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
        .update(JSON.stringify(event))
        .digest("hex"),
    );
  assert.equal((await post("webhook", event, "f".repeat(64))).status, 400);
  entity.id = "other";
  assert.equal((await signed()).status, 400);
  entity.id = "fixture";
  assert.equal((await signed()).status, 200);
  assert.equal((await signed()).status, 200);
  assert.equal((await post("status", key)).data.state, "paid");
  assert.equal((await post("stock", {})).data[sku], 7);
});
test("no live provider mode, failed link creation releases reservation", async (t) => {
  assert.throws(() => checkConfig({ CHECKOUT_MODE: "live" }));
  assert.throws(() => checkConfig({ ...env, RAZORPAY_KEY_ID: "invalid" }));
  const post = await serve(t, env, async () => ({ ok: false }));
  assert.equal((await post("orders", body)).status, 502);
  assert.equal((await post("stock", {})).data[sku], 8);
});

test("cold ledger snapshot restores a paid order and preserves duplicate protection", async () => {
  const { ledger } = await import("../server/ledger.mjs");
  const { mkdtempSync, copyFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const temp = mkdtempSync(join(tmpdir(), "al-test-"));
  try {
    const original = join(temp, "test.sqlite"),
      restored = join(temp, "recovered.sqlite");
    const db = ledger(original);
    const e = {
      type: "paid",
      amount: 19479,
      currency: "AUD",
      id: "mock-provider-1",
    };
    db.update((d) => {
      reserve(d, body, "demo", 100);
      applyEvent(d, "demo", e, 200);
    });
    db.close();
    copyFileSync(original, restored);
    const replica = ledger(restored);
    replica.update((d) => {
      applyEvent(d, "demo", e, 300);
      assert.equal(d.orders.demo.state, "paid");
      assert.equal(d.stock[sku], 7);
    });
    replica.close();
  } finally {
    rmSync(temp, { recursive: true });
  }
});

test("USD simulation quotes in cents, respects the AU destination and preserves order currency", async (t) => {
  const usd = { ...body, currency: "USD" };
  const q = quote(usd);
  assert.deepEqual(
    [q.subtotal, q.shipping, q.total, q.tax],
    [12600, 0, 12600, 1145],
  );
  assert.equal(quote({ ...usd, lines: [{ sku, qty: 2 }] }).shipping, 0);
  const promo = quote({ ...usd, coupon: "EDIT5", delivery: "express" });
  assert.deepEqual(
    [promo.discount, promo.shipping, promo.total, promo.tax],
    [630, 1617, 13587, 1235],
  );
  assert.throws(() => quote({ ...usd, market: "US" }));
  const post = await serve(t);
  const {
    data: { order, token },
  } = await post("orders", usd);
  assert.equal(order.total, 12600);
  const receipt = await post("simulate", { id: order.id, token, type: "paid" });
  assert.equal(receipt.data.currency, "USD");
  assert.equal(receipt.data.state, "paid");
  const provider = await serve(t, env, () =>
    assert.fail("USD must stay in the mock"),
  );
  assert.equal((await provider("orders", usd)).status, 400);
});

test("historical receipt analytics use the original amount when list prices change", () => {
  const { o, send } = fresh();
  send("paid");
  const past = {
    ...o,
    items: [{ sku, qty: 1, unit: 11900 }],
    subtotal: 11900,
    total: 13400,
  };
  const [ev] = record([], { analytics: true }, "purchase", lines, "AUD", past);
  assert.equal(ev.items[0].price, 119);
  assert.equal(ev.value, 119);
});

test("Pebble is one pair, delivery is waived when a second pair is added", () => {
  for (const [currency, total] of [
    ["USD", 7376],
    ["AUD", 11403],
  ]) {
    const order = (qty) =>
      quote({ ...body, currency, lines: [{ sku: "SJ-E03-PAIR", qty }] });
    assert.equal(order(1).total, total);
    assert.equal(order(2).shipping, 0);
  }
});

test("the Australian low-value preview stops before quoting large orders", () => {
  for (const currency of ["USD", "AUD"]) {
    const order = (qty) => quote({ ...body, currency, lines: [{ sku, qty }] });
    assert.ok(order(5).total > 0);
    assert.throws(() => order(6), /A\$1,000/);
  }
});
