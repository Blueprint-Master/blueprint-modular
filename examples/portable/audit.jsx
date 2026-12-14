import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { bpm } from "@blueprint-modular/core";
import { FIXTURES } from "./fixtures.ts";
window.keys = Object.keys(bpm).sort();
let root;
window.mount = (key) => {
  root?.unmount();
  const host = document.querySelector("#host");
  root = createRoot(host);
  flushSync(() => root.render(bpm[key](FIXTURES[key])));
};
