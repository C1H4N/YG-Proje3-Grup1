import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vite";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  root: "web",
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { "@": join(import.meta.dirname, "web") } },
  build: { outDir: "../dist", emptyOutDir: true },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api/": `http://127.0.0.1:${process.env.PORT || 3000}` },
  },
});
