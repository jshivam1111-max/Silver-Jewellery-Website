import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Keep these files readable in both the source and the Lovable ZIP.
// Browser modules in assets/ import them from the same relative ../edit/ path.
const editableFiles = ["home.js", "products.js", "policies.js"];
const keepEditable = {
  name: "keep-editable-files",
  apply: "build",
  generateBundle() {
    for (const name of editableFiles) {
      const fileName = "edit/" + name;
      this.emitFile({
        type: "asset",
        fileName,
        source: readFileSync(fileName),
      });
    }
  },
};

export default defineConfig({
  base: "./",
  plugins: [tailwindcss(), keepEditable],
  build: {
    rolldownOptions: {
      external: editableFiles.map((name) => "../edit/" + name),
      // This demo runs entirely in the browser, with no server components.
      onLog(level, log, handler) {
        if (
          log.code === "MODULE_LEVEL_DIRECTIVE" &&
          log.message.includes("use client")
        )
          return;
        handler(level, log);
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules\/(react|react-dom|scheduler)\//,
            },
            {
              name: "animation",
              test: /node_modules\/(framer-motion|motion-dom|motion-utils)\//,
            },
          ],
        },
      },
    },
  },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
