import React, { useState } from "react";
import { Search, SlidersHorizontal, ArrowUpRight, X } from "lucide-react";
import { products } from "./catalogue";
import { useStore } from "./store";
import { matches } from "./regions";
import { Empty, Grid } from "./ProductGrid";
import { edits } from "./collections.js";
import brand from "./content/brand.json";
import editorial from "./content/editorial.json";

export function Collection({ kind }) {
  const { saved, currency, locale, stock } = useStore();
  const [term, search] = useState(""),
    [filter, setFilter] = useState("All"),
    [sort, sortBy] = useState("Featured"),
    [only, inStock] = useState(false);

  const data = products.filter(
    (p) =>
      ({
        shop: true,
        men: p.audience.includes("men"),
        women: p.audience.includes("women"),
        shared: p.audience.includes("shared"),
        gifts: !!p.sku,
        wishlist: saved.includes(p.id),
      })[kind],
  );
  const cats = ["All", ...new Set(data.map((p) => p.category))];
  const list = data.filter(
    (p) =>
      (filter === "All" || filter === p.category) &&
      (!only || stock[p.sku] > 0) &&
      matches(p, term, locale),
  );
  if (sort !== "Featured")
    list.sort(
      (a, b) =>
        (a.priceMinor[currency] - b.priceMinor[currency]) *
        (sort === "Low to high" ? 1 : -1),
    );
  return (
    <section className="block-pad listing">
      {edits[kind] ? (
        <div className={"feature " + kind}>
          <img {...edits[kind].image} />
          <div>
            <div className="eyebrow">
              {brand.brand} · {currency}
            </div>
            <h1>{edits[kind].label}</h1>
            <p>{edits[kind].note}</p>
            <a className="under" href="#/journal">
              Compare fit <ArrowUpRight />
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="eyebrow">
            {brand.brand} · {currency}
          </div>
          <h1>
            {
              {
                shop: "All jewellery",
                women: "Women’s collection",
                men: "Men’s collection",
                wishlist: "Your wishlist",
              }[kind]
            }
          </h1>
          {editorial[kind] && <p>{editorial[kind].text}</p>}
        </>
      )}
      {kind === "wishlist" && !data.length ? (
        <Empty
          title="Your wishlist is empty"
          note="Tap the heart on any piece to save it here."
        />
      ) : (
        <>
          <div className="tools">
            <label className="search">
              <Search />
              <input
                type="search"
                aria-label="Search this collection"
                placeholder="Search jewellery"
                value={term}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <label>
              <SlidersHorizontal />
              <select
                aria-label="Category"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All categories" : c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={only}
                onChange={(e) => inStock(e.target.checked)}
              />
              Available
            </label>
            <label>
              Sort{" "}
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => sortBy(e.target.value)}
              >
                {["Featured", "Low to high", "High to low"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <p role="status">
            {list.length} {list.length === 1 ? "piece" : "pieces"} · Preview
            prices in {currency}
          </p>
          {list.length ? (
            <Grid list={list} />
          ) : (
            <div className="empty">
              <h2>No matches</h2>
              <button
                className="under"
                onClick={() => {
                  search("");
                  setFilter("All");
                  inStock(false);
                }}
              >
                Clear filters <X />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
