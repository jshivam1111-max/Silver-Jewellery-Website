import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  available,
  expire,
  reserve,
  applyEvent,
  requireValue,
} from "../src/commerce.js";
import { ledger } from "./ledger.mjs";
import { checkConfig, createLink, notification } from "./provider.mjs";
const digest = (token) => createHash("sha256").update(token).digest("hex");
const publicOrder = ({ digest, providerId, ...rest }) => rest;
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
export function makeServer(env = process.env, request = fetch) {
  const mode = checkConfig(env),
    store = ledger(env.ORDER_DB || "orders.sqlite");
  const hosted = mode === "razorpay-test";
  const http = createServer(async (req, res) => {
    const json = (value, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(value));
    };
    try {
      const path = req.url.split("?")[0];
      if (req.method === "GET") {
        if (path === "/") {
          res.writeHead(302, { Location: "/service/" });
          return res.end();
        }
        const file =
          path === "/service/"
            ? "index.html"
            : path.match(
                /^\/service\/((?:(?:images|assets|edit)\/)?[a-zA-Z0-9_.-]+)$/,
              )?.[1];
        requireValue(file && Object.hasOwn(mime, extname(file)), "Not found.");
        const body = await readFile(
          new URL("../dist/" + file, import.meta.url),
        );
        res.writeHead(200, {
          "Content-Type": mime[extname(file)],
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
        });
        return res.end(
          file === "index.html"
            ? body
                .toString()
                .replace(
                  '<html lang="en"',
                  '<html data-checkout="server" lang="en"',
                )
            : body,
        );
      }
      requireValue(
        req.method === "POST" &&
          req.headers["content-type"]?.startsWith("application/json"),
        "Expected JSON.",
      );
      const parts = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        requireValue(size <= 65536, "Request too large.");
        parts.push(chunk);
      }
      const raw = Buffer.concat(parts);
      if (path === "/api/webhook") {
        requireValue(hosted, "Provider disabled.");
        const event = notification(
          raw,
          req.headers["x-razorpay-signature"],
          env.RAZORPAY_WEBHOOK_SECRET,
        );
        store.update((d) => {
          const o = d.orders[event.orderId];
          requireValue(
            o?.hosted &&
              o.providerId === event.providerId &&
              o.currency === event.currency &&
              o.total === event.amount,
            "Link mismatch.",
          );
          applyEvent(d, o.id, event, Date.now());
        });
        return json({ received: true });
      }
      const body = JSON.parse(raw);
      if (path === "/api/stock")
        return json(store.update((d) => available(d, Date.now())));
      if (path === "/api/orders") {
        requireValue(
          !hosted || body.currency === "AUD",
          "Hosted tests require AUD. Choose Australia in the region menu.",
        );
        const id = "AL-" + randomBytes(10).toString("hex"),
          token = randomBytes(32).toString("base64url");
        const order = store.update((d) =>
          Object.assign(reserve(d, body, id, Date.now()), {
            digest: digest(token),
            hosted,
          }),
        );
        if (hosted) {
          try {
            const link = await createLink(order, env, request);
            store.update((d) => Object.assign(d.orders[id], link));
            Object.assign(order, link);
          } catch {
            store.update((d) =>
              applyEvent(
                d,
                id,
                { id: "failed-" + id, type: "cancelled" },
                Date.now(),
              ),
            );
            return json(
              {
                error:
                  "Test payment link unavailable. Check provider settings before retrying.",
              },
              502,
            );
          }
        }
        return json({ order: publicOrder(order), token, url: order.url });
      }
      if (path === "/api/status" || path === "/api/simulate") {
        const result = store.update((d) => {
          expire(d, Date.now());
          const o = d.orders[body.id];
          requireValue(
            o?.digest &&
              typeof body.token === "string" &&
              digest(body.token) === o.digest,
            "Order unavailable.",
          );
          if (path === "/api/simulate") {
            requireValue(
              !hosted &&
                !o.hosted &&
                ["paid", "declined", "cancelled"].includes(body.type),
              "Simulation disabled.",
            );
            if (o.state === "pending")
              applyEvent(
                d,
                o.id,
                {
                  type: body.type,
                  id: o.id + ":" + body.type,
                  amount: o.total,
                  currency: o.currency,
                },
                Date.now(),
              );
          }
          return publicOrder(o);
        });
        return json(result);
      }
      json({ error: "Not found." }, 404);
    } catch (e) {
      const allowed = [
        "Only Australian",
        "Check the variant",
        "Check your bag",
        "Unknown preview",
        "Choose a delivery",
        "That quantity",
      ];
      json(
        {
          error: allowed.some((s) => e.message.startsWith(s))
            ? e.message
            : "Request refused. Check your order or try again.",
        },
        400,
      );
    }
  });
  http.on("close", store.close);
  return http;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4174);
  makeServer().listen(port, "127.0.0.1", () =>
    console.log("Local checkout test service ready on port " + port),
  );
}
