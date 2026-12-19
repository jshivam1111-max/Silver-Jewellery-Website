import { ledger, operate } from "./ledger.mjs";
const [id, action, arg, reference] = process.argv.slice(2);
const db = ledger(process.env.ORDER_DB || "orders.sqlite");
try {
  console.log(
    JSON.stringify(
      db.update((d) => operate(d, id, action, arg, reference)),
      null,
      2,
    ),
  );
} finally {
  db.close();
}
