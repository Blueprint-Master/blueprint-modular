import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Table } from "../components/bpm/Table";
import { Metric } from "../components/bpm/Metric";

test("malformed numeric options do not break a dashboard", () => {
  const options = { valueLocale: "fr_FR", valueDecimals: -1 };
  const metric = renderToStaticMarkup(<Metric label="Solde" value={12.25} {...options} />);
  const table = renderToStaticMarkup(<Table columns={[{key:"v",label:"Solde"}]}
    data={[{v:12.25},{v:Infinity},{v:NaN}]} {...options} />);
  expect(metric).toContain("12,25");
  expect(table).toContain("12,25");
  expect(table).not.toMatch(/Infinity|NaN/);
});

test("a removed sort column cannot reorder visible rows", () => {
  const html = renderToStaticMarkup(<Table columns={[{key:"name",label:"Nom"}]}
    defaultSortColumn="hidden" defaultSortDirection="asc"
    data={[{name:"Zulu",hidden:2},{name:"Alpha",hidden:1}]} />);
  expect(html).toMatch(/Zulu[\s\S]*Alpha/);
});
