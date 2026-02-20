import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "build/static/js",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/contentScript/index.ts"),
      name: "content",
      formats: ["iife"],
      fileName: () => "content.js",
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
    minify: true,
  },
  publicDir: false,
});
