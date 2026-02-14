import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: "./src/index.ts",
      output: {
        format: "iife",
        name: "VoltJSShim",
        entryFileNames: "global.js",
        exports: "named",
      },
    },
    outDir: "dist",
    minify: false,
    sourcemap: true,
  },

  esbuild: {
    target: "esnext",
    supported: {
      "class-private-accessor": true,
      "class-private-field": true,
      "class-private-method": true,
      "class-private-static-accessor": true,
      "class-private-static-field": true,
      "class-private-static-method": true,
      "class-static-blocks": true,
      "class-static-field": true,
    },
  },
});
