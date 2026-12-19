import wordmark from "./content/wordmark.svg?inline";
import brand from "./content/brand.json";
import metadata from "./content/metadata.json";
import guides from "./content/guides.json";
import { Journal } from "./journal";
import { regions, matches, copyFor } from "./regions";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Dialog } from "radix-ui";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Menu,
  Search,
  ShoppingBag,
  Heart,
  X,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { products, product } from "./catalogue";
import { Store, useStore } from "./store";
import { Bag, Home, Product, Catalogue, Empty, shopLinks, link } from "./shop";
import { Checkout, Status } from "./checkout";
import { pages } from "./policies";
import "./style.css";
function Logo() {
  return (
    <a className="logo" href="#/" aria-label="Avela Loom home">
      <img src={wordmark} width="7228" height="760" alt={brand.brand} />
    </a>
  );
}
function Currency() {
  const { currency, locale, setLocale } = useStore();
  return (
    <label className="currency">
      {currency}
      <ChevronDown />
      <select
        aria-label="Region and currency for product names, measurements and prices"
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
      >
        {Object.entries(regions).map(([code, name]) => (
          <option value={code} key={code}>
            {copyFor(code).currency} · {name}
          </option>
        ))}
      </select>
    </label>
  );
}
function ParentLink() {
  if (
    !/^https?:$/.test(location.protocol) ||
    !["/silver/", "/silver/index.html"].includes(location.pathname)
  )
    return null;
  return (
    <a href="/" className="parent-link">
      <ArrowLeft /> Back to main site
    </a>
  );
}
function Header() {
  const { open, saved, count } = useStore();
  return (
    <header>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        Skip to content
      </a>
      <div className="strip">
        Collection preview <span>·</span> No orders or payments
      </div>
      <div className="mast">
        <nav className="desktop">
          <button onClick={() => open("shop")}>
            Shop <ChevronDown />
          </button>
          <a href="#/women">Women</a>
          <a href="#/men">Men</a>
          <a href="#/gifts">Gifts</a>
          <a href="#/about">Our story</a>
        </nav>
        <div className="mobile">
          <button
            aria-label="Open navigation"
            className="icon"
            onClick={() => open("menu")}
          >
            <Menu />
          </button>
          <button
            aria-label="Search"
            className="icon"
            onClick={() => open("search")}
          >
            <Search />
          </button>
        </div>
        <Logo />
        <div className="tools-nav">
          <div className="desktop">
            <Currency />
            <button
              aria-label="Search"
              className="icon"
              onClick={() => open("search")}
            >
              <Search />
            </button>
          </div>
          <a
            href="#/wishlist"
            className="icon"
            aria-label={"Wishlist, " + saved.length + " saved"}
          >
            <Heart />
            {saved.length > 0 && <b>{saved.length}</b>}
          </a>
          <button
            className="icon"
            aria-label={"Shopping bag, " + count + " items"}
            onClick={() => open("bag")}
          >
            <ShoppingBag />
            {count > 0 && <b>{count}</b>}
          </button>
        </div>
      </div>
    </header>
  );
}
function MenuLinks() {
  const { open } = useStore();
  return (
    <nav className="menu-list">
      {[
        ...shopLinks,
        ["journal", "Fit guides"],
        ["about", "Our story"],
        ["status", "Order status"],
        ["contact", "Contact"],
      ].map(([path, label]) => (
        <a key={path} href={"#/" + path} onClick={() => open("")}>
          {label}
          <ArrowRight />
        </a>
      ))}
      <Currency />
      <p className="small">
        Region changes product names, measurements and prices. Guides and test
        checkout are in English.
      </p>
      <ParentLink />
    </nav>
  );
}
function Find({ look }) {
  const { open, price, locale, local } = useStore();
  const [term, set] = useState("");
  const list = products.filter((p) =>
    look ? p.hero === look : matches(p, term, locale),
  );
  return (
    <>
      {!look && (
        <label className="search">
          <Search />
          <input
            autoFocus
            type="search"
            aria-label="Search pieces"
            value={term}
            onChange={(e) => set(e.target.value)}
            placeholder="Search earrings, chains, rings…"
          />
        </label>
      )}
      {list.map((p) => (
        <a
          key={p.id}
          className="result"
          href={link(p)}
          onClick={() => open("")}
        >
          <img src={p.image} alt="" />
          <div>
            <span lang={locale}>{local.pieces[p.id].title}</span>
            <p>
              {price(p)} {!p.sku && " · Study"}
            </p>
          </div>
          <ArrowUpRight />
        </a>
      ))}
      {!list.length && <p role="status">No matches. Try “chain” or “oval”.</p>}
    </>
  );
}
function Preferences() {
  const { prefs, consent } = useStore(),
    [form, update] = useState(prefs);
  return (
    <div className="prefs">
      <p>
        Your bag, region, currency and saved pieces use local storage. Optional
        measurement is off by default. This preview only logs permitted events
        on this device. No pixels send data.
      </p>
      {["analytics", "marketing"].map((key) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={form[key]}
            onChange={(e) => update({ ...form, [key]: e.target.checked })}
          />
          {key === "analytics" ? "Shopping analytics" : "Marketing measurement"}
        </label>
      ))}
      <button className="btn wide" onClick={() => consent(form)}>
        Save preferences
      </button>
      <button
        className="btn outline wide"
        onClick={() => consent({ analytics: false, marketing: false })}
      >
        Reject optional
      </button>
      <button
        className="btn outline wide"
        onClick={() => consent({ analytics: true, marketing: true })}
      >
        Allow both
      </button>
    </div>
  );
}
function Drawer() {
  const { panel, open, route, count, local, locale } = useStore(),
    [kind, index] = panel.split(":"),
    p = product(route[1]);
  const title = {
    menu: "Menu",
    shop: "Shop by edit",
    bag: "Your bag (" + count + ")",
    search: "Search",
    look0: "Shop the look",
    look1: "Shop the look",
    fit: "Fit guide",
    prefs: "Privacy choices",
    zoom: p?.name,
  };
  return (
    <Dialog.Root
      open={!!panel}
      onOpenChange={(v) => {
        if (!v) open("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content
          aria-describedby={undefined}
          className={"drawer " + (kind === "zoom" ? "zoom" : "")}
        >
          <div className="drawer-top">
            <Dialog.Title>{title[kind]}</Dialog.Title>
            <Dialog.Close className="icon" aria-label="Close">
              <X />
            </Dialog.Close>
          </div>
          {kind === "search" ? (
            <Find />
          ) : kind.startsWith("look") ? (
            <Find look={kind === "look0" ? "arc" : "reed"} />
          ) : kind === "prefs" ? (
            <Preferences />
          ) : kind === "bag" ? (
            <Bag />
          ) : kind === "fit" && p ? (
            <div className="fit-panel">
              <h3 lang={locale}>{local.pieces[p.id].title}</h3>
              <p>
                Proposed measurements ·{" "}
                <span lang={locale}>
                  {local.pieces[p.id].proposed_measurements}
                </span>
              </p>
              <p>{p.measure}</p>
              <p>{p.faq.answer}</p>
              {p.guide && (
                <a className="under" href={"#/journal/" + p.guide}>
                  Read the guide <ArrowUpRight />
                </a>
              )}
            </div>
          ) : kind === "zoom" && p ? (
            <img src={p.frames[index].src} alt={p.frames[index].alt} />
          ) : (
            <MenuLinks />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Footer() {
  const { open } = useStore();
  const groups = [
    ["Collection", shopLinks],
    [
      "Customer care",
      [
        ["status", "Order status"],
        ["shipping", "Shipping & costs"],
        ["returns", "Returns & cancellations"],
        ["journal", "Fit guides"],
        ["care", "Care & warranty"],
        ["faq", "FAQs"],
      ],
    ],
    [
      "Information",
      [
        ["about", "Our story"],
        ["contact", "Contact"],
        ["terms", "Terms"],
        ["privacy", "Privacy & cookies"],
        ["accessibility", "Accessibility"],
      ],
    ],
  ];
  return (
    <footer>
      <div className="footer-main">
        <div>
          <Logo />
          <p>
            Jewellery in silver
            <br />
            An independent design preview
          </p>
          <ParentLink />
        </div>
        {groups.map(([name, links]) => (
          <section key={name}>
            <h2>{name}</h2>
            {links.map(([path, text]) => (
              <a key={path} href={"#/" + path}>
                {text}
              </a>
            ))}
          </section>
        ))}
      </div>
      <div className="foot-end">
        <span>© Avela Loom · Concept imagery and test pricing</span>
        <button className="under" onClick={() => open("prefs")}>
          Privacy choices
        </button>
        <Currency />
      </div>
    </footer>
  );
}
function Article({ id }) {
  const [title, ...sections] = pages[id],
    { open } = useStore();
  return (
    <article className="prose">
      <div className="eyebrow">
        {id === "about" ? "The collection" : "Australia · Preview draft"}
      </div>
      <h1>{title}</h1>
      {sections.map(([t, p]) => (
        <section key={t}>
          <h2>{t}</h2>
          <p>{p}</p>
        </section>
      ))}
      {id === "privacy" && (
        <button className="btn" onClick={() => open("prefs")}>
          Privacy choices
        </button>
      )}
      <div className="actions">
        {id !== "faq" && (
          <a className="under" href="#/faq">
            FAQs <ArrowUpRight />
          </a>
        )}
        <a className="under" href="#/status">
          Order status <ArrowUpRight />
        </a>
        <a href="#/shop" className="under">
          Collection <ArrowUpRight />
        </a>
      </div>
    </article>
  );
}
function App() {
  const { route } = useStore(),
    [path, id] = route;
  const reduce = useReducedMotion();
  const p = path === "product" && product(id);
  const article = Object.hasOwn(pages, path);
  const journal = path === "journal" && (!id || Object.hasOwn(guides, id));
  const collection = shopLinks.find(([key]) => key === path);
  const title =
    p?.title ||
    (journal && (id ? guides[id].title : "Finding your fit")) ||
    collection?.[1] ||
    (article && pages[path][0]) ||
    new Map([
      ["", "Silver jewellery"],
      ["wishlist", "Wishlist"],
      ["status", "Order status"],
      ["checkout", "Checkout"],
    ]).get(path) ||
    "Page not found";
  const key =
    p?.id ||
    (journal && id) ||
    (article || collection ? path : !path ? "home" : "");
  const meta = metadata[key];
  useEffect(() => {
    document.title = meta?.page_title || title + " — " + brand.brand;
    document.querySelector("meta[name=description]").content =
      meta?.meta_description ||
      brand.brand +
        " preview · " +
        title +
        " · Silver jewellery concepts for everyday wear.";
  }, [title, meta]);
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <motion.div
          key={route.join("/")}
          initial={reduce ? false : { opacity: 0.95 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {!path ? (
            <Home />
          ) : p ? (
            <Product p={p} />
          ) : collection || path === "wishlist" ? (
            <Catalogue kind={path} />
          ) : journal ? (
            <Journal id={id} />
          ) : article ? (
            <Article id={path} />
          ) : path === "checkout" ? (
            <Checkout />
          ) : path === "status" ? (
            <Status />
          ) : (
            <Empty
              title="Page not found"
              note="That piece or page isn’t in this collection."
            />
          )}
        </motion.div>
      </main>
      <Footer />
      <Drawer />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <Store>
      <App />
    </Store>
  </MotionConfig>,
);
