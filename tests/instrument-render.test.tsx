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

test("Maker can sort by an undisplayed date without exposing the field", () => {
  const data = [
    {name:"Zulu", date:"2026-12-28"},
    {name:"Missing", date:null},
    {name:"Alpha", date:"2026-12-27"},
    {name:"Bravo", date:"2026-12-27"},
  ];
  const render = (key: string, direction: "asc" | "desc") => renderToStaticMarkup(
    <Table columns={[{key:"name",label:"Nom"}]} data={data}
      defaultSortColumn={key} defaultSortDirection={direction} />
  );
  const ascending = render("date","asc");
  expect(ascending).toMatch(/Alpha[\s\S]*Bravo[\s\S]*Zulu[\s\S]*Missing/);
  expect(ascending).not.toContain("2026-12-");
  expect(render("date","desc")).toMatch(/Zulu[\s\S]*Alpha[\s\S]*Bravo[\s\S]*Missing/);
  expect(render("absent","asc")).toMatch(/Zulu[\s\S]*Missing[\s\S]*Alpha[\s\S]*Bravo/);
  expect(data.map(row => row.name)).toEqual(["Zulu","Missing","Alpha","Bravo"]);
});
