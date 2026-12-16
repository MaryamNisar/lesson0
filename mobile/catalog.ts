import { writeFileSync } from "node:fs";
import { init } from "../db.ts";
// Package only public seed content, never an existing server database.
const store = init(":memory:");
writeFileSync("mobile/catalog.json", JSON.stringify(store.catalog()));
store.db.close();
