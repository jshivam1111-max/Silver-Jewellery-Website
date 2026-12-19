# Checkout integration • SJ17

## Local simulation

Run npm run build and npm run server. Test on port 4174 at /service/. The default server accepts no provider notifications. It persists its sample ledger separately from the static client. Use an isolated new ORDER_DB path for a new test run. After a simulated approval, substitute the synthetic order reference printed in Order status for ORDER in these commands, in order. The default USD mock assumes a single SJ-N03-42P3CM with standard shipping and no discount, total 12600 US cents. For the AUD mock, the equivalent total is 19479 Australian cents and the second refund would be 16479.

```sh
node server/operator.mjs ORDER export
node server/operator.mjs ORDER ship DEMO-001 dispatch1
node server/operator.mjs ORDER return - receipt1
node server/operator.mjs ORDER refund 3000 refund1
node server/operator.mjs ORDER refund 9600 refund2
node server/operator.mjs ORDER restock inspected check1
```

Use a unique reference for each operation and repeat that same reference when retrying it. Refresh the status screen after each change. These operations only update local mock records. No refund request or shipment is sent. Partial refunds before dispatch suspend export. The operator owns physical inspection before restock. The test ledger uses a single SQLite row and a write transaction, suitable for small fixtures only.

## Hosted test handoff

1. Obtain written confirmation from the provider for this Indian seller, finished silver jewellery, cross-border receipts, AUD Payment Links, settlement currency, evidence, timing, limits, fees, refunds and chargebacks. Confirm export and destination requirements. No merchant was connected. Stop here if approval or eligibility is missing.
2. In a separate Razorpay **test** account select Test Mode, generate a test key pair under API keys, and configure a test webhook for payment_link.paid, payment_link.expired and payment_link.cancelled. Confirm these names and payload fields against the account's current event list. Set an independent signing secret. Point only the webhook to a controlled HTTPS staging ingress for /api/webhook with raw request bytes preserved. Keep the local server behind a private staging proxy with access controls and rate limits. Do not expose SQLite, the operator or an unauthenticated order creation endpoint publicly.
3. Supply CHECKOUT_MODE=razorpay-test, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET and a fresh ORDER_DB through the server process environment. The sample .env.example only documents the names. No browser secret or live key is supported. Check outbound access to api.razorpay.com and the returned test short link. Restart the test service.
4. Select Australia in the currency menu to use AUD before creating the same test order. The hosted adapter rejects USD. Verify the provider displays AUD 194.79. Complete only with provider test instruments. Return to the shop using Back or a saved status tab on the same device. Refresh status. A browser redirect never establishes success. Require the exact reference, payment link ID, currency, amount and signed event. A failed attempt on a still-open provider link can be retried there, with the reservation ending at expiry or an authoritative cancellation. A paid event after expiry goes to manual review. Check provider records for ambiguous timeouts before retrying. Reconcile dropped events and orphaned links manually in test mode.
5. Check duplicate delivery, wrong signature, partial capture rejection, delayed capture, stock, actual test refund and settlement report. Save redacted evidence only. The provider test operator cannot use local mock refunds or fulfilment. Implement provider reconciliation, cancellation, refunds and verified shipping before production. Check every assumption against current provider docs. This account-level sequence has not run.

## Migration and rollback

v05 uses a new catalogue. Start with an empty database. The local service retains schema 1 and initialises it on first start. The static preview ledger never migrates into the service. Use a distinct file for each mode. Before replacement, stop writes and copy the closed database to encrypted storage. Verify a recovery copy separately using the same source revision. Roll back UI independently. Reconcile later captures before any ledger restore. Rotate keys and disable staging ingress when testing ends.
