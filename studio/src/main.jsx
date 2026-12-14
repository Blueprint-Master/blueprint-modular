import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans/index.css";
import Workshop from "./Workshop.jsx";
import "./work.css";
import logo from "./logo.js";
import seed from "../app.spec.json";
const icon = document.createElement("link");
icon.rel = "icon";
icon.href = logo;
document.head.append(icon);
const root = createRoot(document.getElementById("root"));
if (location.hash === "#donnees" || seed.start === "screen") {
  import("./Studio.jsx").then(({ default: Studio }) => root.render(<Studio />));
} else root.render(<Workshop />);
window.addEventListener("hashchange", () => location.reload());
