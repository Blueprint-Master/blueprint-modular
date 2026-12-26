// Build real exports with stable storage keys for cross-version tests.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { block, blank, sample } from "../src/engine.js";
import { archive, produce } from "../src/pack.js";
import { assets } from "./assets.mjs";

const data = assets();
for (const target of ["site", "app", "desktop", "extension"]) {
  const en = target === "desktop";
  const project = blank(target, sample(target, en));
  project.name = en ? "Project notebook" : "Carnet de projet";
  project.id = "local-" + target;
  project.pages[0].name = en ? "Notebook" : "Carnet";
  project.pages[0].blocks = [
    block("heading", { over: "", title: project.name }, "head"),
    block("notes", en ? { title: "Notes", action: "Add" } : {}, "notes"),
    block("tasks", en ? { title: "Tasks", lines: "Check\nReview" } : {}, "tasks"),
    block("ledger", en ? { title: "Expenses", action: "Save" } : {}, "ledger"),
    block("form", { title: en ? "Meeting" : "Réunion", lines: en ? "Subject\nRoom" : "Objet\nSalle", action: en ? "Save" : "Enregistrer" }, "form"),
    block("settings", en ? { title: "Display" } : {}, "settings"),
  ];
  if (target === "extension") {
    project.pages[0].blocks.push(block("metric", {
      title: "Production", value: "2000 | 36,25\n1000 | 70", unit: "kg",
      direction: "higher_is_better", reference: "30–50",
    }, "metric"));
  }
  const folder = join(process.argv[2], target);
  mkdirSync(folder, { recursive: true });
  const files = produce(project, target, data);
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(join(folder, name, ".."), { recursive: true });
    writeFileSync(join(folder, name), content);
  }
  writeFileSync(join(folder, "export.zip"), archive(files));
  writeFileSync(join(folder, "standalone.html"), produce(project, "html", data));
}
