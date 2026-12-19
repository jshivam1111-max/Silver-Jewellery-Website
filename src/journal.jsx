import React from "react";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { product } from "./catalogue";
import guides from "./content/guides.json";
import editorial from "./content/editorial.json";

const features = {
  hoops: ["Earrings", "SJ-E01"],
  length: ["Necklaces", "SJ-N01"],
  wrist: ["Bracelets", "SJ-B01"],
};

export function Journal({ id }) {
  if (id) {
    const guide = guides[id];
    const piece = product(features[id][1]);
    return (
      <article className="block-pad reading">
        <div>
          <a className="under" href="#/journal">
            <ArrowLeft /> All fit guides
          </a>
          <h1>{guide.title}</h1>
          {guide.body.map((paragraph, i) => (
            <p key={i}>
              {paragraph.map((part, j) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <a key={j} href={"#/product/" + part.id}>
                    {part.text}
                  </a>
                ),
              )}
            </p>
          ))}
          <a className="under" href={"#/product/" + piece.id}>
            Explore {piece.name} <ArrowUpRight />
          </a>
        </div>
        <figure>
          <img
            className={piece.id}
            src={piece.frames[1].src}
            alt={piece.frames[1].alt}
          />
          <figcaption className="small">
            Styling concept · Fit and measurements are provisional
          </figcaption>
        </figure>
      </article>
    );
  }
  return (
    <section className="block-pad journal">
      <div className="eyebrow">The journal</div>
      <h1>Finding your fit</h1>
      <p>{editorial.intro}</p>
      <div className="guides">
        {Object.entries(features).map(([key, [label, piece]]) => (
          <a key={key} href={"#/journal/" + key}>
            <div className="picture">
              <img src={product(piece).image} alt="" />
            </div>
            <span className="eyebrow">
              {label} <ArrowUpRight />
            </span>
            <h2>{guides[key].title}</h2>
          </a>
        ))}
      </div>
    </section>
  );
}
