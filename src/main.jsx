import { media } from "./media";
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
  Check,
  Plus,
} from "lucide-react";
import { products, product, currencies } from "./catalogue";
import { Store, useStore } from "./store";
import { Bag, Home, Product, Catalogue, Empty, shopLinks, link } from "./shop";
import { Checkout, Status } from "./checkout";
import { pages } from "./policies";
import "./style.css";
function Logo() {
  return (
    <a className="logo" href="#/" aria-label="Avela Loom home">
      Avela Loom
    </a>
  );
}
function Currency() {
  const { currency, setCurrency } = useStore();
  return (
    <label className="currency">
      {currency}
      <ChevronDown />
      <select
        aria-label="Display currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
      >
        {Object.entries(currencies).map(([code, name]) => (
          <option value={code} key={code}>
            {code} · {name}
          </option>
        ))}
      </select>
    </label>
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
    </nav>
  );
}
function Find({ look }) {
  const { open, price } = useStore();
  const [term, set] = useState("");
  const list = products.filter((p) =>
    look
      ? p.hero === look
      : [p.name, p.spec, p.category, p.id, "silver"]
          .join(" ")
          .toLowerCase()
          .includes(term.toLowerCase().trim()),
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
            {p.name}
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
        Your bag, currency and saved pieces use local storage. Optional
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
  const { panel, open, route, count } = useStore(),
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
          ) : kind === "fit" ? (
            <>
              <p>{pages.faq[2][1]}</p>
              <p>
                Use a soft tape for your wrist and leave room for movement. The
                pendant has a proposed 5 cm extender. Check final measurements
                before ordering.
              </p>
            </>
          ) : kind === "zoom" && p ? (
            <img
              src={
                index === "1" && p.hero
                  ? media("./images/" + p.hero + ".webp")
                  : p.image
              }
              alt={p.name + " illustration"}
            />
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
  const collection = shopLinks.find(([key]) => key === path);
  const title =
    p?.name ||
    collection?.[1] ||
    (article && pages[path][0]) ||
    new Map([
      ["", "Silver jewellery"],
      ["wishlist", "Wishlist"],
      ["status", "Order status"],
      ["checkout", "Checkout"],
    ]).get(path) ||
    "Page not found";
  useEffect(() => {
    document.title = title + " — Avela Loom";
    document.querySelector("meta[name=description]").content =
      "Avela Loom preview · " +
      (p?.description ||
        title + " · Silver jewellery concepts for everyday wear.");
  }, [title]);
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
