import { test } from "node:test";
import assert from "node:assert/strict";
import { init } from "../db.ts";
test("Starter catalog and foreign keys", () => {
  const s = init(":memory:"),
    d = s.catalog();
  assert.equal(d.categories.length, 11);
  assert.equal(d.subcategories.length, 92);
  assert.equal(d.quotations.length, 20);
  for (const c of d.categories)
    assert.ok(
      d.quotations.filter((q) => q.categories.includes(c.id)).length > 1,
    );
  for (const a of d.authors)
    assert.ok(d.quotations.some((q) => q.author === a.id));
  assert.deepEqual(s.db.prepare("PRAGMA foreign_key_check").all(), []);
  s.db.close();
});
test("Reader isolation and deletion guards", () => {
  const s = init(":memory:");
  for (const action of ["save", "read", "create", "write", "collect"])
    s.change("a", { action, id: 1, q: 1, value: "private" });
  assert.equal(s.library("a").reflections.length, 1);
  assert.deepEqual(s.library("a").collections[0].items, [1]);
  assert.deepEqual(s.library("b"), {
    collections: [],
    reflections: [],
    favorites: [],
    history: [],
  });
  assert.throws(() => s.change("b", { action: "collect", q: 2, id: 1 }));
  s.change("b", { action: "erase", id: 1 });
  assert.equal(s.library("a").reflections.length, 1);
  assert.throws(() => s.admin({ table: "quotations", id: 1, data: null }));
  assert.equal(s.catalog().quotations[0].popularity, 1);
  s.db.close();
});
test("Atomic edits, ordering, protected relations and daily overrides", () => {
  const s = init(":memory:"),
    d = s.catalog(),
    table = "categories";
  s.admin({ table, data: { ...d.categories[0], name: "New", position: 0 } });
  const c = s.catalog().categories[0];
  assert.equal(c.name, "New");
  s.admin({ table, data: { ...c, name: "Changed" }, id: c.id });
  assert.equal(s.catalog().categories[0].name, "Changed");
  s.admin({ table, id: c.id, data: null });
  assert.throws(() => s.admin({ table, id: 1, data: null }));
  const q = d.quotations[0];
  assert.throws(() =>
    s.admin({
      table: "quotations",
      id: q.id,
      data: { ...q, body: "replacement", categories: [4] },
    }),
  );
  assert.deepEqual(s.catalog().quotations[0], q);
  s.admin({ table: "daily_wisdom", data: { date: d.today, quotation: q.id } });
  assert.equal(s.catalog().daily_wisdom[0].quotation, q.id);
  assert.throws(() =>
    s.admin({ table: "authors; DROP TABLE quotations", id: 1, data: null }),
  );
  s.db.close();
});
test("Editorial workflow from author and topic through a scheduled quotation", () => {
  const s = init(":memory:"),
    d = s.catalog();
  const edit = (table: string, data: any, id?: number) =>
    s.admin({ table, id, data });
  edit("authors", { ...d.authors[0], name: "Test author", portrait: "" });
  const a = s.catalog().authors.find((a) => a.name === "Test author")!;
  edit("subcategories", { category: 1, name: "Test topic" });
  const t = s.catalog().subcategories.at(-1)!;
  edit("quotations", {
    ...d.quotations[0],
    body: "Test entry",
    author: a.id,
    categories: [1, 2],
    topics: [t.id],
  });
  const q = s.catalog().quotations.at(-1)!;
  assert.equal(q.author, a.id);
  assert.deepEqual(q.topics, [t.id]);
  edit("daily_wisdom", { quotation: q.id, date: d.today });
  assert.throws(() => edit("quotations", null, q.id));
  assert.throws(() =>
    edit("subcategories", { name: t.name, category: 4 }, t.id),
  );
  edit("daily_wisdom", null, s.catalog().daily_wisdom[0].id);
  edit("quotations", null, q.id);
  edit("subcategories", null, t.id);
  edit("authors", null, a.id);
  assert.deepEqual(s.catalog(), d);
  s.db.close();
});
