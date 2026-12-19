# Avela Loom · Making changes yourself

For your first Lovable installation, use **Avela_Loom_Lovable_v05.zip** and [the matching prompt](docs/Lovable_Prompt_v05.txt). [Follow the installation steps](docs/lovable.md) in a private copy of the website. Keep the full website ZIP as your backup.

## Three files for everyday changes

In the full source, open **edit/**. In your installed Lovable project, open **public/silver/edit/**. Both contain the same three plain text files. Each starts with instructions. Use a code editor such as VS Code. Make a backup first.

| I want to change | File | What to look for |
| --- | --- | --- |
| Homepage headline or button | home.js | firstSlide or secondSlide |
| Four featured pieces | home.js | Reorder the four IDs under featured |
| Page colours | home.js | paper, ink, muted, line and choc |
| Price, title or product description | products.js | Find the SJ code on the product page URL |
| Fit advice, care or product FAQ | products.js | measure, care or faq inside that product |
| About, shipping, returns and other policy pages | policies.js | Find the matching heading and edit the paragraph below it |

## Example · Change one price

1. In products.js, find `"SJ-N03"`. The next lines describe Fold pendant.
2. For a trial, change `priceUSD: 126,` to `priceUSD: 81.75,`. Keep the comma. Use dollars with at most two decimal places. Enter the final price once. Currency conversion happens automatically.
3. Save on staging. Refresh the shop in a new browser session. Check the product, bag and mock checkout. One pendant with standard Australian delivery and no code should now total US$89.51.
4. Restore the original value after the trial. Store your chosen changes in the full source too, so a later build includes them. Changes made directly in Lovable do not sync back automatically.

## A safe editing routine

- Change only the words inside double quotes. Use an apostrophe inside the text if needed. Keep commas, brackets, quote marks and IDs in place. Use a short headline and check the line breaks on a phone.
- After editing the installed files, save and refresh the preview. No shop rebuild is needed for these three files. If the old version still shows, hard refresh and check the host cache. If something breaks, restore your saved file.
- For the full source, run `npm run check:edits` with Node 24 installed. Then follow [the README](README.md) to preview locally. The full tests check the supplied prices and copy. Update the matching test examples when you approve new prices.
- The pictures are in `public/images/` in the source and `public/silver/images/` in Lovable. For an approved replacement, keep the corresponding WebP filename and dimensions, check the mobile crop and update the description in `src/content/images.json` in the source. Rebuild when changing descriptions.
- Prices do not enable new products or destinations. Adding a new SKU, changing simulated stock, changing translations or connecting real payments needs a catalogue and checkout review.

## Where the website code lives

| File in the full website | Purpose |
| --- | --- |
| src/main.jsx | Selects a page for each link |
| src/Navigation.jsx and src/Drawer.jsx | Header, footer and side panels |
| src/Home.jsx and src/Collection.jsx | Homepage and collections |
| src/ProductGrid.jsx and src/Product.jsx | Product cards and details |
| src/Bag.jsx and src/checkout.jsx | Shopping bag and order form |
| src/OrderSummary.jsx and src/OrderStatus.jsx | Totals and test receipt |
| src/pricing.js and src/commerce.js | Currency conversion, delivery and test order rules |
| src/style.css | Page layout and phone styles |

Keep the preview private. The imagery, prices, stock and policy text are for review. Checkout simulates payment. See [the launch checklist](docs/release.md) before planning sales.
