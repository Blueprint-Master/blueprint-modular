import { describe, expect, it } from "vitest";
import { pointLabels, valueLabels } from "@/bpm/frontend/src/chartLabels";
import { formatNumber, tableColumns, textsFor } from "@/bpm/frontend/src/locale";

const plain = (text: string) => text.replace(/\s/g, " ");
const column = (key: string, values: unknown[], tag = "fr-FR") => {
  const [c] = tableColumns(values.map(v => ({ [key]: v })), tag);
  return { numeric: c.numeric, cells: values.map(v => plain(c.cell(v))) };
};

describe("langue et nombres de l'écran Python", () => {
  it("écrit les montants comme le reste de la page", () => {
    expect(column("amount", [48200, 9500.5, null])).toEqual({ numeric: true, cells: ["48 200", "9 500,5", ""] });
    expect(column("amount", [48200, 9500.5], "en-US").cells).toEqual(["48,200", "9,500.5"]);
  });

  it("laisse intacts les années, les identifiants et les textes", () => {
    expect(column("year", [2025, 2026]).cells).toEqual(["2025", "2026"]);
    for (const name of ["id", "order_id", "orderId", "zip", "zipCode", "code"]) {
      expect(column(name, [80000])).toEqual({ numeric: false, cells: ["80000"] });
    }
    expect(column("idle", [80000]).cells).toEqual(["80 000"]);
    expect(column("amount", ["48200", true])).toEqual({ numeric: false, cells: ["48200", "true"] });
  });

  it("garde tous les chiffres envoyés par le script", () => {
    expect(formatNumber(0.1, "en-US")).toBe("0.1");
    expect(formatNumber(-0.25, "fr-FR")).toBe("-0,25");
    expect(formatNumber(-1234567.891, "en-US")).toBe("-1,234,567.891");
    expect(formatNumber(1e-7, "en-US")).toBe("0.0000001");
    expect(formatNumber(9007199254740991, "en-US")).toBe("9,007,199,254,740,991");
  });

  it("nomme les mois et les jours en anglais, sans ordre ambigu", () => {
    const at = (...x: string[]) => pointLabels(x.map((d, y) => ({ x: d, y })), 400, "en-US").map(l => l.text);
    expect(at("2026-07-01", "2026-08-01")).toEqual(["Jul 2026", "Aug 2026"]);
    expect(at("2026-07-02", "2026-07-15")).toEqual(["Jul 02, 2026", "Jul 15, 2026"]);
    expect(valueLabels([{ x: 1, y: 106000 }, { x: 2, y: 125000 }], 240, undefined, "en-US").map(l => l.text)).toEqual(["125,000", "106,000"]);
  });

  it("traduit chaque texte", () => {
    const fr = textsFor("fr"), en = textsFor("en");
    for (const key of Object.keys(fr) as (keyof typeof fr)[]) expect(en[key], key).not.toBe(fr[key]);
  });
});
