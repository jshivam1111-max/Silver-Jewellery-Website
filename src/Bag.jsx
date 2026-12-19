import React from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { canSimulate, shippingRates } from "./pricing";
import { variant, currencies, money } from "./catalogue";
import { useStore } from "./store";
import { link, Empty } from "./ProductGrid";

export function Bag() {
  const { lines, change, currency, price, stock, open, navigate } = useStore();
  if (!lines.length)
    return (
      <Empty
        title="Your bag is empty"
        note="Discover pieces from the opening edit."
      />
    );
  const total = lines.reduce(
    (a, l) => a + variant(l.sku).priceMinor[currency] * l.qty,
    0,
  );
  const rates = shippingRates(currency);
  const valid = lines.every((l) => l.qty <= stock[l.sku]);
  return (
    <div className="bag">
      {lines.map(({ sku, qty }) => {
        const p = variant(sku);
        return (
          <article key={sku} className="bag-row">
            <a href={link(p)} onClick={() => open("")}>
              <img width="110" height="110" src={p.image} alt={p.name} />
            </a>
            <div className="flex-1">
              <div className="between">
                <a href={link(p)} onClick={() => open("")}>
                  {p.name}
                </a>
                {price(p, qty)}
              </div>
              <p>{p.variant}</p>
              <div className="between">
                <div className="stepper">
                  <button
                    aria-label={"Reduce " + p.name}
                    onClick={() => change(sku, -1)}
                  >
                    <Minus />
                  </button>
                  {qty}
                  <button
                    aria-label={"Increase " + p.name}
                    disabled={qty >= stock[sku]}
                    onClick={() => change(sku, 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <button className="under" onClick={() => change(sku, -qty)}>
                  Remove
                </button>
              </div>
            </div>
          </article>
        );
      })}
      <div className="bag-foot">
        <div className="between">
          <strong>Subtotal</strong>
          <strong>{money(total, currency)}</strong>
        </div>
        <p>
          {rates
            ? "Australia · " +
              (total >= rates.freeFrom
                ? "Free standard delivery"
                : money(rates.standard, currency) + " standard delivery")
            : currencies[currency] + " · Display only"}
        </p>
        {!valid && (
          <p role="alert">
            Stock changed or reserved. Reduce the quantity or check your pending
            order.
          </p>
        )}
        {!canSimulate(currency) && (
          <p>Select USD or AUD to review the mock checkout for Australia.</p>
        )}
        <button
          className="btn wide"
          disabled={!valid}
          onClick={() => navigate("checkout")}
        >
          Checkout <ArrowRight />
        </button>
        <button className="under" onClick={() => open("")}>
          Continue browsing
        </button>
      </div>
    </div>
  );
}
