import { mobile, pagesBase } from "./platform.ts";
export async function request(path: string, body?: unknown, key?: string) {
  if (pagesBase && path === "library")
    return (await import("../mobile/storage")).library(body);
  if (mobile && path === "library") return mobile.library(body);
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Library": "1",
            ...(key ? { Authorization: "Bearer " + key } : {}),
          },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed. Please try again.");
  return data;
}
