import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + (process.env.PORT || 3081);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const go = async (path) => {
    const r = await p.goto(base + path);
    assert.equal(r.status(), 200);
    await p.waitForLoadState("load");
    assert.ok(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      path,
    );
  };
  const get = (s) => p.locator(s);
  const click = (s) => get(s).first().click();
  const shot = async (name) => {
    if (process.env.CAPTURES)
      await p.screenshot({ path: process.env.CAPTURES + "/" + name + ".jpg" });
  };
  await go("/");
  await get(".canvas canvas").waitFor();
  await p.waitForTimeout(750);
  await shot("light");
  const a = await get("canvas").screenshot();
  await p.waitForTimeout(450);
  assert.notDeepEqual(a, await get("canvas").screenshot());
  await click(".still");
  await get(".floating").waitFor();
  await p.waitForTimeout(600);
  await shot("turn");
  await click('[aria-label="Close quotation"]');
  await click('[aria-label="Dark theme"]');
  await p.waitForTimeout(700);
  await shot("dark");
  await click('[aria-label="Light theme"]');
  const body = await get("blockquote").innerText();
  await click('[aria-label="Next wisdom"]');
  assert.notEqual(await get("blockquote").innerText(), body);
  await click('[aria-label="Previous wisdom"]');
  assert.equal(await get("blockquote").innerText(), body);
  console.log("Scene, daily navigation and themes passed");
  for (const width of [320, 390, 768, 1024]) {
    await p.setViewportSize({ width, height: 920 });
    await go("/");
    await p.waitForTimeout(400);
    await shot("home" + width);
    if (width < 900) assert.equal(await get("canvas").count(), 0);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await click("[aria-label=Menu]");
  await click('nav a[href="/authors"]');
  await get(".people").waitFor();
  for (let i = 1; i <= 11; i++) {
    await go("/categories/" + i);
    assert.ok(await get("article").count());
    assert.ok(await get(".people a").count());
    await p.selectOption('select[aria-label="Author"]', { index: 1 });
    assert.match(await get("main>h3").innerText(), /^[1-9]/);
    await click('button:text("Reset")');
  }
  for (let i = 1; i <= 14; i++) {
    await go("/authors/" + i);
    assert.ok(await get("article").count());
  }
  console.log("11 categories, author filters and 14 author pages passed");
  await go("/categories/1");
  await p.selectOption('[aria-label="Subcategory"]', { label: "Stoicism" });
  assert.match(await get("main>h3").innerText(), /^2 /);
  await go("/wisdom");
  await get('[aria-label="Search quotations"]').fill("trust thyself");
  assert.equal(await get("article").count(), 1);
  await click("article>a");
  await get(".lesson").waitFor();
  await click('[aria-label="Save"]');
  await get('[aria-label="Unsave"]').waitFor();
  await click('button:text("Collect")');
  await get('[aria-label="New collection"]').fill("Shelf");
  await click('button:text("Create")');
  await click("dialog .pill");
  await get('dialog .pill:text("✓")').waitFor();
  await p.keyboard.press("Escape");
  await click('button:text("Reflect")');
  await get("textarea").fill("My private note");
  await click('button:text("Save reflection")');
  await get("text=Reflection saved to My Library").waitFor();
  await p.keyboard.press("Escape");
  await click('button:text("Share")');
  const download = p.waitForEvent("download");
  await click('button:text("Save image")');
  assert.equal((await download).suggestedFilename(), "life-lesson-zero.png");
  await go("/library");
  await get("article").waitFor();
  await click('button:text("Collections")');
  await get("article").waitFor();
  await click('button:text("Journal")');
  await get("text=My private note").waitFor();
  await click('button:text("History")');
  await get("article").waitFor();
  console.log(
    "Search, favorites, journal, history, collections and sharing passed",
  );
  await go("/admin");
  await get("input").fill(process.env.ADMIN_KEY || "test");
  await click('button:text("Unlock")');
  await get("form input").nth(0).fill("Browser test");
  await get("textarea").fill("Trial");
  await get("form input").nth(1).fill("/1.webp");
  await get("form input").nth(2).fill("99");
  await click('button:text("Save entry")');
  await get("text=Changes saved.").waitFor();
  await p.selectOption("select", { label: "Browser test" });
  await get("form input").nth(0).fill("Updated test");
  await click('button:text("Save entry")');
  await p.selectOption("select", { label: "Updated test" });
  p.once("dialog", (d) => d.accept());
  await click('button:text("Delete entry")');
  await p.waitForFunction(
    () => !document.body.textContent.includes("Updated test"),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 1280, height: 800 });
  await go("/");
  await p.waitForTimeout(600);
  assert.equal(await get("canvas").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Admin create, edit and delete, reduced motion and error checks passed",
  );
} finally {
  await browser.close();
}
