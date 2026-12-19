import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight } from "lucide-react";
import { useStore, go } from "./store";
import { money } from "./catalogue";
import { shippingRates } from "./pricing";
import { quote } from "./commerce";
import { start, getStatus } from "./client";
import { Empty } from "./ProductGrid";
import { Summary } from "./OrderSummary";

export function Checkout() {
  const { lines, currency, setLocale, open, track, remember, recent, route } =
    useStore();
  // Only the explicit retry path restores choices. Always reprice the current bag.
  const retry = route[1] === "retry" && recent?.currency === currency;
  const applied = retry && recent.coupon === "EDIT5" ? "EDIT5" : "";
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
                    Standard ·{" "}
                    {order && order.subtotal >= rates.freeFrom
                      ? "Free"
                      : money(rates.standard, currency) +
                        " or free from " +
                        money(rates.freeFrom, currency)}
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
                    placeholder="Try EDIT5"
                    aria-label="Discount code"
                    {...register("code")}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const c = code.trim().toUpperCase();
                      setCoupon(c === "EDIT5" ? c : "");
                      setCouponErr(
                        c && c !== "EDIT5" ? "Unknown preview code." : "",
                      );
                    }}
                  >
                    Apply
                  </button>
                </div>
                {couponErr && <p role="alert">{couponErr}</p>}
                {coupon && (
                  <p>
                    EDIT5 applied · 5% off{" "}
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
