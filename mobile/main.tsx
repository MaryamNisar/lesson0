import { createRoot } from "react-dom/client";
import { App as Device } from "@capacitor/app";
import { Share } from "@capacitor/share";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Home, BookOpen, Users, Library, LayoutGrid } from "lucide-react";
import { App } from "../src/App";
import { installMobile } from "../src/platform";
import { library } from "./storage";
import data from "./catalog.json";
import "../src/style.css";
import "./mobile.css";

const root = createRoot(document.getElementById("root")!);
const tabs = [
  ["/", "Home", Home],
  ["/wisdom", "Wisdom", BookOpen],
  ["/categories", "Categories", LayoutGrid],
  ["/authors", "Minds", Users],
  ["/library", "Library", Library],
] as const;
function render() {
  const path = location.pathname;
  data.today = new Date().toISOString().slice(0, 10);
  root.render(
    <>
      <App key={location.href} path={path} data={data} />
      <nav aria-label="App navigation" className="dock">
        {tabs.map(([url, label, Icon]) => (
          <a
            key={url}
            href={url}
            aria-current={
              path === url || path.startsWith(url + "/") ? "page" : undefined
            }
          >
            <Icon size={22} />
            {label}
          </a>
        ))}
      </nav>
    </>,
  );
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
}
function navigate(url: string) {
  history.pushState({ depth: (history.state?.depth || 0) + 1 }, "", url);
  render();
}
installMobile({
  navigate,
  library,
  async share(text, png) {
    let uri: string | undefined;
    if (png) {
      const file = await Filesystem.writeFile({
        path: "life-lesson-zero.png",
        data: png.split(",")[1],
        directory: Directory.Cache,
      });
      uri = file.uri;
    }
    await Share.share({
      title: "Life Lesson Zero",
      text,
      files: uri ? [uri] : undefined,
    });
  },
});
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("a");
  if (!a || e.defaultPrevented) return;
  const url = a.getAttribute("href");
  if (url?.startsWith("/") && !url.startsWith("//")) {
    e.preventDefault();
    navigate(url);
  }
});
window.addEventListener("popstate", render);
Device.addListener("backButton", () => {
  const dialog = document.querySelector("dialog[open]");
  if (dialog) {
    dialog.dispatchEvent(new Event("cancel"));
    return;
  }
  if (history.state?.depth) history.back();
  else Device.minimizeApp();
});
Device.addListener("resume", () => {
  if (
    data.today !== new Date().toISOString().slice(0, 10) &&
    !document.querySelector("dialog[open],textarea")
  )
    render();
});
render();
