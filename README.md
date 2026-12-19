# Avela Loom • Silver jewellery storefront

SILVER-IN · SJ01–19 · v05 · 2026-12-19

This repository is a **private review candidate** for the store. Explore the responsive collection, look panels, product galleries, three fit guides, regional previews, filters, saved pieces, shopping bag, delivery pricing and simulated orders. The preview uses React, Vite, Tailwind, Radix Dialog, Motion, React Hook Form and Lucide. The images, name, 925 specification, stock and price lists are provisional. No live orders, card fields, real customer details, advertising pixels, courier requests or emails.

## Edit the website

Open [START_HERE.md](START_HERE.md). Common changes are all in three files under **edit/**. These files are also supplied unchanged in the Lovable pack. Run `npm run check:edits` for a quick validation after editing.

## Start from the source ZIP

Extract to a new folder. Open a terminal in the folder containing package.json. On Windows use PowerShell and npm.cmd if the npm script wrapper is disabled. Install Node 24 LTS with npm. The tested versions are 24.22.3 and 11.19.1.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local address printed by Vite. Stop the server with Ctrl+C. The static demo uses per-browser stock and test orders. For a single self-contained HTML example, run `npm run offline` and open offline/Avela-Loom.html. If local files are restricted, use the development server. Clear site data to reset this browser's preview.

For shared local order tests, run `npm run build` and then `npm run server`. Open the local server on port 4174 at /service/. It uses a separate SQLite ledger, orders.sqlite. Keep that file private. The default is mock. No credentials required. Do not expose this development server to the public internet.

## Verify

`npm test` runs Node pricing, lifecycle, backup and adapter tests. `npm run check` also builds the store, runs browser journeys and axe checks at three widths, saves screenshots under evidence/ and tests the standalone file with networking disabled. Run `npm run test:mobile` after building for touch journeys at 320, 360, 390, 412 and 430 pixels. Use Chromium or Chrome. On Windows set the session value `$env:CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"` if that is your actual installation. Linux defaults to /usr/bin/chromium.

Open Fold pendant, check the two lengths, add to bag and open checkout. On a phone, swipe the images and use the persistent purchase bar. Test EDIT5 or an invalid code. Simulate a decline, retry and approve the mock. Try the order status link on the same browser. First visits show USD with the requested 20% premium already included. See [pricing inputs and limits](docs/price-research.md). A single Fold pendant with standard delivery totals US$126. A pair of Pebble twins with standard delivery totals US$73.76. The mock supports USD and AUD for an Australian delivery example. See docs/provider_setup.md for the operator workflow.

## Existing site and Lovable

Use **Avela_Loom_Lovable_v05.zip** with the [exact Lovable prompt](docs/Lovable_Prompt_v05.txt) in a private copy of the existing site. The ZIP is already arranged under `public/silver/`. To build and verify it from this repository, run `python3 scripts/package-lovable.py --test`. See [integration and rollback](docs/lovable.md) and the [SJ01–19 content map](docs/content.md). The separate website source ZIP is for editing. Neither package links a domain automatically.

## Before launch

Keep this build private. The preview banner, noindex and synthetic checkout are intentional. This release has no production flag. Do not simply remove the banner. Confirm the proposed SJ09–11 products, costs and prices and obtain SJ12–14 approvals, replace generated concepts with cleared product assets and measured variants, obtain review of legal text, configure a private staging backend and verify the real merchant, courier, tax and checkout path. See docs/release.md and docs/policy_review.md.
