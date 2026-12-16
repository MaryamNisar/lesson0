// Inject native capabilities only in the bundled mobile entry point.
import type { Library } from "./types";
export interface MobilePlatform {
  navigate: (url: string) => void;
  library: (change?: unknown) => Promise<Library>;
  share: (text: string, png?: string) => Promise<void>;
}
export let mobile: MobilePlatform | undefined;
export function installMobile(platform: MobilePlatform) {
  mobile = platform;
}
export function navigate(url: string) {
  if (mobile) mobile.navigate(url);
  else location.assign(publicUrl(url));
}

export let pagesBase = "";
export function usePages(base: string) {
  pagesBase = base;
}
export function publicUrl(url: string) {
  if (!pagesBase || !url.startsWith("/")) return url;
  const path = url.split(/[?#]/, 1)[0];
  const directory = path !== "/" && !path.includes(".");
  return pagesBase + (directory ? url.replace(path, path + "/") : url);
}
