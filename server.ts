import express from "express";
import { readFileSync } from "node:fs";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { App } from "./src/App.tsx";
import { init } from "./db.ts";
const store = init(process.env.DB_PATH || "library.sqlite");
const app = express();
app.disable("x-powered-by");
const asset = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"))[
  "src/client.tsx"
];
app.use((req, res, next) => {
  res
    .set("X-Content-Type-Options", "nosniff")
    .set("X-Frame-Options", "DENY")
    .set("Referrer-Policy", "no-referrer");
  next();
});
app.use(express.static("dist", { dotfiles: "deny" }));
app.use(express.json({ limit: "64kb" }));
const hash = (s: string) => createHash("sha256").update(s).digest();
app.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  if (
    req.method === "POST" &&
    (!req.is("application/json") ||
      req.get("X-Library") !== "1" ||
      req.get("sec-fetch-site") === "cross-site")
  )
    return res.sendStatus(403);
  let token = req.headers.cookie?.match(
    /(?:^|; *)llz=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  if (!token) {
    token = randomBytes(32).toString("hex");
    res.cookie("llz", token, {
      httpOnly: true,
      secure: req.secure || req.get("x-forwarded-proto") === "https",
      sameSite: "lax",
      maxAge: 31536000000,
    });
  }
  res.locals.reader = hash(token).toString("hex");
  next();
});
app.get("/api/library", (_, res) => res.json(store.library(res.locals.reader)));
app.post("/api/library", (req, res) =>
  res.json(store.change(res.locals.reader, req.body)),
);
app.post("/api/admin", (req, res) => {
  const key = process.env.ADMIN_KEY;
  if (
    !key ||
    !timingSafeEqual(
      hash(key),
      hash(String(req.get("Authorization") || "").slice(7)),
    )
  )
    return res
      .status(403)
      .json({ error: "Invalid key or administration is disabled." });
  if (req.body.table) store.admin(req.body);
  res.json(store.catalog());
});
app.get(/.*/, (req, res) => {
  const data = store.catalog(),
    path = req.path;
  const id = Number(path.split("/")[2]);
  const entity = /^\/categories\/\d+$/.test(path)
    ? data.categories.find((c) => c.id === id)
    : /^\/authors\/\d+$/.test(path)
      ? data.authors.find((a) => a.id === id)
      : /^\/wisdom\/\d+$/.test(path)
        ? data.quotations.find((q) => q.id === id)
        : null;
  const page: Record<string, string> = {
    "/": "Digital Wisdom Library",
    "/authors": "Great Minds",
    "/categories": "Categories",
    "/wisdom": "Explore Wisdom",
    "/library": "My Library",
    "/admin": "Administration",
  };
  const title = entity
    ? "name" in entity
      ? entity.name
      : entity.body.slice(0, 80)
    : page[path];
  const description = entity
    ? "bio" in entity
      ? entity.bio
      : "description" in entity
        ? entity.description
        : entity.body
    : "Explore timeless wisdom, discover meaningful thoughts, and learn lessons from great minds across generations.";
  const esc = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const props = {
    data,
    path: title ? path : "/404",
    handoff: process.env.PRIVATE_HANDOFF === "1",
  };
  const html = renderToString(createElement(App, props));
  res
    .status(title ? 200 : 404)
    .send(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title || "Not found")} | Life Lesson Zero</title><meta name="description" content="${esc(description)}"><link rel="icon" href="/mark.svg"><script>try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}</script>${asset.css.map((s: string) => '<link rel="stylesheet" href="/' + s + '">').join("")}</head><body><div id="root">${html}</div><script id="data" type="application/json">${JSON.stringify(props).replaceAll("<", "\\u003c")}</script><script type="module" src="/${asset.file}"></script></body></html>`,
    );
});
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const m = err.message;
    res
      .status(400)
      .json({
        error: m.includes("FOREIGN KEY")
          ? "This entry has linked records. Remove those links first."
          : m.includes("UNIQUE")
            ? "That entry already exists."
            : m.startsWith("SQLITE")
              ? "Unable to save changes."
              : m.slice(0, 140),
      });
  },
);
app.listen(Number(process.env.PORT || 3000), "0.0.0.0", () =>
  console.log("Library ready"),
);
