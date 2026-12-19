# SJ15 • Storefront contract v5

The founder requested an exportable website for an existing Lovable project. The store uses the SJ12 identity, the four SJ09 pilot variants, SJ11 pricing and new concept images. The readable edit folder remains separate from the compiled application in the portable build. Use a Vite SPA with hash routes for subdirectory portability. Keep an independent Node HTTP service for verified hosted checkout handoff. Australia is the sole simulation. No live market is authorised. An existing hosted store with a cleared gateway is the contingency.

## Navigation

Home → shop / women / men / shared / gifts → SKU → review fit → bag drawer → checkout → status. The fit journal links measurement guides to relevant product pages. Search and saved pieces return to the same SKU pages. Footer → FAQ, policies, returns, tracking, accessibility, privacy and controls. Unknown routes offer a way back. Order references stay out of URLs.

## File boundaries

The host serves public/silver/index.html independently. No application imports cross the site boundary. The shop loads three small modules from its own edit folder. The source uses the same modules during development and in the simulator. Rebuild the offline HTML after changes. Use the production build of the host on staging to check direct links.

## Design

Warm paper, espresso ink, pale stone product tiles. Cormorant Garamond headings and DM Sans interface type, both hosted locally. Fluid heading sizes and whitespace. Four products across on large screens and two on phones. A dedicated portrait cover keeps the jewellery above the text. Swipe either carousel and use the fixed action bar on a phone. Every piece has one physical variant. Navigation becomes a keyboard-accessible drawer. Use real buttons and links, focus-visible outlines, dialog focus containment, Escape dismissal, text error states and reduced motion support.

## Ownership

The shop owns navigation, USD pricing and display conversions, variant selection and saved items. The AU service owns the final quote, coupon, tax fixture, expiry, stock, order state, tokens and export. The payment account owns test keys, approved currencies and settlement. The merchant must verify the seller identity, category, price, terms, origin, carrier insurance and export paperwork before commissioning live functionality. Keep the server off a static host. No browser provider secrets. No customer information in analytics. The static checkout shares the rules for a single-device demonstration only.
