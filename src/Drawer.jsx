import React, { useState } from "react";
import { Dialog } from "radix-ui";
import { Search, ArrowUpRight, X } from "lucide-react";
import { product, products } from "./catalogue";
import { matches } from "./regions";
import { MenuLinks } from "./Navigation";
import { useStore } from "./store";
import { link } from "./ProductGrid";
import { Bag } from "./Bag";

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
            placeholder="Search earrings, chains, bracelets…"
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
export function Drawer() {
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
            <Find look={kind === "look0" ? "muse" : "form"} />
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
