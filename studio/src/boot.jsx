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
if (document.querySelector("link[rel=manifest]") && /^https?:$/.test(location.protocol)) {
  const unavailable = () => {
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = p.lang === "en"
      ? "Offline access unavailable. Check the connection and use HTTPS or localhost."
      : "Accès hors ligne indisponible. Vérifiez la connexion et utilisez HTTPS ou localhost.";
    document.body.prepend(status);
  };
  if (window.isSecureContext && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").then((registration) => {
      const worker = registration.installing;
      if (!worker) return;
      const check = () => {
        if (worker.state === "redundant" && !registration.active) unavailable();
      };
      worker.addEventListener("statechange", check);
      check();
    }).catch(unavailable);
  } else unavailable();
}
