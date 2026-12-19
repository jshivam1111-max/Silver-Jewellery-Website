import { variant } from "./catalogue.js";
export const defaults = { analytics: false, marketing: false };
export const mapping = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  remove_from_cart: null,
  add_to_wishlist: "AddToWishlist",
  view_cart: null,
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  refund: null,
};
export function record(events, prefs, name, items, currency, order, refund) {
  if (
    !Object.hasOwn(mapping, name) ||
    (!prefs.analytics && !(prefs.marketing && mapping[name]))
  )
    return events;
  if (order && !order.paidAt) return events;
  const id = order
    ? [name, order.id, refund?.id].filter(Boolean).join("-")
    : crypto.randomUUID();
  if (events.some((e) => e.event_id === id)) return events;
  const rows = items.map(({ sku, qty }) => {
    const p = variant(sku);
    return {
      item_id: p.id,
      item_variant: sku,
      quantity: qty,
      price: p.prices[currency] * (order?.coupon ? 0.9 : 1),
    };
  });
  const value = refund
    ? refund.amount / 100
    : order
      ? (order.subtotal - order.discount) / 100
      : rows.reduce((s, r) => s + r.quantity * r.price, 0);
  return [
    ...events,
    {
      event_id: id,
      ga4: prefs.analytics ? name : null,
      meta: prefs.marketing ? mapping[name] : null,
      currency,
      value,
      items: refund ? [] : rows,
      transaction_id: order?.id,
      shipping: order?.shipping / 100 || 0,
      tax: order?.tax / 100 || 0,
    },
  ];
}
