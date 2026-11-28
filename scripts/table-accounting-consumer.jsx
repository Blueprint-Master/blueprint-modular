import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/style.css";

const rows = [
  ["A", "Ouvert", "1 240,75"], ["B", "Clos", "1 200,50"],
  ["C", "Ouvert", "2 250,25"], ["D", "Ouvert", "0,00"], ["E", "Ouvert", "1 150,25"],
].map(([id, status, amount]) => ({ id, status, amount }));
const columns = [
  { key: "id", label: "Pièce" },
  { key: "status", label: "Statut", filterable: true },
  { key: "amount", label: "Coût", total: "sum", decimals: 2, context: { reference: 2000, direction: "lower_is_better" } },
];
function App() {
  const [count, setCount] = useState(4);
  return <main><button onClick={() => setCount(5)}>Ajouter</button>
    {bpm.table({ columns, data: rows.slice(0, count), valueGrouping: false })}</main>;
}
createRoot(document.getElementById("root")).render(<App />);
