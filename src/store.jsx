import React, { createContext, useContext, useState, useEffect } from "react";
import { read, write } from "./storage";
import { regions, copyFor, defaultLocale } from "./regions";
import { variant, product, money } from "./catalogue";
import { inventory, service } from "./client";
import { defaults, record } from "./analytics";
const Context = createContext(null);
export const useStore = () => useContext(Context);
export const go = (path) => {
  location.hash = "/" + path;
};
const parse = () => location.hash.replace(/^#\/?/, "").split("/");
export function Store({ children }) {
  const [route, setRoute] = useState(parse);
  const [panel, setPanel] = useState("");
  const [stock, setStock] = useState({});
  const [error, setError] = useState("");
  const [locale, setLocale] = useState(() => {
    const savedLocale = read("locale", "");
    return Object.hasOwn(regions, savedLocale)
      ? savedLocale
      : defaultLocale(read("currency", "AUD"));
  });
  const local = copyFor(locale);
  const currency = local.currency;
  const [saved, setSaved] = useState(() =>
    [].concat(read("saved", [])).filter((id) => product(id)),
  );
  const [lines, setLines] = useState(() =>
    []
      .concat(read("lines", []))
      .filter(
        (i) =>
          variant(i?.sku) &&
          Number.isInteger(i.qty) &&
          i.qty > 0 &&
          i.qty <= variant(i.sku).stock,
      ),
  );
  const [prefs, setPrefs] = useState(() => read("prefs", defaults));
  const [recent, setRecent] = useState(() =>
    read(service ? "remoteKey" : "key", null),
  );
  function refresh() {
    inventory()
      .then((n) => {
        setStock(n);
        setError("");
      })
      .catch(() => setError("Stock unavailable. Try refreshing the page."));
  }
  useEffect(() => {
    const routeChange = () => {
      setRoute(parse());
      setPanel("");
      window.scrollTo(0, 0);
      requestAnimationFrame(() =>
        document.getElementById("main")?.focus({ preventScroll: true }),
      );
    };
    window.addEventListener("hashchange", routeChange);
    return () => window.removeEventListener("hashchange", routeChange);
  }, []);
  useEffect(() => {
    refresh();
  }, [route]);
  useEffect(() => {
    write("currency", currency);
    write("locale", locale);
    write("lines", lines);
    write("saved", saved);
  }, [currency, locale, lines, saved]);
  function track(event, items = lines, order, refund) {
    const log = read("events", []);
    const next = record(
      log,
      prefs,
      event,
      items,
      order?.currency || currency,
      order,
      refund,
    );
    if (log !== next) write("events", next);
  }
  function consent(p) {
    write("events", []);
    write("prefs", p);
    setPrefs(p);
    setPanel("");
  }
  function toggle(p) {
    const has = saved.includes(p.id);
    setSaved(has ? saved.filter((id) => id !== p.id) : [...saved, p.id]);
    if (!has && p.sku) track("add_to_wishlist", [{ sku: p.sku, qty: 1 }]);
  }
  function change(sku, delta) {
    const qty = (lines.find((l) => l.sku === sku)?.qty || 0) + delta;
    if (!variant(sku) || qty < 0 || (delta > 0 && qty > (stock[sku] ?? 0)))
      return;
    const rest = lines.filter((l) => l.sku !== sku);
    setLines(
      !qty
        ? rest
        : lines.length === rest.length
          ? [...lines, { sku, qty }]
          : lines.map((l) => (l.sku === sku ? { sku, qty } : l)),
    );
    track(delta > 0 ? "add_to_cart" : "remove_from_cart", [
      { sku, qty: Math.abs(delta) },
    ]);
  }
  const remember = (key) => {
    write(service ? "remoteKey" : "key", key);
    setRecent(key);
  };
  const price = (p, n = 1) => money(n * p.prices[currency] * 100, currency);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  function open(name) {
    if (name === "bag") track("view_cart");
    setPanel(name);
  }
  const navigate = (path) => {
    setPanel("");
    go(path);
  };
  return (
    <Context.Provider
      value={{
        route,
        panel,
        open,
        navigate,
        stock,
        refresh,
        error,
        currency,
        locale,
        setLocale,
        local,
        price,
        lines,
        change,
        count,
        clear: () => setLines([]),
        saved,
        toggle,
        prefs,
        consent,
        track,
        recent,
        remember,
      }}
    >
      {children}
    </Context.Provider>
  );
}
