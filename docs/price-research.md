# Avela Loom • USD pricing for review

Pricing snapshot prepared 19 December 2026. First visits use USD, and returning visitors keep their chosen region. Every price below is provisional. The two studies cannot enter the bag.

## Method

[**MeltValue, Sterling Silver Jewelry Markup Study**](https://meltvalue.com/sterling-silver-jewelry-markup) reports a median retail price of **13.9 times silver melt value** for 1,015 items on 28 November 2026. The [published benchmark CSV](https://github.com/darthanalyst/meltvalue-benchmarks/blob/983202c5b70fdddb6761863b928e8e4668256778/benchmarks/sterling-silver-jewelry-markup-summary.csv) covers Harlembling (138 items, 13.3×) and Ross-Simons (877 items, 14.1×). Attribution under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The figures below are new model calculations using that aggregate. The sample is weighted toward Ross-Simons and covers a mix of designs. Individual comparable products and current direct retailer offers were unavailable.

The [18 December currency snapshot](https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2026.12.18/v1/currencies/usd.json) reports 0.023397514 troy ounces of silver per USD. This implies US$42.739583 per fine troy ounce. The project’s six target weights come from SJ14 v01 product_trace.csv and the original planning inputs. The model assumes the entire target weight is sterling alloy, including the proposed pair for earrings. Actual net metal weights, stone deductions, fineness and manufacturing costs require verification.

1. Divide the proposed grams of alloy by 31.1034768 and multiply by 0.925 to estimate fine troy ounces.
2. Divide by the XAG per USD rate and multiply by 13.9 to estimate benchmark retail.
3. Apply the requested 20% premium once, then round to the nearest US cent. The benchmark column is displayed to four decimals. Computation uses the full precision.
4. Convert the resulting USD cents to the selected display currency, rounded once. The fixed rates per USD are 1.54707046 AUD, 1.44223465 CAD, 0.78173536 GBP and 0.93209762 EUR.

| Product | Target g | Model USD | Premium USD | Eligibility |
| --- | ---: | ---: | ---: | --- |
| Arc huggies | 3.6 | 63.6034 | 76.32 | Simulated |
| Tide pendant | 5 | 88.3381 | 106.01 | Simulated |
| Line bracelet | 8 | 141.3409 | 169.61 | Simulated |
| Reed chain | 11 | 194.3437 | 233.21 | Simulated |
| Dawn studs | 2 | 35.3352 | 42.40 | Study only |
| Dusk signet | 6 | 106.0057 | 127.21 | Study only |

## Margin check before any sales

The premium applies to the model benchmark. It does not guarantee a 20% profit or an increase over each earlier test price. A US shipping scenario with no customer delivery contribution or discounts gives a projected loss of about ₹151 on Arc and ₹2,475 on Dawn. The other four show positive illustrative contribution under that scenario. These estimates use the supplied planning assumptions of ₹180 packaging, ₹1,550 delivery, ₹1,100 border buffer, ₹2,200 acquisition, 5% payment costs, 8% loss allowance and no included US tax. They use 92.30444825 INR per USD and the original assumed unit costs of ₹1,250, ₹1,600, ₹2,100, ₹2,550, ₹850 and ₹1,700 in the table order. All inputs require verification before pricing real orders. US shipping stays disabled.

## Implementation

The original SJ14 catalogue stays intact for traceability. The final USD prices in `edit/products.js` replace the historical fixtures. The research inputs and conversion rates are in `src/content/pricing.json`. The `src/pricing.js` module converts each final price once and rounds to cents. It adds no extra premium. No network request is made at runtime. The single test destination is Australia. USD and AUD work in the mock, with the same illustrative Australian GST treatment. Shipping and the free-delivery threshold are calculated from the existing AUD schedule. The optional hosted test adapter remains AUD-only. To refresh this snapshot, review the rates and verified metal weights, update the basis, final USD amounts in `edit/products.js` and expected totals, and rerun the full test suite before repackaging.
