# How the 19 tasks fit together

The nine supplied archives contain 23 distinct numbered task versions. The review covered SJ01–15 v01 and both SJ16–19 revisions. The source baseline is the supplied website v03 plus the local editable review. The new store uses the four SJ09 pilot designs. SJ13–14 and website v01–03 had retained six placeholder IDs from an earlier brief. They have no SJ09 variant mapping. Reusing those IDs would show a different item in a saved bag.

| Task | Decision reflected in this release |
| --- | --- |
| 01 | Respect the single INR 600,000 ceiling including the proposed INR 125,000 reserve. No spending or purchase authorisation. |
| 02 | Australia leads research. Great Britain is the reserve and Canada follows. US trade scale does not establish eligibility. |
| 03 | The synthetic courier example leaves seller, exporter, bank, classification and re-import checks open. No shipment is booked. |
| 04 | The small Australian example includes illustrative GST. No live market, automatic duty promise, voluntary return deadline or unsupported metal claim. |
| 05 | The 36 lane estimates are scenarios. The Sydney 100 g base is INR 1,530 packed. Carrier, covering insurance and merchant approval are unresolved. |
| 06 | 55 women's observations inform the Fold length options and Pebble size comparison. |
| 07 | 56 men's observations inform the flat curb and the single 52 cm length. |
| 08 | 111 records, 105 eligible designs. All retailer imagery remains link-only. |
| 09 | Of 12 designs and 17 candidate variants, only Fold, Interval, Pebble and Pivot were selected for samples. Seven designs were parked and the signet was rejected. |
| 10 | Component cost estimates were checked against the economic model. There are no received samples or cleared batches. |
| 11 | Use the US test list with the requested premium, the workbook FX and AU delivery assumptions. See price-research.md. |
| 12 | Retain Avela Loom, the local vector mark, ivory and espresso colours, Cormorant Garamond, DM Sans, headline and button. Name and domain checks remain open. |
| 13 | Follow the warm, close-up direction. Replace the unrelated shots with ten local WebPs, including dedicated phone views. These are generated concepts. Confirm product details and usage rights before launch. |
| 14 | Retain the collection structure and ten region previews. Rebuild variant records, fit guidance, translations and page descriptions for the four pilot items. |
| 15 | Isolate the store under /silver/index.html. Keep the main website and its database independent. |
| 16 | Two-column phone grid, touch galleries, bottom purchase control, keyboard-accessible drawers, search, wishlist, gifts and fit journal. |
| 17 | Use 8, 7, 9 and 6 demo units respectively. Approved units remain zero. One pair counts as one item. Both adjustable designs each have one variant. |
| 18 | Keep policy drafts and consent controls. Collect no real checkout data and send no measurement events externally. |
| 19 | Check the clean source, offline HTML, temporary existing site, direct edits, phones, tablet, desktop, test provider events and ledger recovery. |

## Source map

The everyday editing guide is START_HERE.md. Product IDs and variants are in src/content/catalogue.json. Image joins, alt text and hashes are in src/content/images.json. The import script for the obsolete catalogue was removed. The separate SJ19 archive contains the input inventory and verification record. The original nine ZIPs remain the source records.

The store starts in USD. Regional controls change product titles, fit measurements, currency and selected labels. Longer copy and checkout remain English. Currency display does not enable checkout for other countries. The test ledger uses its own al:fold: storage prefix. Use a fresh SQLite database for the service demo.
