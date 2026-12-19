import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MoveUpRight,
  Plus,
} from "lucide-react";
import { product, imageFor } from "./catalogue";
import { media } from "./media";
import { useStore } from "./store";
import { home } from "../edit/home.js";
import { Grid } from "./ProductGrid";
import { edits } from "./collections.js";

const slides = [
  {
    img: "arc",
    ...home.firstSlide,
    path: "shop",
    alt: imageFor("CMP-W01").alt,
  },
  {
    img: "reed",
    ...home.secondSlide,
    path: "men",
    alt: imageFor("CMP-M01").alt,
  },
];
function HeroImage({ slide }) {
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
    { open, locale, local } = useStore();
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
            {active === 0 && !locale.startsWith("en-") ? (
              <span lang={locale}>{local.cta}</span>
            ) : (
              slide.button
            )}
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
          <h2>{home.featuredTitle}</h2>
          <a className="under" href="#/shop">
            View all <ArrowUpRight />
          </a>
        </div>
        <Grid list={home.featured.map(product).filter(Boolean)} />
      </section>
      <section className="edits">
        {Object.entries(edits).map(([key, edit]) => (
          <a key={key} href={"#/" + key}>
            <img loading="lazy" {...edit.image} />
            <span>
              {edit.label}
              <MoveUpRight />
            </span>
          </a>
        ))}
      </section>
      <section className="story">
        <div className="eyebrow">The journal</div>
        <h2>
          Finding <em>your fit.</em>
        </h2>
        <p>{home.journalIntro}</p>
        <a className="under" href="#/journal">
          Read the guides <ArrowUpRight />
        </a>
      </section>
    </>
  );
}
