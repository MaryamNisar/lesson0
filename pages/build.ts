import { build } from "vite";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { App } from "../src/App.tsx";
import { usePages } from "../src/platform.ts";
import type { Catalog } from "../src/types.ts";
const base = "/lesson0";
const out = "pages-dist";
const data: Catalog = JSON.parse(readFileSync("mobile/catalog.json", "utf8"));
await build({
  base: base + "/",
  build: { outDir: out, rollupOptions: { input: "pages/client.tsx" } },
});
const assets = JSON.parse(readFileSync(out + "/.vite/manifest.json", "utf8"))[
  "pages/client.tsx"
];
usePages(base);
const routes = new Map([
  ["/", "Digital Wisdom Library"],
  ["/wisdom", "Explore Wisdom"],
  ["/authors", "Great Minds"],
  ["/categories", "Categories"],
  ["/library", "My Library"],
]);
for (const c of data.categories) routes.set("/categories/" + c.id, c.name);
for (const a of data.authors) routes.set("/authors/" + a.id, a.name);
for (const q of data.quotations)
  routes.set("/wisdom/" + q.id, q.body.slice(0, 80));
for (const [path, title] of routes) {
  const html = renderToString(createElement(App, { data, path }));
  mkdirSync(out + path, { recursive: true });
  writeFileSync(
    out + path + "/index.html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll("&", "&amp;").replaceAll("<", "&lt;")} | Life Lesson Zero</title>
<link rel="icon" href="${base}/mark.svg">
<script>try{document.documentElement.dataset.theme=localStorage.theme||"light"}catch{}</script>
${assets.css.map((file: string) => '<link rel="stylesheet" href="' + base + "/" + file + '">').join("")}
</head><body><div id="root">${html}</div><script type="module" src="${base}/${assets.file}"></script></body></html>`,
  );
}
writeFileSync(out + "/.nojekyll", "");
