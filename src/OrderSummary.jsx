import React from "react";
import { variant, money } from "./catalogue";

export function Summary({ order }) {
  if (!order) return null;
  const format = (amount) => money(amount, order.currency);
  return (
    <section className="summary">
      <h2>Order summary</h2>
      {order.items.map((i) => (
        <div key={i.sku} className="summary-item">
          <img src={variant(i.sku).image} alt="" />
          <span>
            {variant(i.sku).name} × {i.qty}
            <br />
            <small>{variant(i.sku).variant}</small>
          </span>
          {format(i.unit * i.qty)}
        </div>
      ))}
      <div className="between">
        Subtotal <span>{format(order.subtotal)}</span>
      </div>
      {!!order.discount && (
        <div className="between">
          Discount <span>−{format(order.discount)}</span>
        </div>
      )}
      <div className="between">
        Delivery <span>{format(order.shipping)}</span>
      </div>
      <div className="between">
        <strong>Total · {order.currency}</strong>
        <strong>{format(order.total)}</strong>
      </div>
      <p>
        Includes {format(order.tax)} example GST. Import charges and delivery
        dates are unconfirmed.
      </p>
    </section>
  );
}
