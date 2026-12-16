import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync } from "node:fs";
import { seed } from "./seed.ts";
import type { Catalog, Library } from "./src/types.ts";
export function init(path: string) {
  const db = new DatabaseSync(path);
  function transaction<T>(fn: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const value = fn();
      db.exec("COMMIT");
      return value;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  db.exec(readFileSync("schema.sql", "utf8"));
  if (!db.prepare("PRAGMA user_version").get()?.user_version)
    transaction(() => {
      seed(db);
      db.exec("PRAGMA user_version=1");
    });
  const all = (sql: string, ...args: SQLInputValue[]) =>
    db.prepare(sql).all(...args);
  const run = (sql: string, ...args: SQLInputValue[]) =>
    db.prepare(sql).run(...args);
  function catalog(): Catalog {
    return {
      today: new Date().toISOString().slice(0, 10),
      categories: all("SELECT * FROM categories ORDER BY position,id"),
      subcategories: all("SELECT * FROM subcategories ORDER BY id"),
      authors: all("SELECT * FROM authors ORDER BY name"),
      daily_wisdom: all("SELECT * FROM daily_wisdom ORDER BY date DESC"),
      quotations:
        all(`SELECT *, (SELECT count(*) FROM favorites WHERE quotation=q.id) popularity,
 (SELECT json_group_array(category) FROM quotation_categories WHERE quotation=q.id) categories,
 (SELECT json_group_array(topic) FROM quotation_topics WHERE quotation=q.id) topics FROM quotations q ORDER BY id`).map(
          (q) => ({
            ...q,
            categories: JSON.parse(String(q.categories)),
            topics: JSON.parse(String(q.topics)),
          }),
        ),
    } as unknown as Catalog;
  }
  function library(reader: string): Library {
    return {
      favorites: all(
        "SELECT quotation FROM favorites WHERE reader=? ORDER BY rowid DESC",
        reader,
      ).map((r) => r.quotation),
      collections: all(
        "SELECT id,name,(SELECT json_group_array(quotation) FROM collection_items WHERE collection=c.id) items FROM collections c WHERE reader=?",
        reader,
      ).map((c) => ({ ...c, items: JSON.parse(String(c.items)) })),
      reflections: all(
        "SELECT id,body,quotation,created FROM reflections WHERE reader=? ORDER BY id DESC",
        reader,
      ),
      history: all(
        "SELECT quotation FROM reading_history WHERE reader=? ORDER BY seen DESC LIMIT 50",
        reader,
      ).map((r) => r.quotation),
    } as unknown as Library;
  }
  function check(ok: unknown, msg = "Check the fields and try again.") {
    if (!ok) throw Error(msg);
  }
  function str(v: unknown) {
    check(typeof v === "string" && v.trim() && v.length <= 5000);
    return String(v).trim();
  }
  function change(reader: string, { action, id = 0, q = 0, value }: any) {
    return transaction(() => {
      run("INSERT OR IGNORE INTO readers VALUES(?)", reader);
      switch (action) {
        case "save":
          run("INSERT OR IGNORE INTO favorites VALUES(?,?)", reader, q);
          break;
        case "unsave":
          run(
            "DELETE FROM favorites WHERE reader=? AND quotation=?",
            reader,
            q,
          );
          break;
        case "create":
          run(
            "INSERT INTO collections(reader,name) VALUES(?,?)",
            reader,
            str(value),
          );
          break;
        case "delete":
          run("DELETE FROM collections WHERE reader=? AND id=?", reader, id);
          break;
        case "collect":
        case "remove":
          check(
            all(
              "SELECT id FROM collections WHERE reader=? AND id=?",
              reader,
              id,
            ).length,
          );
          run(
            action === "collect"
              ? "INSERT OR IGNORE INTO collection_items VALUES(?,?)"
              : "DELETE FROM collection_items WHERE collection=? AND quotation=?",
            id,
            q,
          );
          break;
        case "write":
          run(
            "INSERT INTO reflections(reader,quotation,body) VALUES(?,?,?)",
            reader,
            q,
            str(value),
          );
          break;
        case "erase":
          run("DELETE FROM reflections WHERE reader=? AND id=?", reader, id);
          break;
        case "read":
          run(
            "INSERT OR REPLACE INTO reading_history VALUES(?,?,?)",
            reader,
            q,
            Date.now(),
          );
          break;
        default:
          throw Error("Unknown action.");
      }
      return library(reader);
    });
  }
  const fields: Record<string, string[]> = {
    categories: ["name", "description", "art", "position"],
    subcategories: ["name", "category"],
    authors: [
      "name",
      "bio",
      "period",
      "country",
      "profession",
      "reference",
      "portrait",
    ],
    quotations: [
      "body",
      "author",
      "source",
      "url",
      "explanation",
      "practice",
      "question",
    ],
    daily_wisdom: ["date", "quotation"],
  };
  function admin({ table, id, data }: any) {
    return transaction(() => {
      check(typeof table === "string" && Object.hasOwn(fields, table));
      const keys = fields[table];
      if (id != null)
        check(
          Number.isSafeInteger(id) &&
            all("SELECT id FROM " + table + " WHERE id=?", id).length,
        );
      if (data === null) {
        check(
          id &&
            (table !== "quotations" ||
              all("SELECT id FROM quotations").length > 1),
          "Keep at least one quotation.",
        );
        run("DELETE FROM " + table + " WHERE id=?", id);
        return;
      }
      const args = keys.map((k) => {
        if (["category", "author", "quotation", "position"].includes(k)) {
          check(Number.isSafeInteger(Number(data[k])) && data[k] !== "");
          return Number(data[k]);
        }
        if (k === "portrait" && !data[k]) return "";
        const s = str(data[k]);
        if (["art", "portrait", "url", "reference"].includes(k))
          check(
            /^https:\/\/[^/]/.test(s) ||
              (["art", "portrait"].includes(k) && /^\/[\w.-]+$/.test(s)),
            "Use HTTPS or a local image path.",
          );
        if (k === "date")
          check(
            /^\d{4}-\d\d-\d\d$/.test(s) &&
              new Date(s).toISOString().slice(0, 10) === s,
          );
        if (k === "name") check(s.length < 150);
        return s;
      });
      if (id && table === "subcategories")
        check(
          !all(
            "SELECT 1 FROM quotation_topics WHERE topic=? AND quotation NOT IN (SELECT quotation FROM quotation_categories WHERE category=?)",
            id,
            Number(data.category),
          ).length,
          "Remove conflicting quotation assignments first.",
        );
      if (id)
        run(
          "UPDATE " +
            table +
            " SET " +
            keys.map((k) => k + "=?").join(",") +
            " WHERE id=?",
          ...args,
          id,
        );
      else
        id = Number(
          run(
            "INSERT INTO " +
              table +
              "(" +
              keys.join(",") +
              ") VALUES(" +
              keys.map(() => "?").join(",") +
              ")",
            ...args,
          ).lastInsertRowid,
        );
      if (table === "quotations") {
        check(
          Array.isArray(data.categories) &&
            data.categories.length &&
            Array.isArray(data.topics),
          "Choose at least one category.",
        );
        run("DELETE FROM quotation_categories WHERE quotation=?", id);
        run("DELETE FROM quotation_topics WHERE quotation=?", id);
        for (const c of data.categories)
          run("INSERT INTO quotation_categories VALUES(?,?)", id, c);
        for (const t of data.topics) {
          check(
            all(
              "SELECT 1 FROM subcategories WHERE id=? AND category IN (SELECT category FROM quotation_categories WHERE quotation=?)",
              t,
              id,
            ).length,
            "Choose the parent category for each topic.",
          );
          run("INSERT INTO quotation_topics VALUES(?,?)", id, t);
        }
      }
    });
  }
  return { db, catalog, library, change, admin };
}
