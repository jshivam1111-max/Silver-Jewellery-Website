import { createHmac, timingSafeEqual } from "node:crypto";
import { requireValue } from "../src/commerce.js";

export function checkConfig(env) {
  const mode = env.CHECKOUT_MODE || "mock";
  requireValue(
    ["mock", "razorpay-test"].includes(mode),
    "No live mode is available.",
  );
  if (mode === "razorpay-test") {
    requireValue(
      /^rzp_test_[a-zA-Z0-9]+$/.test(env.RAZORPAY_KEY_ID) &&
        env.RAZORPAY_KEY_SECRET &&
        env.RAZORPAY_WEBHOOK_SECRET,
      "Test account settings required.",
    );
  }
  return mode;
}
export async function createLink(order, env, request = fetch) {
  requireValue(
    checkConfig(env) === "razorpay-test",
    "Test credentials required.",
  );
  const auth = Buffer.from(
    env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET,
  ).toString("base64");
  const response = await request("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: {
      Authorization: "Basic " + auth,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      reference_id: order.id,
      amount: order.total,
      currency: order.currency,
      description: "Avela Loom test checkout",
      expire_by: Math.floor(order.expires / 1000),
      accept_partial: false,
      notify: { sms: false, email: false },
      reminder_enable: false,
    }),
  });
  requireValue(response.ok, "Test checkout provider rejected the request.");
  const link = await response.json();
  requireValue(
    link.id &&
      link.reference_id === order.id &&
      link.currency === order.currency &&
      link.amount === order.total &&
      /^https:\/\/(rzp\.io|rzp\.in|[a-z0-9.-]*\.razorpay\.com)\//i.test(
        link.short_url,
      ),
    "Unexpected test response.",
  );
  return { providerId: link.id, url: link.short_url };
}
export function notification(raw, signature, secret) {
  requireValue(
    secret &&
      /^[0-9a-f]{64}$/i.test(signature || "") &&
      timingSafeEqual(
        createHmac("sha256", secret).update(raw).digest(),
        Buffer.from(signature, "hex"),
      ),
    "Invalid signature.",
  );
  const { event, payload } = JSON.parse(raw);
  const type = new Map([
    ["payment_link.paid", "paid"],
    ["payment_link.cancelled", "cancelled"],
    ["payment_link.expired", "expired"],
  ]).get(event);
  requireValue(type, "Unexpected event.");
  const link = payload.payment_link.entity;
  requireValue(
    link.id && link.reference_id && link.status === type,
    "Invalid link state.",
  );
  if (type === "paid")
    requireValue(link.amount_paid === link.amount, "Incomplete payment.");
  return {
    orderId: link.reference_id,
    providerId: link.id,
    id: link.id + ":" + type,
    type,
    amount: link.amount,
    currency: link.currency,
  };
}
