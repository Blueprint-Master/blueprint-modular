import React from "react";
import { createRoot } from "react-dom/client";
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/style.css";

const data = [8, 10, 12, null].map(value => ({ cost: value, gain: value, raw: value }));
const columns = [
  { key: "cost", label: "Coût", context: { reference: 10, direction: "lower_is_better" } },
  { key: "gain", label: "Gain", context: { reference: 10, direction: "higher_is_better" } },
  { key: "raw", label: "Sans repère" },
];

createRoot(document.getElementById("root")).render(bpm.table({ data, columns }));
