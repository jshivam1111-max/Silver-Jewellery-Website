import { DatabaseSync } from "node:sqlite";
import { newLedger, applyEvent, requireValue } from "../src/commerce.js";
import { variant } from "../src/catalogue.js";
export function ledger(file) {
  const db = new DatabaseSync(file);
  db.exec(
    "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY, data TEXT NOT NULL)",
  );
  db.prepare("INSERT OR IGNORE INTO ledger VALUES (1,?)").run(
    JSON.stringify(newLedger()),
  );
  // One small fixture ledger, with synchronous writes held only for the transition.
  const update = (fn) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const d = JSON.parse(
        db.prepare("SELECT data FROM ledger WHERE id=1").get().data,
      );
      const result = fn(d);
      db.prepare("UPDATE ledger SET data=? WHERE id=1").run(JSON.stringify(d));
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  return { update, close: () => db.close() };
}
export function courier(order) {
  requireValue(
    order?.state === "paid" && !order.review && !order.refunded,
    "Order cannot be dispatched.",
  );
  return {
    testOnly: true,
    id: order.id,
    origin: "IN",
    destination: order.market,
    currency: order.currency,
    recipient: "SYNTHETIC ONLY",
    delivery: order.delivery,
    items: order.items.map((i) => ({ ...i, description: variant(i.sku).name })),
    discount: order.discount,
    shipping: order.shipping,
    total: order.total,
    tax: order.tax,
    holds: [
      "identity and address",
      "IEC, GST and AD details",
      "classification and invoice",
      "net and gross weight",
      "purity, origin, insurance and carrier approval",
      "applicable courier export declaration",
    ],
  };
}
export function operate(d, id, action, arg, reference, now = Date.now()) {
  const o = d.orders[id];
  requireValue(o?.id === id && !o.hosted, "Local mock orders only.");
  if (action === "export") return courier(o);
  requireValue(
    ["ship", "return", "refund", "restock"].includes(action) && reference,
    "Operator reference required.",
  );
  const event = {
    type: action,
    id: [id, action, reference].join(":"),
    amount: Number(arg),
    tracking: arg,
    inspected: arg === "inspected",
  };
  applyEvent(d, id, event, now);
  return {
    id,
    state: o.state,
    refunded: o.refunded,
    tracking: o.tracking,
    restocked: o.restocked,
  };
}
