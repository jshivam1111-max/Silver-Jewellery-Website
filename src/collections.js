import { home } from "../edit/home.js";
import { imageFor } from "./catalogue.js";
import editorial from "./content/editorial.json" with { type: "json" };

// Use the same collection names in the navigation, the filters and the homepage.
export const shopLinks = [
  ["shop", "Shop all"],
  ["women", "Women"],
  ["men", "Men"],
  ["shared", "Shared"],
  ["gifts", "Gifts"],
];
export const edits = {
  shared: {
    image: imageFor("CMP-S01"),
    label: home.sharedTitle,
    note: editorial.shared.text,
  },
  gifts: {
    image: imageFor("PKG-C01"),
    label: home.giftTitle,
    note: editorial.gift,
  },
};
