import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "./store";
import { pages } from "../edit/policies.js";

export function Article({ id }) {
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
