import React from "react";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Table, type TableColumn } from "../../../components/bpm/Table";
import { Comparison } from "../../../components/bpm/Comparison";
import { PivotTable } from "../../../components/bpm/PivotTable";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

afterEach(cleanup);
const cost = { reference: 10, direction: "lower_is_better" } as const;
const gain = { reference: 10, direction: "higher_is_better" } as const;
function texts(root: HTMLElement, selector: string) {
  return Array.from(root.querySelectorAll(selector), (el) => el.textContent);
}

describe("Table · une seule lecture pour le tri, la présentation et les agrégats", () => {
  const columns: TableColumn[] = [
    { key: "code", label: "Code" },
    { key: "amount", label: "TTC", total: "sum", decimals: 2 },
    { key: "avg", label: "Moyenne", total: "avg", decimals: 2 },
    { key: "count", label: "Nombre", total: "count" },
  ];
  const values = (amounts: unknown[]) =>
    amounts.map((amount, i) => ({ code: "1 234", id: i, amount, avg: amount, count: amount }));

  it.each([" ", "\u00a0", "\u202f"])(
    "reconnaît le groupement régulier %j sans altérer un identifiant",
    (space) => {
      const data = values(["2" + space + "001,10", "1" + space + "234,56", "4,40", 0, null, ""]);
      const { container } = render(<Table data={data} columns={columns} valueGrouping={false} />);
      expect(texts(container, "tbody tr td:first-child")).toEqual(Array(6).fill("1 234"));
      const amounts = () => texts(container, "tbody tr td:nth-child(2)");
      expect(amounts()).toEqual(["2001,10", "1234,56", "4,40", "0,00", "—", ""]);
      const head = container.querySelectorAll("th")[1];
      fireEvent.click(head);
      expect(amounts()).toEqual(["0,00", "4,40", "1234,56", "2001,10", "—", ""]);
      fireEvent.click(head);
      expect(amounts()).toEqual(["2001,10", "1234,56", "4,40", "0,00", "—", ""]);
      expect(texts(container, "tfoot td")).toEqual(["Total", "3240,06", "810,02", "4"]);
      expect(data[0].amount).toBe("2" + space + "001,10");
    },
  );

  it("n'invente aucun chiffre à partir d'une référence mal groupée ou d'un suffixe monétaire", () => {
    const invalid = ["12 34,56", "1 234.56", "01 234", "1 234\u202f567", "1 234 EUR", "001 B", "0x11"];
    const { container } = render(<Table data={values(invalid)} columns={columns} />);
    expect(texts(container, "tbody tr td:nth-child(2)")).toEqual(invalid);
    expect(texts(container, "tfoot td")).toEqual(["Total", "", "", "7"]);
  });

  it.each(["", " %"])("trie les décimales françaises %j au clavier, en préservant les ex æquo", (suffix) => {
    const data = values(["12,90", "12,05", "12,50", "2,75", "12,50"].map((s) => s + suffix));
    const { container } = render(<Table columns={columns} data={data} keyColumn="id" />);
    const head = container.querySelectorAll("th")[1];
    const amounts = () => texts(container, "tbody tr td:nth-child(2)");
    expect(head.tabIndex).toBe(0);
    fireEvent.keyDown(head, { key: "Enter" });
    expect(head.getAttribute("aria-sort")).toBe("ascending");
    expect(amounts()).toEqual(["2,75", "12,05", "12,50", "12,50", "12,90"]);
    fireEvent.keyDown(head, { key: " " });
    expect(head.getAttribute("aria-sort")).toBe("descending");
    expect(amounts()).toEqual(["12,90", "12,50", "12,50", "12,05", "2,75"]);
  });

  it("le tri ne peut changer ni la somme ni la moyenne, même en cas d'annulation numérique", () => {
    const { container } = render(<Table columns={columns} data={values([1e16, 1, -1e16])} />);
    for (let i = 0; i < 3; i++) {
      expect(texts(container, "tfoot td").slice(1)).toEqual(["1,00", "0,33", "3"]);
      fireEvent.click(container.querySelectorAll("th")[1]);
    }
  });

  it("conserve le signe de l'écart quelle que soit sa lecture métier", () => {
    const { container } = render(
      <Table
        data={[
          { a: "8,5", b: 8.5 },
          { a: null, b: 0 },
        ]}
        columns={[
          { key: "a", label: "Coût", context: cost },
          { key: "b", label: "Gain", context: gain },
        ]}
      />,
    );
    const cells = container.querySelectorAll("[data-judgment]");
    expect(cells).toHaveLength(3);
    expect(cells[0].getAttribute("title")).toBe("écart -1.5 vs repère 10");
    expect(cells[1].getAttribute("title")).toBe(cells[0].getAttribute("title"));
    expect(cells[0].getAttribute("data-judgment")).toBe("favorable");
    expect(cells[1].getAttribute("data-judgment")).toBe("unfavorable");
  });
});

describe("Comparison · orientation de chaque dimension", () => {
  it("réévalue le premier meilleur résultat au changement de contexte", () => {
    const items = [null, "-2", -2, 0, 4].map((v) => ({ cost: v, gain: v, raw: v }));
    const dimensions = ["cost", "gain", "raw"];
    const props = { items, dimensions };
    const contexts = { cost, gain };
    const { container, rerender } = render(<Comparison {...props} contexts={contexts} />);
    const best = () =>
      Array.from(container.querySelectorAll("tbody td"), (td, i) =>
        (td as HTMLElement).style.fontWeight === "700" ? i : null,
      ).filter((n) => n !== null);
    expect(best()).toEqual([5, 18, 19]);
    expect(container.querySelector("[data-judgment]")?.getAttribute("title")).toBe("écart -12 vs repère 10");
    rerender(<Comparison {...props} contexts={{ cost: gain, gain }} />);
    expect(best()).toEqual([17, 18, 19]);
    rerender(<Comparison {...props} contexts={contexts} highlightBest={false} />);
    expect(best()).toEqual([]);
  });

  it("ignore les valeurs infinies et rend le verdict anglais avec le contexte fourni", () => {
    const { container } = render(
      <BpmI18nProvider locale="en">
        <Comparison
          items={[{ v: Infinity }, { v: "1\u202f234,56" }]}
          dimensions={["v"]}
          contexts={{ v: cost }}
        />
      </BpmI18nProvider>,
    );
    const judged = container.querySelectorAll("[data-judgment]");
    expect(judged).toHaveLength(1);
    expect(judged[0].textContent).toBe("1\u202f234,56");
    expect(judged[0].getAttribute("title")).toContain("+1224.56");
  });
});

describe("PivotTable · absence, zéro et effectifs", () => {
  const props = { rowKey: "region", colKey: "item", valueKey: "amount" };
  const data = [
    { region: "Nord", item: "P", amount: null },
    { region: "Sud", item: "Q", amount: "-5,25" },
    { region: "Est", item: "R", amount: 0 },
  ];
  it.each(["min", "max", "avg"] as const)("%s sans observation et tri après les valeurs négatives", (agg) => {
    const { container } = render(<PivotTable {...props} data={data} agg={agg} />);
    const zero = agg === "avg" ? "0.00" : "0";
    expect(texts(container, "tbody tr:first-child td")).toEqual(["Nord", "—", "—", "—", "—"]);
    expect(texts(container, "tbody tr:nth-child(3) td")).toEqual(["Est", "—", "—", zero, zero]);
    expect(texts(container, "tbody tr:last-child td").slice(0, 4)).toEqual(["Total", "—", "-5.25", zero]);
    fireEvent.keyDown(container.querySelector("th")!, { key: "Enter" });
    expect(container.querySelector("th")!.getAttribute("aria-sort")).toBe("descending");
    expect(texts(container, "tbody tr td:first-child")).toEqual(["Est", "Sud", "Nord", "Total"]);
    fireEvent.keyDown(container.querySelectorAll("th")[1], { key: " " });
    expect(
      texts(container, "thead th")
        .slice(1, 4)
        .map((t) => t?.split(" ")[0]),
    ).toEqual(["R", "Q", "P"]);
  });
  it("compte les lignes, même sans montant, et maintient la somme à zéro du groupe vide", () => {
    const { container, rerender } = render(<PivotTable {...props} data={data} agg="count" />);
    expect(texts(container, "tbody tr:first-child td")).toEqual(["Nord", "1", "0", "0", "1"]);
    rerender(<PivotTable {...props} data={data} agg="sum" />);
    expect(texts(container, "tbody tr:first-child td")).toEqual(["Nord", "0", "0", "0", "0"]);
  });
  it("calcule la moyenne pondérée des observations et non des sous-totaux", () => {
    const rows = [...data, { region: "Est", item: "R", amount: "1 002,75" }];
    const { container } = render(<PivotTable {...props} data={rows} agg="avg" />);
    expect(texts(container, "tbody tr:last-child td:last-child")).toEqual(["332.50"]);
  });
  it("n'étale pas de grands groupes dans les arguments d'une fonction", () => {
    const rows = Array(150000).fill({ region: "Sud", item: "Q", amount: -1 });
    const { container } = render(<PivotTable {...props} data={rows} agg="min" />);
    expect(texts(container, "tbody tr:last-child td:last-child")).toEqual(["-1"]);
  });
});
