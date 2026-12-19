import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, Check, RefreshCw } from "lucide-react";
import { useStore, go } from "./store";
import { variant, money } from "./catalogue";
import { shippingRates } from "./pricing";
import { quote } from "./commerce";
import { start, finish, getStatus, service } from "./client";
import { Empty } from "./shop";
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
export function Checkout() {
  const { lines, currency, setLocale, open, track, remember, recent, route } =
    useStore();
  // Only the explicit retry path restores choices. Always reprice the current bag.
  const retry = route[1] === "retry" && recent?.currency === currency;
  const applied = retry && recent.coupon === "EDIT10" ? "EDIT10" : "";
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      market: "AU",
      delivery: retry && recent.delivery === "express" ? "express" : "standard",
      code: applied,
      postcode: "2000",
    },
  });
  const [err, setErr] = useState("");
  const [pending, setPending] = useState(false);
  const [coupon, setCoupon] = useState(applied),
    [couponErr, setCouponErr] = useState("");
  const [market, delivery, code] = watch(["market", "delivery", "code"]);
  useEffect(() => {
    if (lines.length) track("begin_checkout");
    if (recent)
      getStatus(recent)
        .then((o) => setPending(o?.state === "pending"))
        .catch(() => {});
  }, []);
  const rates = shippingRates(currency);
  const payload = { market, lines, delivery, currency, coupon };
  let order, problem;
  try {
    order = quote(payload);
  } catch (e) {
    problem = e.message;
  }
  if (!lines.length)
    return <Empty title="No items to check out" note="Choose a piece first." />;
  const submit = async () => {
    try {
      const { order: created, token, url } = await start(payload);
      remember({ id: created.id, token, delivery, currency, coupon });
      if (url) {
        location.assign(url);
        return;
      }
      go("status");
    } catch (e) {
      setErr(e.message);
    }
  };
  return (
    <section className="block-pad checkout">
      <div className="eyebrow">Preview · No real orders</div>
      <h1>Checkout</h1>
      {!rates ? (
        <div className="narrow">
          <p>
            The Australian checkout simulation uses USD or AUD. Choose a
            currency to review your total before continuing.
          </p>
          <div className="actions">
            <button className="btn" onClick={() => setLocale("en-US")}>
              Review in USD <ArrowRight />
            </button>
            <button className="btn outline" onClick={() => setLocale("en-AU")}>
              Review in AUD <ArrowRight />
            </button>
          </div>
        </div>
      ) : (
        <div className="check-grid">
          <form onSubmit={handleSubmit(submit)} noValidate>
            <h2>Delivery</h2>
            {pending && (
              <p>
                You have a reservation.{" "}
                <a className="under" href="#/status">
                  Return to payment
                </a>
              </p>
            )}
            <p>
              Use the sample recipient below. Please don’t enter personal
              information.
            </p>
            <label>
              Recipient
              <input readOnly value="Sample Customer · Sydney" />
            </label>
            <label>
              Destination
              <select {...register("market")}>
                <option value="AU">Australia</option>
                <option value="GB">United Kingdom · unavailable</option>
                <option value="US">United States · unavailable</option>
                <option value="CA">Canada · unavailable</option>
                <option value="EU">European Union · unavailable</option>
              </select>
            </label>
            {market === "AU" && (
              <>
                <label>
                  Sample postcode
                  <input
                    autoComplete="off"
                    inputMode="numeric"
                    {...register("postcode", {
                      pattern: /^[0-9]{4}$/,
                      required: true,
                    })}
                  />
                </label>
                {errors.postcode && (
                  <p role="alert">
                    Use a four-digit sample postcode, e.g. 2000.
                  </p>
                )}
                <fieldset>
                  <legend>Delivery method</legend>
                  <label>
                    <input
                      type="radio"
                      value="standard"
                      {...register("delivery")}
                    />{" "}
                    Standard · {money(rates.standard, currency)} or free from{" "}
                    {money(rates.freeFrom, currency)}
                  </label>
                  <label>
                    <input
                      type="radio"
                      value="express"
                      {...register("delivery")}
                    />{" "}
                    Express · {money(rates.express, currency)}
                  </label>
                </fieldset>
                <div className="coupon">
                  <input
                    placeholder="Try EDIT10"
                    aria-label="Discount code"
                    {...register("code")}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const c = code.trim().toUpperCase();
                      setCoupon(c === "EDIT10" ? c : "");
                      setCouponErr(
                        c && c !== "EDIT10" ? "Unknown preview code." : "",
                      );
                    }}
                  >
                    Apply
                  </button>
                </div>
                {couponErr && <p role="alert">{couponErr}</p>}
                {coupon && (
                  <p>
                    EDIT10 applied · 10% off{" "}
                    <button
                      type="button"
                      className="under"
                      onClick={() => setCoupon("")}
                    >
                      Remove code
                    </button>
                  </p>
                )}
              </>
            )}
            {(problem || err) && <p role="alert">{problem || err}</p>}
            <p>
              Test only. Review <a href="#/shipping">delivery costs</a> and{" "}
              <a href="#/returns">returns</a>. No card details are collected
              here.
            </p>
            <button
              className="btn wide"
              disabled={!!problem || isSubmitting || pending}
            >
              Continue to test payment <ArrowRight />
            </button>
            <button type="button" className="under" onClick={() => open("bag")}>
              Edit bag
            </button>
          </form>
          <Summary order={order} />
        </div>
      )}
    </section>
  );
}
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
