import express from "express";
import { chromium } from "playwright";
import { once } from "node:events";
import assert from "node:assert/strict";
const server = express()
  .use("/lesson0", express.static("pages-dist"))
  .listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port + "/lesson0/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const errors = [];
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(base);
  await p.getByText("Explore Wisdom", { exact: true }).first().click();
  await p.getByLabel("Search quotations").fill("trust thyself");
  await p.locator("article>a").first().click();
  await p.locator(".lesson [aria-label=Save]").click();
  await p.locator(".lesson [aria-label=Unsave]").waitFor();
  await p.goto(base + "library/");
  await p
    .getByText(/Trust thyself/)
    .first()
    .waitFor();
  await p.goto(base + "categories/1/");
  await p.reload();
  await p.locator(".people a").first().click();
  await p.locator(".profile").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "GitHub Pages navigation, search, favorites and deep links passed.",
  );
} finally {
  await browser.close();
  server.close();
}
