import test from "node:test";
import assert from "node:assert/strict";
import { compose } from "../src/planner.js";

const plan = (key, fields) => compose({
  target: "site", title: "Test", components: [{ name: "bpm." + key, fields }],
});
test("cycle fractions are explicit and use the selected hemisphere", () => {
  for (const value of ["0", "0,25", "0.5", "1.00"]) plan("moonPhase", { value, body: "south" });
  for (const value of ["", "0x1", "1.1", "1.0000000000000001", "-0.01", "25%", "today"])
    assert.throws(() => plan("moonPhase", { value }));
  assert.throws(() => plan("moonPhase", { body: "auto" }));
});
test("only ringed objects take tilt and the tint must be one literal", () => {
  plan("celestialBody", { value: "90", body: "ringed", lines: "#00ae99" });
  for (const fields of [{ body: "moon", value: "2" }, { value: "91" }, { lines: "#fff" },
    { lines: "url(example)" }, { body: "auto" }, { lines: "#335577\n#222222" }])
    assert.throws(() => plan("celestialBody", fields));
});
test("scene names and positions are unambiguous and bounded", () => {
  const a = "Étoile|star|0|0|0|#ffaa77";
  plan("celestialScene", { lines: a + "\nHalo|planet|80|0|0|#FFFFFF" });
  for (const lines of [a + "\ne\u0301toile|moon|10|0|0|#ffffff", a + "\nB|moon|0,0|-0|0|#ffffff",
    "A|star|60|60|0|#000000", "A|star|0|NaN|0|#ffffff", "A|star|0|0|0",
    "A|star|0|0|0|red", "A|comet|0|0|0|#998877", "A|planet||0|0|#abcdef",
    Array.from({length:13}, (_,i) => i+"|star|"+i+"|0|0|#ffffff").join("\n")])
    assert.throws(() => plan("celestialScene", { lines }));
});
