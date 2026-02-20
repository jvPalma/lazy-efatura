import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "build/static/js",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/background/index.ts"),
      name: "background",
      formats: ["iife"],
      fileName: () => "background.js",
    },
    minify: true,
  },
  publicDir: false,
});
