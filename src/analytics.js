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
      // Use the original quote for orders saved before a pricing revision.
      price:
        ((order?.items.find((item) => item.sku === sku)?.unit ??
          p.priceMinor[currency]) *
          (order?.coupon ? 9 : 10)) /
        1000,
    };
  });
  const value = refund
    ? refund.amount / 100
    : order
      ? (order.subtotal - order.discount) / 100
      : rows.reduce((s, r) => s + r.quantity * Math.round(r.price * 100), 0) /
        100;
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
