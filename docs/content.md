# SJ12–19 integrated preview v04

This release combines the three v01 content archives with the original SJ15–19 application. The v01 mobile and desktop store used provisional identifiers, fixture prices and media. They match the SJ14 joins, so existing saved products, bag lines and mock ledger references remain usable.

| Source | Integrated result |
| --- | --- |
| SJ12 | Original vector wordmark, brand colours, local fonts, opening headline and collection button. No active domain or approved identity is assumed. |
| SJ13 | Six product concepts and two campaign images kept at their existing verified paths. Shared styling and gift packaging added to the homepage, collections and matching product galleries. The two responsive campaign derivatives remain available. |
| SJ14 | Master catalogue in `src/content/catalogue.json`. Six product pages, 54 market records, 60 regional copy records, measured-fit guidance based on proposed dimensions, 15 sets of preview metadata, draft FAQs and three fit guides. Editorial links use product IDs. |
| SJ15–16 | Independent relative Vite build, header and menu, galleries, search, filters, guides, wishlist, bag and parent-site return link. |
| SJ17–18 | Shared catalogue adapter for local and service-side quoting. Four mocked AU variants, two unavailable studies, draft policies and consent defaults. The static ZIP omits the Node service. |
| SJ19 | Tests cover content joins, gate checks, browser journeys, offline use and extraction under an existing site. |

## Editing this version

The three files in `edit/` override the imported English copy, homepage labels, theme colours, policies and retail prices. The Lovable packaging step keeps them readable. The [owner guide](../START_HERE.md) describes the fields. Proposed dimensions, stock gates, translations, artwork references and study status stay separate. The importer does not rewrite the editable files. Review them whenever the underlying catalogue changes.

## Reproduce the import

The generated content is tracked and the site builds without any input archives. To reproduce it with the original handoff, place `SJ12_brand_v01.zip`, `SJ13_media_v01.zip` and `SJ14_catalogue_v01.zip` together in a separate directory. From the repository root run `python3 scripts/import-content.py /path/to/archives` with Python 3.10+. Review the diff and run `npm run check`. The importer verifies the input files against the supplied manifests and compares the two asset lists. It uses only the web images, vector logo, selected brand fields and catalogue material. The archive masters, candidate domains and research materials stay outside the application.

## Limits

The selector offers ten regional previews in nine markets. It changes selected labels, product names, proposed measurements, notices and five display price lists. The long descriptions, guides, interface and mock checkout use English. These drafts still need local review. All prices, inventory, shipping and taxes are examples. The Australian simulation supports USD and AUD. The dated [price model](price-research.md) supersedes the SJ14 fixture amounts for this release. No live offers, product structured data, canonical domain, feeds or public search listings are enabled. All images are illustrative. Real samples, usage rights, approvals and seller, shipping and payment checks remain outstanding. See [release checks](release.md).
