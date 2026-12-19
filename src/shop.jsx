import { media } from "./media";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Check,
  Plus,
  Minus,
  X,
  Search,
  MoveUpRight,
  SlidersHorizontal,
  ZoomIn,
} from "lucide-react";
import { products, product, variant, currencies, money } from "./catalogue";
import { useStore } from "./store";
import { pages } from "./policies";
export const link = (p) => "#/product/" + p.id;
export const shopLinks = [
  ["shop", "Shop all"],
  ["women", "Women"],
  ["men", "Men"],
  ["shared", "Shared"],
  ["gifts", "Gifts"],
];
export function Empty({ title, note }) {
  const { open } = useStore();
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{note}</p>
      <a className="btn" href="#/shop" onClick={() => open("")}>
        Explore the collection <ArrowRight />
      </a>
    </div>
  );
}
function HeartButton({ p }) {
  const { saved, toggle } = useStore(),
    active = saved.includes(p.id);
  return (
    <motion.button
      className="heart icon"
      whileTap={{ scale: 0.8 }}
      onClick={() => toggle(p)}
      aria-pressed={active}
      aria-label={(active ? "Unsave " : "Save ") + p.name}
    >
      <Heart fill={active ? "currentColor" : "none"} />
    </motion.button>
  );
}
export function Grid({ list }) {
  const { price, stock } = useStore();
  return (
    <div className="tiles">
      {list.map((p) => (
        <article key={p.id} className="tile">
          <a href={link(p)}>
            <div className="picture">
              <img
                loading="lazy"
                width="512"
                height="512"
                src={p.image}
                alt={p.name + " in silver"}
              />
              {p.hero && (
                <img
                  className={"worn " + p.id}
                  loading="lazy"
                  src={media("./images/" + p.hero + "-small.webp")}
                  alt=""
                />
              )}
              {!p.sku ? (
                <small>Design study</small>
              ) : stock[p.sku] === 0 ? (
                <small>Sold out</small>
              ) : null}
            </div>
            <div className="tile-details">
              <h3>{p.name}</h3>
              <span>{price(p)}</span>
            </div>
            <div className="muted">Sterling silver concept</div>
          </a>
          <HeartButton p={p} />
        </article>
      ))}
    </div>
  );
}
const slides = [
  {
    img: "arc",
    label: "The everyday edit",
    title: "Silver, close",
    italic: "to the skin.",
    cta: "Shop the collection",
    path: "shop",
    alt: "Silver hoops and an oval pendant in warm afternoon light",
  },
  {
    img: "reed",
    label: "The men’s edit",
    title: "A study",
    italic: "in form.",
    cta: "Shop men",
    path: "men",
    alt: "A polished silver box chain and curb bracelet",
  },
];
export function HeroImage({ slide }) {
  return (
    <img
      className="campaign"
      alt={slide.alt}
      src={media("./images/" + slide.img + ".webp")}
      srcSet={
        globalThis.offlineImages
          ? undefined
          : "./images/" +
            slide.img +
            "-small.webp 975w, ./images/" +
            slide.img +
            ".webp 1536w"
      }
      sizes="(max-width: 700px) 975px, 100vw"
      fetchPriority="high"
    />
  );
}
export function Home() {
  const [active, set] = useState(0);
  const slide = slides[active],
    { open } = useStore();
  return (
    <>
      <section
        className="hero"
        aria-label="Featured collections"
        aria-roledescription="carousel"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.img}
            className={"scene " + slide.img}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
          >
            <HeroImage slide={slide} />
          </motion.div>
        </AnimatePresence>
        <motion.div
          className="hero-text"
          key={active}
          initial={{ y: 12, opacity: 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          aria-live="polite"
        >
          <div className="eyebrow">{slide.label}</div>
          <h1>
            {slide.title}
            <br />
            <em>{slide.italic}</em>
          </h1>
          <a className="btn light" href={"#/" + slide.path}>
            {slide.cta}
            <ArrowUpRight />
          </a>
        </motion.div>
        <div className="slide-controls">
          <button aria-label="Previous slide" onClick={() => set(1 - active)}>
            <ArrowLeft />
          </button>
          <span>0{active + 1}</span>
          <i className={active ? "second" : ""} />
          <span>02</span>
          <button aria-label="Next slide" onClick={() => set(1 - active)}>
            <ArrowRight />
          </button>
        </div>
        <button className="look" onClick={() => open("look" + active)}>
          <span>
            <Plus />
          </span>
          Shop the look
        </button>
      </section>
      <section className="block-pad">
        <div className="section-heading">
          <h2>Signature pieces</h2>
          <a className="under" href="#/shop">
            View all <ArrowUpRight />
          </a>
        </div>
        <Grid list={products.slice(0, 4)} />
      </section>
      <section className="edits">
        {slides.map((s, i) => (
          <a key={s.img} href={i ? "#/men" : "#/women"}>
            <HeroImage slide={s} />
            <span>
              {i ? "For him" : "For her"} <MoveUpRight />
            </span>
          </a>
        ))}
      </section>
      <section className="story">
        <div className="eyebrow">Avela Loom</div>
        <h2>
          Soft curves, clean links.
          <br />
          <em>Silver for every day.</em>
        </h2>
        <a className="under" href="#/about">
          Our story <ArrowUpRight />
        </a>
      </section>
    </>
  );
}
export function Catalogue({ kind }) {
  const { price, saved, currency } = useStore();
  const [term, search] = useState(""),
    [filter, setFilter] = useState("All"),
    [sort, sortBy] = useState("Featured"),
    [only, inStock] = useState(false);
  const { stock } = useStore();
  let data = products.filter(
    (p) =>
      ({
        shop: true,
        men: p.edit === "Men",
        women: p.edit === "Women",
        shared: p.shared,
        gifts: !!p.sku,
        wishlist: saved.includes(p.id),
      })[kind],
  );
  const cats = ["All", ...new Set(data.map((p) => p.category))];
  const list = data.filter(
    (p) =>
      (filter === "All" || filter === p.category) &&
      (!only || stock[p.sku] > 0) &&
      [p.name, p.category, p.id, p.spec, "silver"]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  if (sort !== "Featured")
    list.sort(
      (a, b) =>
        (a.prices[currency] - b.prices[currency]) *
        (sort === "Low to high" ? 1 : -1),
    );
  return (
    <section className="block-pad listing">
      <div className="eyebrow">Avela Loom · {currency}</div>
      <h1>
        {
          {
            shop: "All jewellery",
            women: "Women’s collection",
            men: "Men’s collection",
            shared: "Shared pieces",
            gifts: "The gift edit",
            wishlist: "Your wishlist",
          }[kind]
        }
      </h1>
      {kind === "gifts" && (
        <p>
          Choose by fit. A pair of hoops needs no wrist measurement. An
          adjustable pendant gives a little room to play.
        </p>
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
export function Product({ p }) {
  const { price, change, currency, open, lines, stock, track, error } =
    useStore();
  const [chosen, choose] = useState(false),
    [warn, setWarn] = useState(false),
    [frame, setFrame] = useState(0);
  const left =
    (stock[p.sku] || 0) - (lines.find((l) => l.sku === p.sku)?.qty || 0);
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      sku: p.sku || p.id,
      description: "Design preview. " + p.description,
      image: new URL(p.image, location.href).href,
      brand: { "@type": "Brand", name: "Avela Loom" },
    });
    document.head.appendChild(script);
    if (p.sku) track("view_item", [{ sku: p.sku, qty: 1 }]);
    return () => script.remove();
  }, [p]);
  const images = [
    p.image,
    ...(p.hero ? [media("./images/" + p.hero + ".webp")] : []),
    p.image,
  ];
  const cls = (index) =>
    index === images.length - 1 ? "detail" : index === 1 ? p.id : "";
  return (
    <section className="block-pad pdp">
      <div className="crumb">
        <a href="#/shop">Collection</a> / {p.name}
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
              src={images[frame]}
              alt={p.name + " concept"}
            />
            <ZoomIn />
          </button>
          <div className="thumbs">
            {images.map((url, i) => (
              <button
                key={i}
                aria-label={"Show image " + (i + 1)}
                aria-pressed={i === frame}
                onClick={() => setFrame(i)}
              >
                <img className={cls(i)} src={url} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="description">
          <div className="eyebrow">
            {p.category} · {p.id}
          </div>
          <h1>{p.name}</h1>
          <div className="cost">
            {price(p)} {currency}
          </div>
          <p>{p.description}</p>
          <p>{p.spec} · 925 silver concept</p>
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
            Preview only. AI concept images, proposed measurements and test
            prices. No orders are taken.
          </p>
          {["care", "shipping", "returns"].map((key) => (
            <details key={key}>
              <summary>
                {pages[key][0]} <Plus />
              </summary>
              <p>{pages[key][1][1]}</p>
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
    (a, l) => a + variant(l.sku).prices[currency] * l.qty,
    0,
  );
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
          <strong>
            {money(total * 100, currency)} {currency}
          </strong>
        </div>
        <p>{currencies[currency]} · Delivery calculated at checkout.</p>
        {!valid && (
          <p role="alert">
            Stock changed or reserved. Reduce the quantity or check your pending
            order.
          </p>
        )}
        {currency !== "AUD" && (
          <p>
            Checkout is available in AUD only. Review the Australian prices
            before continuing.
          </p>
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
