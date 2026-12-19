// One block per design. Keep the SJ IDs unchanged so saved bags still work.
// name = short card label. title = full English name on the product page.
// priceUSD is the FINAL displayed price in dollars. The 20% premium is included.
// Use numbers like 76.32 without a dollar sign. The shop converts currencies.
// Editing a study's price cannot enable ordering.
export const pieces = {
  // Earrings • Preview checkout
  "SJ-E01": {
    name: "Arc huggies",
    title: "Arc huggie hoops",
    priceUSD: 76.32,
    description:
      "Two short arcs bring a rounded outline close to the ear. Wear the proposed pair together or compare the proportions with a small stud for a second piercing.",
    benefit: "A compact curve that leaves room for a second earring.",
    bullets: [
      "Pair shown in the concept",
      "Inner clearance and post length still need checking",
    ],
    measure:
      "Compare the outside diameter with a hoop you own. The opening inside the hoop and the distance from your piercing to the edge of the lobe determine clearance.",
    care: "Keep the pair in separate compartments to protect the surfaces.",
    faq: {
      question: "Can I tell whether these will hug my ear?",
      answer:
        "Outer diameter alone cannot tell you. Compare inner clearance and post position with a comfortable pair when the sample measurements are available.",
    },
  },

  // Necklaces • Preview checkout
  "SJ-N01": {
    name: "Tide pendant",
    title: "Tide oval pendant",
    priceUSD: 106.01,
    description:
      "Tide pairs a plain oval with a fine chain. The proposed extender offers two ways to frame the neckline, above an open collar or lower over a shirt.",
    benefit: "A single oval gives a fine chain a clear centre.",
    bullets: ["Oval disc on a fine chain", "Extender length listed separately"],
    measure:
      "Lay a favourite necklace straight without stretching it. Include its clasp, then compare the chain and the proposed extra length separately.",
    care: "Fasten the chain before storing it flat and separate from other pieces.",
    faq: {
      question: "How long is the pendant itself?",
      answer:
        "The chain length is listed separately from the drop. We still need a measurement for the disc and bail.",
    },
  },

  // Bracelets • Preview checkout
  "SJ-B01": {
    name: "Line bracelet",
    title: "Line curb bracelet",
    priceUSD: 169.61,
    description:
      "Line is a study in how a row of flat links changes direction around the wrist. Try the shape against a clean cuff or wear it as the only detail on a bare forearm.",
    benefit: "Flat links create a broad line at the wrist.",
    bullets: ["Flat curb link concept", "Wearable inner length pending"],
    measure:
      "Use a flexible tape around the wrist. Separately measure the inside of a comfortable closed bracelet. Link depth can make the wearable length shorter than the end-to-end measurement.",
    care: "Lay the links flat before storage. Do not force or twist a stiff link.",
    faq: {
      question: "Is 20 cm the wrist size?",
      answer:
        "It is the proposed bracelet length. Wrist circumference and the space inside a closed bracelet are different measurements.",
    },
  },

  // Necklaces • Preview checkout
  "SJ-N02": {
    name: "Reed chain",
    title: "Reed box chain",
    priceUSD: 233.21,
    description:
      "Reed follows the shape of the collar with a continuous run of small box links. Compare the outline worn alone with the line of a second, shorter necklace.",
    benefit: "A repeating link pattern brings texture to a simple neckline.",
    bullets: [
      "Round box link concept",
      "Link width and clasp dimensions pending",
    ],
    measure:
      "Drape a soft cord at the intended drop, mark where the ends meet and measure it flat. Compare that number with a necklace you own.",
    care: "Close the fastening and store the chain in a loose curve without kinks.",
    faq: {
      question: "Will a pendant fit over the chain?",
      answer:
        "We need the width of the end fitting and the opening of the pendant bail before we can confirm compatibility.",
    },
  },

  // Earrings • Study only
  "SJ-E02": {
    name: "Dawn studs",
    title: "Dawn oval studs",
    priceUSD: 42.4,
    description:
      "Two oval settings are shown as a pair. The imagery explores proportion only. The stone type, treatment, dimensions and backing are undecided.",
    benefit: "A study of how a small oval frames light at the ear.",
    bullets: [
      "Pair shown for scale planning only",
      "Stone identity and backing undecided",
    ],
    measure:
      "Compare the face width, post length and setting depth with a pair you wear. No measurements are confirmed for this study.",
    care: "Avoid dips and ultrasonic cleaning until the stones and settings have been identified.",
    faq: {
      question: "Are the stones diamonds?",
      answer:
        "No stone has been selected or verified. The illustration cannot establish a gemstone identity or grade.",
    },
  },

  // Rings • Study only
  "SJ-R01": {
    name: "Dusk signet",
    title: "Dusk oval signet",
    priceUSD: 127.21,
    description:
      "The proposed oval face blends into curved shoulders. Its brushed appearance is a visual reference while the finish, band width and size range are being tested.",
    benefit: "A broad oval face gives a quiet ring a distinct profile.",
    bullets: ["Oval face concept", "No ring sizes released"],
    measure:
      "Ask a jeweller to measure the intended finger using a band of comparable width. A size from a narrow ring may feel different in a broad band.",
    care: "Keep abrasive cloths away from a textured finish until the maker confirms the correct cleaning method.",
    faq: {
      question: "Which ring size should I select?",
      answer:
        "There is no size range yet. We will need the finished band width and a verified size chart for each market.",
    },
  },
};
