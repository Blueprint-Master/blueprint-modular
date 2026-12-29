import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Intent } from "../studio/src/Intent.jsx";

test("the intent card only offers an insert when no service is required", () => {
  const search = (q: string) => renderToStaticMarkup(
    <Intent q={q} target="extension" set={() => {}} add={() => {}} insert={() => {}} />,
  );
  const missing = search("bpm.map sans tuiles mais afficher le trafic en direct");
  expect(missing).toContain("Intégration React requise");
  expect(missing).toContain("bpm.map");
  expect(missing).not.toContain("<button");
  const local = search("bpm.map sans tuiles ni réseau");
  expect(local).toContain("Prêt à ajouter");
  expect(local).toContain("<button>Ajouter</button>");
});
