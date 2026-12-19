import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";

import { colors } from "../edit/home.js";
import { pages } from "../edit/policies.js";
import brand from "./content/brand.json";
import metadata from "./content/metadata.json";
import guides from "./content/guides.json";
import { product } from "./catalogue";
import { shopLinks } from "./collections";
import { Store, useStore } from "./store";
import { Header, Footer } from "./Navigation";
import { Drawer } from "./Drawer";
import { Home } from "./Home";
import { Product } from "./Product";
import { Empty } from "./ProductGrid";
import { Collection } from "./Collection";
import { Checkout } from "./checkout";
import { Status } from "./OrderStatus";
import { Journal } from "./journal";
import { Article } from "./Article";
import "./style.css";

for (const [key, value] of Object.entries(colors)) {
  document.documentElement.style.setProperty("--" + key, value);
}

// One document with hash links keeps all store pages under /silver/index.html.
// Each route selects a page, a title and optionally its description from SJ14.
function selectPage(path, id) {
  if (!path) return { view: <Home />, key: "home" };
  if (path === "product") {
    const piece = product(id);
    if (piece)
      return { view: <Product p={piece} />, key: id, title: piece.title };
  }
  const collection = shopLinks.find(([key]) => key === path);
  if (collection || path === "wishlist") {
    return {
      view: <Collection kind={path} />,
      key: path,
      title: collection?.[1] || "Wishlist",
    };
  }
  if (path === "journal" && (!id || Object.hasOwn(guides, id))) {
    return {
      view: <Journal id={id} />,
      key: id,
      title: id ? guides[id].title : "Finding your fit",
    };
  }
  if (Object.hasOwn(pages, path))
    return { view: <Article id={path} />, key: path, title: pages[path][0] };
  if (path === "checkout") return { view: <Checkout />, title: "Checkout" };
  if (path === "status") return { view: <Status />, title: "Order status" };
  return {
    view: (
      <Empty
        title="Page not found"
        note="That piece or page isn’t in this collection."
      />
    ),
    title: "Page not found",
  };
}

function App() {
  const { route } = useStore();
  const [path, id] = route;
  const reduce = useReducedMotion();
  const { view, key, title } = selectPage(path, id);
  const meta = metadata[key];

  useEffect(() => {
    document.title =
      path === "product" && key
        ? title + " | " + brand.brand
        : meta?.page_title || title + " — " + brand.brand;
    document.querySelector("meta[name=description]").content =
      meta?.meta_description ||
      brand.brand +
        " preview · " +
        title +
        " · Silver jewellery concepts for everyday wear.";
  }, [path, key, title, meta]);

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
          {view}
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
