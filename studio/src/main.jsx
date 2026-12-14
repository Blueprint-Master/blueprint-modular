import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans/index.css";
import "./foundation.css";
import Workshop, { Showcase } from "./Workshop.jsx";
import "./work.css";
import logo from "./logo.js";
import seed from "../app.spec.json";
const icon = document.createElement("link");
icon.rel = "icon";
icon.href = logo;
document.head.append(icon);
const root = createRoot(document.getElementById("root"));
const query = new URLSearchParams(location.search);
if (query.has("showcase"))
  root.render(
    <Showcase name={query.get("showcase")} en={query.get("lang") === "en"} />,
  );
else if (location.hash === "#analyse" || seed.start === "screen") {
  import("./Studio.jsx").then(({ default: Studio }) => root.render(<Studio />));
} else root.render(<Workshop />);
window.addEventListener("hashchange", () => location.reload());
