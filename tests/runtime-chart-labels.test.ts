import { describe, expect, it } from "vitest";
import { pointLabels, valueLabels } from "@/bpm/frontend/src/chartLabels";

const plain = (labels: { at: number; text: string }[]) =>
  labels.map(({ at, text }) => [Math.round(at), text.replace(/\s/g, " ")]);
const months = [
  { x: "2026-07-01", y: 106000 }, { x: "2026-08-01", y: 115300 }, { x: "2026-09-01", y: 125000 },
];

describe("repères de la courbe Python", () => {
  it("nomme les extrêmes et les mois face aux points tracés", () => {
    expect(plain(valueLabels(months, 240))).toEqual([[10, "125 000"], [230, "106 000"]]);
    expect(plain(pointLabels(months, 800))).toEqual([[10, "juil. 2026"], [400, "août 2026"], [790, "sept. 2026"]]);
  });

  it("étend l'échelle au repère et l'affiche de préférence à une valeur voisine", () => {
    expect(plain(valueLabels(months, 240, 150000))).toEqual([[10, "150 000"], [230, "106 000"]]);
    expect(plain(valueLabels(months, 240, 124500)).map(l => l[1])).toEqual(["124 500", "106 000"]);
  });

  it("garde le jour quand la série n'est pas mensuelle, et range les points", () => {
    const days = [{ x: "2026-07-15", y: 2 }, { x: "2026-07-01", y: 1 }];
    expect(plain(pointLabels(days, 400)).map(l => l[1])).toEqual(["01/07/2026", "15/07/2026"]);
  });

  it("ne superpose jamais deux libellés", () => {
    const uneven = [0, 1, 2, 3, 97, 98, 99, 100].map(x => ({ x, y: x }));
    for (const width of [120, 200, 320, 800]) {
      const at = pointLabels(uneven, width).map(l => l.at);
      at.slice(1).forEach((v, i) => expect(v - at[i]).toBeGreaterThanOrEqual(90));
    }
  });

  it("suit le tracé d'un point seul et d'une série plate", () => {
    expect(plain(valueLabels([{ x: 1, y: 5 }], 240))).toEqual([[120, "5"]]);
    expect(plain(pointLabels([{ x: 1, y: 5 }], 300))).toEqual([[150, "1"]]);
    expect(plain(valueLabels([{ x: 1, y: 5 }, { x: 2, y: 5 }], 240))).toEqual([[230, "5"]]);
  });

  it("garde l'abscisse d'une mesure manquante sans fausser l'échelle", () => {
    const gap = months.map((m, i) => (i === 1 ? { ...m, y: null } : m));
    expect(plain(valueLabels(gap, 240))).toEqual(plain(valueLabels(months, 240)));
    expect(plain(pointLabels(gap, 800))).toEqual(plain(pointLabels(months, 800)));
  });

  it("distingue des décimales proches", () => {
    expect(plain(valueLabels([{ x: 0, y: 1.001 }, { x: 1, y: 1.002 }], 240)).map(l => l[1])).toEqual(["1,002", "1,001"]);
  });
});
