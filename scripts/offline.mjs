import { build } from "vite";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import tailwind from "@tailwindcss/vite";
const { output } = await build({
  configFile: false,
  plugins: [tailwind()],
  base: "./",
  build: {
    write: false,
    assetsInlineLimit: 200000,
    rolldownOptions: {
      onLog(level, log, handler) {
        if (
          log.code === "MODULE_LEVEL_DIRECTIVE" &&
          log.message.includes("use client")
        )
          return;
        handler(level, log);
      },
      output: { codeSplitting: false },
    },
  },
});
const css = output.find((a) => a.fileName.endsWith(".css")).source;
const js = output.find((a) => a.type === "chunk").code;
const images = Object.fromEntries(
  readdirSync("public/images").map((file) => [
    "./images/" + file,
    "data:image/webp;base64," +
      readFileSync("public/images/" + file).toString("base64"),
  ]),
);
const html = readFileSync("index.html", "utf8")
  .replace(
    "./mark.svg",
    "data:image/svg+xml;base64," +
      readFileSync("public/mark.svg").toString("base64"),
  )
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    '<script type="module" src="/src/main.jsx"></script>',
    () =>
      '<script type="module">globalThis.offlineImages=' +
      JSON.stringify(images) +
      ";\n" +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
mkdirSync("offline", { recursive: true });
writeFileSync("offline/Avela-Loom.html", html);
