import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/style.css";

const items = [null, "-2", -2, 0, 4].map(value => ({ cost: value, gain: value, raw: value }));
const dimensions = ["cost", "gain", "raw"];

function Example() {
  const [lower, setLower] = useState(true);
  const [highlightBest, setHighlight] = useState(true);
  const contexts = {
    cost: { reference: 0, direction: lower ? "lower_is_better" : "higher_is_better" },
    gain: { reference: 0, direction: "higher_is_better" },
  };
  return <>
    <button onClick={() => setLower(!lower)}>Direction</button>
    <button onClick={() => setHighlight(!highlightBest)}>Surbrillance</button>
    {bpm.comparison({ items, dimensions, contexts, highlightBest })}
  </>;
}
createRoot(document.getElementById("root")).render(<Example />);
