import { canSimulate, shippingRates } from "./pricing.js";
import { products, variant } from "./catalogue.js";
export function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}
export function quote({ lines, market, currency, coupon = "", delivery }) {
  requireValue(
    market === "AU" && canSimulate(currency),
    "The Australian simulation supports USD and AUD.",
  );
  requireValue(
    ["standard", "express"].includes(delivery),
    "Choose a delivery option.",
  );
  requireValue(coupon === "" || coupon === "EDIT5", "Unknown preview code.");
  requireValue(
    Array.isArray(lines) && lines.length > 0 && lines.length <= products.length,
    "Check your bag.",
  );
  const seen = new Set();
  const items = lines.map(({ sku, qty }) => {
    const p = variant(sku);
    requireValue(
      p?.stock &&
        !seen.has(sku) &&
        Number.isInteger(qty) &&
        qty > 0 &&
        qty <= p.stock,
      "Check the variant and available quantity.",
    );
    seen.add(sku);
    return { sku, qty, unit: p.priceMinor[currency] };
  });
  const subtotal = items.reduce((s, i) => s + i.qty * i.unit, 0);
  const discount = coupon ? Math.round(subtotal / 20) : 0;
  const rates = shippingRates(currency);
  requireValue(
    subtotal <= rates.maxItemsValue,
    "This preview covers up to A$1,000 of jewellery. Edit your bag to continue.",
  );
  const shipping =
    delivery === "express"
      ? rates.express
      : subtotal >= rates.freeFrom
        ? 0
        : rates.standard;
  const total = subtotal - discount + shipping;
  return {
    items,
    market,
    currency,
    delivery,
    coupon,
    subtotal,
    discount,
    shipping,
    tax: Math.round(total / 11),
    total,
  };
}
export const newLedger = () => ({
  stock: Object.fromEntries(
    products.filter((p) => p.sku).map((p) => [p.sku, p.stock]),
  ),
  orders: {},
  events: [],
});
export function expire(db, now) {
  for (const o of Object.values(db.orders))
    if (o.state === "pending" && o.expires <= now) o.state = "expired";
}
export function available(db, now) {
  expire(db, now);
  const result = { ...db.stock };
  for (const o of Object.values(db.orders))
    if (o.state === "pending") for (const i of o.items) result[i.sku] -= i.qty;
  return result;
}
export function reserve(db, input, id, now) {
  const priced = quote(input),
    stock = available(db, now);
  requireValue(!db.orders[id], "Duplicate order.");
  for (const i of priced.items)
    requireValue(
      i.qty <= stock[i.sku],
      "That quantity is no longer available. Update your bag.",
    );
  return (db.orders[id] = {
    ...priced,
    id,
    state: "pending",
    created: now,
    expires: now + 1200000,
    refunded: 0,
    refunds: [],
  });
}
export function applyEvent(db, id, event, now) {
  expire(db, now);
  const o = db.orders[id];
  requireValue(
    o?.id === id && event.id && typeof event.id === "string",
    "Unknown order or event.",
  );
  if (db.events.includes(event.id)) return o;
  const { type, amount } = event;
  if (type === "paid") {
    requireValue(
      amount === o.total && event.currency === o.currency,
      "Payment amount or currency mismatch.",
    );
    if (o.state === "pending") {
      for (const i of o.items) db.stock[i.sku] -= i.qty;
      o.state = "paid";
      o.paidAt = now;
    } else if (!o.paidAt) {
      o.review = true;
    } // delayed capture, never dispatch automatically
  } else if (["cancelled", "declined", "expired"].includes(type)) {
    if (o.state === "pending") o.state = type;
  } else if (type === "ship") {
    requireValue(
      o.state === "paid" &&
        !o.refunded &&
        /^[A-Z0-9-]{4,40}$/.test(event.tracking || ""),
      "Cannot fulfil.",
    );
    o.state = "shipped";
    o.tracking = event.tracking;
  } else if (type === "return") {
    requireValue(o.state === "shipped", "Shipment required.");
    o.state = "returned";
  } else if (type === "refund") {
    requireValue(
      o.paidAt &&
        Number.isInteger(amount) &&
        amount > 0 &&
        o.refunded + amount <= o.total,
      "Invalid refund.",
    );
    o.refunded += amount;
    o.refunds.push({ amount, id: event.id });
    if (o.refunded === o.total) o.state = "refunded";
  } else if (type === "restock") {
    requireValue(
      o.state === "refunded" && !o.restocked && event.inspected === true,
      "Inspection required.",
    );
    for (const i of o.items) db.stock[i.sku] += i.qty;
    o.restocked = true;
  } else throw Error("Unknown event.");
  db.events.push(event.id);
  return o;
}
