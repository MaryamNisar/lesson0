import { useState } from "react";
import type { Catalog } from "./types";
import { request } from "./api";
const forms = {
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
    "categories",
    "topics",
  ],
  daily_wisdom: ["date", "quotation"],
};
type Table = keyof typeof forms;
const labels: Record<string, string> = {
  url: "Source URL",
  source: "Source title and reference",
  reference: "Biography URL",
  portrait: "Portrait URL (optional)",
  position: "Position (lowest first)",
  art: "Artwork URL or local path",
  topics: "Subcategories",
  daily_wisdom: "Daily wisdom",
};
export default function Admin({
  d,
  update,
}: {
  d: Catalog;
  update: (d: Catalog) => void;
}) {
  const [key, K] = useState(""),
    [access, A] = useState(false),
    [msg, M] = useState(""),
    [table, T] = useState<Table>("categories"),
    [item, I] = useState<any>({});
  async function send(body: object) {
    try {
      update(await request("admin", body, key));
      A(true);
      I({});
      M(access ? "Changes saved." : "");
    } catch (e) {
      M((e as Error).message);
    }
  }
  function field(k: string) {
    const set = (v: any) => {
        const next = { ...item, [k]: v };
        if (k === "categories")
          next.topics = (item.topics || []).filter((id: number) =>
            d.subcategories.some((s) => s.id === id && v.includes(s.category)),
          );
        I(next);
      },
      value = item[k] ?? "";
    const options =
      k === "category"
        ? d.categories
        : k === "quotation"
          ? d.quotations
          : k === "author"
            ? d.authors
            : null;
    const props = {
      required: k !== "portrait",
      value,
      onChange: (e: any) => set(e.target.value),
    };
    if (k === "categories" || k === "topics")
      return (
        <fieldset key={k}>
          <legend>{labels[k] || k}</legend>
          {(k === "categories"
            ? d.categories
            : d.subcategories.filter((s) =>
                item.categories?.includes(s.category),
              )
          ).map((c) => (
            <label key={c.id}>
              <input
                type="checkbox"
                checked={!!value.includes(c.id)}
                onChange={(e) =>
                  set(
                    e.target.checked
                      ? [...value, c.id]
                      : value.filter((n: number) => n !== c.id),
                  )
                }
              />
              {c.name}
            </label>
          ))}
        </fieldset>
      );
    return (
      <label key={k}>
        {labels[k] || k}
        {options ? (
          <select {...props}>
            <option value="">Choose…</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {"name" in o ? o.name : o.body}
              </option>
            ))}
          </select>
        ) : [
            "description",
            "bio",
            "body",
            "practice",
            "explanation",
            "question",
          ].includes(k) ? (
          <textarea {...props} />
        ) : (
          <input
            {...props}
            type={k === "date" ? "date" : k === "position" ? "number" : "text"}
          />
        )}
      </label>
    );
  }
  return (
    <div className="admin">
      <div className="line">
        <h1>Administration</h1>
        {access && (
          <button
            onClick={() => {
              A(false);
              K("");
              I({});
              M("");
            }}
          >
            Lock
          </button>
        )}
      </div>
      {!access ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send({});
          }}
        >
          <input
            type="password"
            aria-label="Admin key"
            placeholder="Admin key"
            required
            value={key}
            onChange={(e) => K(e.target.value)}
          />
          <button className="btn primary">Unlock</button>
        </form>
      ) : (
        <>
          <div className="row">
            {(Object.keys(forms) as Table[]).map((t) => (
              <button
                key={t}
                className={"pill " + (table === t ? "primary" : "")}
                onClick={() => {
                  T(t);
                  I({});
                  M("");
                }}
              >
                {labels[t] || t}
              </button>
            ))}
          </div>
          <select
            aria-label="Select entry"
            value={item.id || ""}
            onChange={(e) => {
              I(d[table].find((x) => x.id === +e.target.value) || {});
              M("");
            }}
          >
            <option value="">+ New entry</option>
            {d[table].map((o) => (
              <option key={o.id} value={o.id}>
                {"date" in o
                  ? o.date
                  : "body" in o
                    ? o.body
                    : ("category" in o
                        ? d.categories.find((c) => c.id === o.category)?.name +
                          " / "
                        : "") + o.name}
              </option>
            ))}
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send({ table, id: item.id, data: { topics: [], ...item } });
            }}
          >
            {forms[table].map(field)}
            {table === "categories" && (
              <div className="row">
                {d.categories.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => I({ ...item, art: c.art })}
                  >
                    <img src={c.art} width="60" alt={c.name} />
                  </button>
                ))}
              </div>
            )}
            <div className="row">
              <button className="btn primary">Save entry</button>
              {item.id && (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    confirm("Permanently delete this entry?") &&
                    send({ table, id: item.id, data: null })
                  }
                >
                  Delete entry
                </button>
              )}
            </div>
          </form>
        </>
      )}
      <p role="status">{msg}</p>
    </div>
  );
}
