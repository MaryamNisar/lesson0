import { Preferences } from "@capacitor/preferences";
import type { Library } from "../src/types";
const key = "reader-v1";
type Change = { action: string; q: number; id: number; value?: string };
function update(l: Library, { action, q, id, value }: Change) {
  const text = value?.trim();
  switch (action) {
    case "save":
      l.favorites = [q, ...l.favorites.filter((x) => x !== q)];
      break;
    case "unsave":
      l.favorites = l.favorites.filter((x) => x !== q);
      break;
    case "read":
      l.history = [q, ...l.history.filter((x) => x !== q)].slice(0, 50);
      break;
    case "create":
      if (!text || l.collections.some((c) => c.name === text))
        throw Error("Enter a unique name");
      l.collections.push({ name: text, items: [], id: Date.now() });
      break;
    case "delete":
      l.collections = l.collections.filter((c) => c.id !== id);
      break;
    case "remove":
    case "collect": {
      const c = l.collections.find((c) => c.id === id);
      if (!c) throw Error("Collection not found");
      c.items = c.items.filter((x) => x !== q);
      if (action === "collect") c.items.push(q);
      break;
    }
    case "write":
      if (!text) throw Error("Enter a reflection");
      l.reflections.unshift({
        body: text,
        quotation: q,
        id: Date.now(),
        created: new Date().toISOString().replace("T", " ").slice(0, 19),
      });
      break;
    case "erase":
      l.reflections = l.reflections.filter((r) => r.id !== id);
      break;
    default:
      throw Error("Unknown operation");
  }
}
// Serialize writes even when the reader navigates during a save.
let queue = Promise.resolve();
export function library(change?: unknown) {
  const result = queue.then(async () => {
    const { value } = await Preferences.get({ key });
    const l: Library = value
      ? JSON.parse(value)
      : { favorites: [], history: [], collections: [], reflections: [] };
    if (change) {
      update(l, change as Change);
      await Preferences.set({ key, value: JSON.stringify(l) });
    }
    return l;
  });
  queue = result.then(
    () => {},
    () => {},
  );
  return result;
}
