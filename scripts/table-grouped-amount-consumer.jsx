import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/style.css";

const amounts = [1234.56, 2000.10, 4.40, 0, null, ""];
const invalid = ["12 34,56", "1 234.56", "01 234", "1 234 567", "1 234 EUR", null];
const modes = ["numbers", "narrow", "nbsp", "space", "negative", "invalid", "zero", "missing"];
const columns = [
  {key: "raw", label: "Code"},
  {key: "amount", label: "TTC", total: "sum", decimals: 2},
  {key: "average", label: "Moyenne", total: "avg", decimals: 2},
  {key: "count", label: "Renseignées", total: "count"},
];

function representation(mode, value, index) {
  if (mode === "missing") return index % 2 ? null : "";
  if (mode === "zero") return index === 0 ? 0 : null;
  if (mode === "invalid") return invalid[index];
  if (mode === "negative") return ["-1 234 567,89", "2 000,11", null, null, null, null][index];
  if (typeof value !== "number" || mode === "numbers") return value;
  const text = value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return text.replaceAll(" ", {narrow: " ", nbsp: " ", space: " "}[mode]);
}

function App() {
  const [mode, setMode] = useState("numbers");
  const data = amounts.map((value, index) => {
    const amount = representation(mode, value, index);
    return {raw: "1 234", amount, average: amount, count: amount};
  });
  return <main>
    {modes.map(key => <button key={key} onClick={() => setMode(key)}>{key}</button>)}
    {bpm.table({columns, data, valueGrouping: false})}
  </main>;
}
createRoot(document.getElementById("root")).render(<App />);
