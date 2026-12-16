import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  root: "mobile",
  publicDir: "../public",
  plugins: [react(), tailwind()],
  build: {
    outDir: "../mobile-dist",
    emptyOutDir: true,
    target: ["safari16", "chrome105"],
  },
});
