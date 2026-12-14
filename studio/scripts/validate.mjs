import spec from "../app.spec.json" with { type: "json" };
import { check } from "../src/check.js";
check(spec);
console.log("Spécification valide.");
