# Order and inventory map

Refer to interfaces.json for example data. The browser posts lines, currency, market, coupon and delivery only. A fixed sample postcode illustrates validation. Never transfer that field as a shipping record. The static version is a simulation and cannot be a trust boundary.

| Operation | Source of truth | Outcome |
| --- | --- | --- |
| Price preview | src/catalogue.js | SJ11 US list model with one 20% premium, converted for five display currencies by src/pricing.js |
| POST /api/orders | server/app.mjs → src/commerce.js | SKU whitelist, quantities, Australian mock in USD or AUD, hosted tests in AUD only, EDIT5 example, free standard from A$129 before discount, maximum A$1,000 list subtotal in this demo, GST example included once in integer cents |
| POST /api/stock | SQLite ledger | Opening stock minus paid units and active 20 minute holds. Expiration runs on access |
| POST /api/webhook | server/provider.mjs | Raw HMAC, reference and financial checks, exactly-once paid transition, release on cancellation and expiry |
| POST /api/simulate | Mock mode and order token | Paid, declined or cancelled. Unavailable for hosted orders |
| POST /api/status | Order ID and random bearer token in POST body | Digest checked in service. No public lookup, query-string token or personal address |
| Mock operator | server/operator.mjs | Local export, ship, return, partial and full refund, inspected restock. Never sends a message |
| Events | src/analytics.js | Consent filter and per-transaction event keys. No server advertising or third-party calls |

## Indian courier handoff

Map the operator export id to the commercial invoice and AWB reference, lines to SKU, quantity, unit value and final description, currency to declared invoice currency, discount to a reconciled line allocation and shipping to the freight line. Match origin IN and destination AU to verified addresses and entry rules. Operator must supply confirmed consignee, exporter registration, IEC, applicable GST/LUT and bank AD details, invoice number/date, exact HS classification, assay and origin evidence, gross/net weight, declared value, insurance, applicable courier declaration and export proceeds reconciliation. These are review fields, not a filed document or legal determination. Treat sample exports as blocked. Never send them to a carrier. Attach actual tracking only after carrier acceptance.
