import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

const resolveAlias = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: "playground",
  base: "/",
  build: {
    outDir: "../dist-playground",
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      { find: "botchi/element", replacement: resolveAlias("./src/element.ts") },
      { find: "botchi", replacement: resolveAlias("./src/index.ts") },
    ],
  },
  server: {
    port: 5173,
  },
});
