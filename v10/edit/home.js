// Edit the text inside quotes. Keep the two title lines short on phones.
export const home = {
  // True for an empty project or the Avela Loom starter. For a store on
  // an existing site, set to false to show the Back to main site link.
  standalone: true,
  firstSlide: {
    label: "The everyday edit",
    title: "Silver, close",
    italic: "to the skin.",
    button: "Explore the collection",
  },
  secondSlide: {
    label: "The men’s edit",
    title: "A study",
    italic: "in form.",
    button: "Shop men",
  },

  // Use the IDs in products.js to change the order of the four cards.
  featuredTitle: "Signature pieces",
  featured: ["SJ-N03", "SJ-N04", "SJ-E03", "SJ-B02"],

  sharedTitle: "Shared pieces",
  giftTitle: "The gift edit",
  journalIntro:
    "Where should a chain fall? How much room should a bracelet have? Use a piece you own to find your fit.",
};

// Each colour is a six-digit hex value. Check text contrast after editing.
export const colors = {
  paper: "#FCFBF8", // Background
  ink: "#29211C", // Headings and buttons on light backgrounds
  muted: "#615750", // Body text
  line: "#DED8D0", // Thin borders
  choc: "#30231D", // Footer, top strip and primary buttons
};
