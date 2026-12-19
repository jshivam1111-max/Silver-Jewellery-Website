import copy from "./content/locales.json" with { type: "json" };

export const regions = {
  "en-AU": "Australia · English",
  "en-US": "United States · English",
  "en-CA": "Canada · English",
  "fr-CA": "Canada · Français",
  "en-GB": "Great Britain · English",
  "de-DE": "Deutschland · Deutsch",
  "fr-FR": "France · Français",
  "it-IT": "Italia · Italiano",
  "es-ES": "España · Español",
  "nl-NL": "Nederland · Nederlands",
};

export const copyFor = (locale) => copy[locale];
// An existing v01 visitor may have stored a currency with no region.
export const defaultLocale = (currency) =>
  Object.keys(regions).find((key) => copy[key].currency === currency) ||
  "en-AU";

export function matches(p, term, locale) {
  return [
    p.name,
    p.title,
    p.category,
    p.id,
    ...p.bullets,
    p.variant,
    p.metal,
    copy[locale].pieces[p.id].title,
  ]
    .join(" ")
    .toLowerCase()
    .includes(term.trim().toLowerCase());
}
