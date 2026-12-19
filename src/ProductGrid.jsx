import React from "react";
import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import { media } from "./media";
import { useStore } from "./store";

export const link = (p) => "#/product/" + p.id;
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
export function HeartButton({ p }) {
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
  const { price, stock, locale, local } = useStore();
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
                alt={p.frames[0].alt}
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
              <h3 lang={locale}>
                {locale.startsWith("en-") ? p.name : local.pieces[p.id].title}
              </h3>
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
