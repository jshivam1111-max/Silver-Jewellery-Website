import React from "react";
import {
  Menu,
  Search,
  ShoppingBag,
  Heart,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { regions, copyFor } from "./regions";
import { useStore } from "./store";
import wordmark from "./content/wordmark.svg?inline";
import brand from "./content/brand.json";
import { shopLinks } from "./collections";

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
export function Header() {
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
export function MenuLinks() {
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
export function Footer() {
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
