import { createRoot } from "react-dom/client";
import { App } from "../src/App";
import { usePages } from "../src/platform";
import data from "../mobile/catalog.json";
import "../src/style.css";

const base = import.meta.env.BASE_URL;
usePages(base.slice(0, -1));
const path =
  "/" +
  location.pathname
    .slice(base.length)
    .replace(/(\/index\.html|index\.html|\/)$/, "");
data.today = new Date().toISOString().slice(0, 10);
createRoot(document.getElementById("root")!).render(
  <App path={path} data={data} />,
);
