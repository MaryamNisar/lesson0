import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { chromium } from "playwright";

const server = express()
  .use(express.static("mobile-dist"))
  .listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (!r.url().startsWith(url + "/") || r.url().includes("/api/"))
      errors.push(r.url());
  });
  p.setDefaultTimeout(4500);
  const click = (selector) => p.locator(selector).first().click();
  await p.goto(url);
  await p.locator(".dock").waitFor();
  assert.equal(await p.locator("canvas").count(), 0);
  if (process.env.CAPTURES)
    await p.screenshot({ path: process.env.CAPTURES + "/app.png" });
  await click('.dock a[href="/categories"]');
  await click(".tile");
  await click("article>a");
  await click('[aria-label="Save"]');
  await p.locator('[aria-label="Unsave"]').waitFor();
  await click('button:text("Collect")');
  await p.getByLabel("New collection").fill("Weekend");
  await click('button:text("Create")');
  await click("dialog .pill");
  await p.locator('dialog .pill:text("✓")').waitFor();
  await click('[aria-label="Close"]');
  await click('button:text("Reflect")');
  await p.locator("textarea").fill("Writing offline");
  await click('button:text("Save reflection")');
  await p.getByText("Reflection saved to My Library").waitFor();
  await click('[aria-label="Close"]');
  await p.goto(url);
  await click('.dock a[href="/library"]');
  await p.locator("article").waitFor();
  await click('button:text("Journal")');
  await p.getByText("Writing offline").waitFor();
  await click('button:text("Collections")');
  await p.locator("article").waitFor();
  await click('button:text("History")');
  await p.locator("article").waitFor();
  await click('.dock a[href="/authors"]');
  await click(".people a");
  await p.locator(".profile").waitFor();
  await p.goBack();
  await p.locator(".people").waitFor();
  await click('.dock a[href="/wisdom"]');
  await p.getByLabel("Search quotations").fill("trust thyself");
  assert.equal(await p.locator("article").count(), 1);
  assert.deepEqual(errors, []);
  console.log(
    "Mobile reader passed with local assets only, including persisted library and back navigation.",
  );
} finally {
  await browser.close();
  server.close();
}
