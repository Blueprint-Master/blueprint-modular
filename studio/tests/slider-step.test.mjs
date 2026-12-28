import test from "node:test";
import assert from "node:assert/strict";
import { sliderStep } from "../src/essentials.js";

test("local slider keeps the historical increment for integer values and bounds", () => {
  assert.equal(sliderStep(24, 64), 1);
  assert.equal(sliderStep(1e2, 1e3), 1);
});

test("local slider grid fits both the current value and the upper bound", () => {
  assert.equal(sliderStep(1.25, 2.5), 0.01);
  assert.equal(sliderStep(2, 2.5), 0.1);
  assert.equal(sliderStep(0, 0.05), 0.01);
  assert.equal(sliderStep(2.5e-3, 1e-2), 0.0001);
  assert.equal(sliderStep(3.2e-7, 7e-6), 1e-8);
  assert.equal(sliderStep(Number.MIN_VALUE, 1e-320), Number.MIN_VALUE);
});
