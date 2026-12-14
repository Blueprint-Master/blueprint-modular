import React from "react";
import { createRoot } from "react-dom/client";
import { Product } from "./Product.jsx";
const p = JSON.parse(document.getElementById("spec").textContent);
const key = "modular-" + p.id + "-";
const store = {
  get: (k) => localStorage.getItem(key + k),
  put: (k, v) => localStorage.setItem(key + k, v),
};
createRoot(document.getElementById("product")).render(
  <Product p={p} store={store} />,
);
if (
  "serviceWorker" in navigator &&
  location.protocol === "https:" &&
  document.querySelector("link[rel=manifest]")
)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
