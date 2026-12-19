import {
  newLedger,
  reserve,
  applyEvent,
  available,
  expire,
} from "./commerce.js";
import { read, write } from "./storage.js";
export const service =
  document.documentElement.dataset.checkout === "server" ||
  import.meta.env.VITE_CHECKOUT === "server";
const post = async (path, body) => {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Checkout service unavailable.");
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Please try again.");
  return data;
};
let db = read("demo", newLedger());
function local(fn) {
  db = read("demo", db);
  const result = fn(db);
  write("demo", db);
  return structuredClone(result);
}
export const inventory = () =>
  service
    ? post("stock", {})
    : Promise.resolve(local((d) => available(d, Date.now())));
export async function start(input) {
  if (service) return post("orders", input);
  return local((d) => ({
    order: reserve(
      d,
      input,
      "AL-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      Date.now(),
    ),
  }));
}
export async function finish(key, type) {
  if (service) return post("simulate", { ...key, type });
  return local((d) => {
    const o = d.orders[key.id];
    return applyEvent(
      d,
      key.id,
      { type, id: crypto.randomUUID(), amount: o.total, currency: o.currency },
      Date.now(),
    );
  });
}
export async function getStatus(key) {
  if (service) return post("status", key);
  return local((d) => {
    expire(d, Date.now());
    return d.orders[key.id];
  });
}
