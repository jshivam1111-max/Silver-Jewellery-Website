import React, { useState, useEffect, useRef } from "react";
import { Check, RefreshCw } from "lucide-react";
import { useStore } from "./store";
import { money } from "./catalogue";
import { finish, getStatus } from "./client";
import { Empty } from "./ProductGrid";
import { Summary } from "./OrderSummary";

export function Status() {
  const { recent, clear, refresh, track } = useStore();
  const [order, show] = useState(null),
    [failure, setFailure] = useState(""),
    [busy, setBusy] = useState(false);
  const processing = useRef(false);
  async function load(action) {
    if (!recent || processing.current) return;
    processing.current = true;
    setBusy(true);
    setFailure("");
    try {
      const o = await (action ? finish(recent, action) : getStatus(recent));
      if (!o) throw Error("No matching preview order on this device.");
      if (o.paidAt) {
        if (!recent.processed) {
          clear();
          track("purchase", o.items, o);
        }
        for (const r of o.refunds.slice(recent.refundCount || 0))
          track("refund", o.items, o, r);
        remember({ ...recent, processed: true, refundCount: o.refunds.length });
      }
      show(o);
      refresh();
    } catch (e) {
      setFailure(e.message);
    } finally {
      processing.current = false;
      setBusy(false);
    }
  }
  const { remember } = useStore();

  useEffect(() => {
    load();
  }, []);
  if (!recent)
    return (
      <Empty
        title="Order status"
        note="No preview order on this device. Your latest simulation will appear here."
      />
    );
  const label = {
    pending: "Test payment",
    declined: "Payment declined",
    cancelled: "Checkout cancelled",
    expired: "Reservation expired",
    paid: "Test order confirmed",
    shipped: "Test order shipped",
    returned: "Return received",
    refunded: "Test order refunded",
  };
  return (
    <section className="block-pad checkout">
      <div className="eyebrow">Order status · Simulation</div>
      <h1>{label[order?.state] || "Order status"}</h1>
      {failure && <p role="alert">{failure}</p>}
      {order && (
        <div className="check-grid">
          <div>
            <strong>{order.id}</strong>
            <p>No real payment or shipment. Test data only.</p>
            {order.review ? (
              <p role="alert">Payment needs manual review. Do not retry.</p>
            ) : order.state === "pending" ? (
              <>
                <p>
                  Reserved until {new Date(order.expires).toLocaleTimeString()}.{" "}
                  {order.hosted
                    ? "Use the provider test page, then refresh here."
                    : "Choose a simulated outcome."}
                </p>
                {order.hosted ? (
                  <a className="btn" href={order.url}>
                    Open test payment
                  </a>
                ) : (
                  <div className="actions">
                    <button
                      className="btn"
                      onClick={() => load("paid")}
                      disabled={busy}
                    >
                      Simulate success <Check />
                    </button>
                    <button
                      className="under"
                      onClick={() => load("declined")}
                      disabled={busy}
                    >
                      Simulate decline
                    </button>
                    <button
                      className="under"
                      onClick={() => load("cancelled")}
                      disabled={busy}
                    >
                      Cancel checkout
                    </button>
                  </div>
                )}
              </>
            ) : order.paidAt ? (
              <>
                <p>
                  Test receipt · {money(order.total, order.currency)}{" "}
                  {order.currency}{" "}
                  {order.tracking && " · Tracking " + order.tracking}
                </p>
                {!!order.refunded && (
                  <p>Refunded {money(order.refunded, order.currency)}</p>
                )}
                <a href="#/shop" className="btn">
                  Continue shopping
                </a>
              </>
            ) : (
              <a className="btn" href="#/checkout/retry">
                Try checkout again
              </a>
            )}
          </div>
          <Summary order={order} />
        </div>
      )}
      <button className="under" onClick={() => load()} disabled={busy}>
        <RefreshCw /> Refresh status
      </button>
    </section>
  );
}
