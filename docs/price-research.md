# How the prices were set

SJ11 v01, pricebook.csv, Base scenario, US rows supply the list prices for the four SJ09 pilot designs. Those rows are pricing proposals informed by the SJ06–08 retail research. The instruction to add 20% applies once to each USD list amount, before any optional discount. The old six designs used a different weight model. Adding that markup here would count the premium twice.

| Product | US model | × 1.20 | AUD display | SJ11 AU test list | AU free-delivery target |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fold pendant | $105 | $126 | A$194.79 | A$159 | A$113 |
| Interval curb | $129 | $154.80 | A$239.32 | A$179 | A$126 |
| Pebble twins, pair | $55 | $66 | A$102.03 | A$79 | A$93 |
| Pivot bracelet | $95 | $114 | A$176.24 | A$129 | A$107 |

The shop uses one price per design. Local currency views are conversions of that USD price. SJ11 separately modelled local price tests, shown above to explain why the Australian display differs. The free-delivery targets are planning thresholds for a 15% post-acquisition margin under the original assumptions. The US threshold for Pebble was $68. At $66 it misses that target by $2. Keep it as a complementary piece and revisit delivery and acquisition before selling. The simulation uses Australia only.

## What the research supports

SJ11 comparables.csv compares W-005 at A$229 for an adjustable pendant, W-002 at A$79 for studs, W-006 at A$179 for a bracelet and chains M-002 and M-001 at A$59 and A$499. The products differ in weight, finish, scale and packaging. W-034, W-033, M-030 and M-035 add US context. Reviews and trade weights cannot establish unit sales. No seller images, ratings or reviews appear on our product pages.

The currency basis is the ECB reference recorded in SJ11 sources.csv, FX1 on 18 December 2026. For one euro the recorded rates were 1.0704 USD, 1.6548 AUD, 1.5453 CAD, 0.83648 GBP and 98.813 INR. Currency ratios use the workbook's INR per local unit columns. Round once to cents. All 120 Base rows matched the workbook's Orders list and FX values. See prices.csv for the four selected products.

## Examples for verification

- One Fold pendant with standard delivery totals US$126 including US$11.45 illustrative GST. Its AUD equivalent is A$194.79.
- One pair of Pebble twins costs US$66 plus US$7.76 standard delivery. Two pairs qualify for free standard delivery.
- The optional EDIT5 code models a 5% discount. Fold with that code and express delivery totals US$119.70 plus US$16.17, or US$135.87.
- SJ11 uses A$12 standard delivery below A$129 of undiscounted goods. Express at A$25 is a retained SJ17 test option. The shop limits simulated goods to A$1,000 before discount as a conservative boundary for the SJ04 low-value example. This limit cannot determine customs value or actual liability.

## Commercial limits

SJ10 cost estimates are assumptions. SJ11 modelled a loss of INR 89,663.94 for the base 48-shipment year before this pricing change. That result belongs to the original scenario. No new demand, margin or revenue forecast follows from an increase in price. Recheck the supplier quote, authorised identity, final weight, insured freight, local tax, returns provision and payment settlement before accepting orders.

To edit, change the final priceUSD in edit/products.js. The app never adds a premium at runtime. The reference prices in src/content/pricing.json document this release. Update the reference, expected test totals and guide together for the next approved price change.
