import React, { useState, useEffect } from "react";
import { ArrowUpRight, Check, Plus, ZoomIn } from "lucide-react";
import { useStore } from "./store";
import { products } from "./catalogue";
import { HeartButton, Grid } from "./ProductGrid";
import { pages } from "../edit/policies.js";

export function Product({ p }) {
  const {
    price,
    change,
    currency,
    locale,
    local,
    open,
    lines,
    stock,
    track,
    error,
  } = useStore();
  const [chosen, choose] = useState(false),
    [warn, setWarn] = useState(false),
    [frame, setFrame] = useState(0);
  const left =
    (stock[p.sku] || 0) - (lines.find((l) => l.sku === p.sku)?.qty || 0);
  useEffect(() => {
    if (p.sku) track("view_item", [{ sku: p.sku, qty: 1 }]);
  }, [p]);
  const images = p.frames;
  const copy = local.pieces[p.id];
  const cls = (index) =>
    images[index].detail ? "detail" : index === 1 ? p.id : "";
  return (
    <section className="block-pad pdp">
      <div className="crumb">
        <a href="#/shop" lang={locale}>
          {local.category_label}
        </a>{" "}
        / <span lang={locale}>{copy.title}</span>
      </div>
      <div className="pdp-grid">
        <div>
          <button
            className="gallery"
            aria-label="Enlarge image"
            onClick={() => open("zoom:" + frame)}
          >
            <img
              key={frame}
              className={cls(frame)}
              src={images[frame].src}
              alt={images[frame].alt}
            />
            <ZoomIn />
          </button>
          <div className="thumbs">
            {images.map((image, i) => (
              <button
                key={i}
                aria-label={"Show image " + (i + 1)}
                aria-pressed={i === frame}
                onClick={() => setFrame(i)}
              >
                <img className={cls(i)} src={image.src} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="description">
          <div className="eyebrow">
            {p.category} · {p.id}
          </div>
          <h1 lang={locale}>{copy.title}</h1>
          <div className="cost">
            {price(p)} {currency}
          </div>
          <p>{p.description}</p>
          {copy.proposed_measurements && (
            <p className="proportion">
              Proposed fit ·{" "}
              <span lang={locale}>{copy.proposed_measurements}</span>
            </p>
          )}
          {p.sku ? (
            <>
              <div className="between">
                <strong>Choose size</strong>
                <button className="under" onClick={() => open("fit")}>
                  Fit guide
                </button>
              </div>
              <button
                className="option"
                aria-pressed={chosen}
                onClick={() => {
                  choose(!chosen);
                  setWarn(false);
                }}
              >
                {p.variant}
                {chosen && <Check />}
              </button>
              <p className="small">
                {error ||
                  (stock[p.sku] === undefined
                    ? "Checking stock…"
                    : stock[p.sku] + " in preview stock")}
              </p>
            </>
          ) : (
            <p>Design study · Unavailable for purchase</p>
          )}
          <div className="buy">
            <button
              className="btn"
              disabled={!p.sku || left <= 0 || !!error}
              onClick={() => {
                if (!chosen) {
                  setWarn(true);
                  return;
                }
                change(p.sku, 1);
                open("bag");
              }}
            >
              {!p.sku ? "Study only" : left <= 0 ? "Unavailable" : "Add to bag"}{" "}
              <Plus />
            </button>
            <HeartButton p={p} />
          </div>
          {warn && (
            <p role="alert">Please choose a size before adding to your bag.</p>
          )}
          <p className="small">
            <span lang={locale}>{local.notice}</span> AI concept imagery.
            Proposed metal and dimensions await verification.
          </p>
          <details>
            <summary>
              Design &amp; fit <Plus />
            </summary>
            <p>{p.benefit}</p>
            <ul>
              {p.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p>Proposed metal · {p.metal}</p>
            <p>{p.measure}</p>
            {p.guide && (
              <a className="under" href={"#/journal/" + p.guide}>
                Read the fit guide <ArrowUpRight />
              </a>
            )}
          </details>
          <details>
            <summary>
              {p.faq.question} <Plus />
            </summary>
            <p>{p.faq.answer}</p>
          </details>
          {["care", "shipping", "returns"].map((key) => (
            <details key={key}>
              <summary>
                {pages[key][0]} <Plus />
              </summary>
              <p>{key === "care" ? p.care : pages[key][1][1]}</p>
              <a className="under" href={"#/" + key}>
                Read more <ArrowUpRight />
              </a>
            </details>
          ))}
        </div>
      </div>
      <h2>You may also like</h2>
      <Grid list={products.filter((i) => i !== p && i.sku)} />
    </section>
  );
}
