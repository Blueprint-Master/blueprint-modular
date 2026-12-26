import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { applications, previewLabel } from "../src/applications.js";
import { showcases, exercise, exerciseId } from "../src/showcases.js";

test("Each public product has its own description and neutral exercise", () => {
  assert.equal(showcases.length, 35);
  assert.equal(new Set(showcases.map(exerciseId)).size, 35);
  assert.deepEqual(Object.keys(applications).sort(), showcases.map(x => x.id).sort());
  for (const s of showcases) {
    const p = applications[s.id];
    assert.ok(p.summary && p.description && p.fr && p.en);
    if (p.url) assert.equal(new URL(p.url).protocol, "https:");
    for (const [field, suffix] of [["image", "view"], ["icon", "icon"]]) {
      if (p[field]) {
        assert.equal(p[field], "/product-previews/" + s.id + "-" + suffix + ".webp");
        assert.match(p[field + "Version"], /^\d+(?:\.\d+)+(?:-[a-zA-Z0-9.-]+)?$/);
        assert.ok(existsSync(new URL("../../public" + p[field], import.meta.url)), s.id + " " + field);
      } else {
        assert.equal(p[field + "Version"], null);
      }
    }
    // The Studio web editor and the Android launcher have separate releases.
    if (p.image && p.icon && s.id !== "modular") assert.equal(p.imageVersion, p.iconVersion);
    assert.equal(Boolean(p.imageKind), Boolean(p.image));
    assert.equal(Boolean(p.iconKind), Boolean(p.icon));
    assert.ok([null, "delivered", "embedded-html", "web-build", "local-server"].includes(p.imageKind));
    assert.ok([null, "delivered", "launcher", "signature"].includes(p.iconKind));
    if (p.newerBuildKnown) assert.equal(p.imageKind, "embedded-html");
    assert.equal(s.plan.title, s.fr);
    assert.deepEqual(exercise(s).plan, s.plan);
    assert.match(exerciseId(s), /^exercise-\d{2}$/);
    assert.equal(exercise(s).name, s.fr);
    assert.notEqual(s.name, s.plan.title);
    for (const { name } of showcases) assert.ok(!JSON.stringify(s.plan).includes(name), name);
  }
  assert.equal(Object.values(applications).filter(p => p.image).length, 29);
  assert.equal(Object.values(applications).filter(p => p.icon).length, 34);
  assert.doesNotMatch(JSON.stringify(applications), /drive\.google|github\.com|chatgpt\.com|\.(apk|zip|aab)\b/i);
  assert.doesNotMatch(JSON.stringify(showcases.map(exercise)), /https?:|product-previews|data:image|\.apk\b|\.zip\b/i);
});

test("Export is allowlisted even when a product gains extra fields", () => {
  const s = showcases[0];
  const sample = { ...s, name: "Restricted", source: "private",
    plan: { ...s.plan, image: "art", title: "Restricted" } };
  assert.deepEqual(exercise(sample), exercise(s));
});

test("Public assets match the gallery; obsolete unreferenced images are absent", () => {
  const folder = new URL("../../public/product-previews/", import.meta.url);
  const files = readdirSync(folder).filter(n => n.endsWith(".webp")).sort();
  const referenced = Object.values(applications).flatMap(p =>
    [p.icon, p.image].filter(Boolean).map(path => path.split("/").at(-1))).sort();
  assert.deepEqual(files, referenced);
  for (const path of files) {
    const bytes = readFileSync(new URL(path, folder));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
  assert.ok(existsSync(new URL("RIGHTS.md", folder)));
});


test("Preview labels distinguish delivered, embedded and local-server captures in both languages", () => {
  assert.match(previewLabel(applications.kizanami), /HTML embarqué.*1\.9\.2.*plus récente/);
  assert.match(previewLabel(applications.kizanami, true), /Embedded HTML.*1\.9\.2.*Newer build/);
  assert.match(previewLabel(applications.hadanami), /Capture de livraison/);
  assert.match(previewLabel(applications.beauparleur, true), /Local server screenshot 0\.2\.0/);
  assert.equal(applications.beauparleur.iconKind, "signature");
  assert.equal(applications.amiens.image, null);
  assert.equal(applications.amiens.icon, null);
});

test("Nidovino uses the verified web build without implying an Android capture", () => {
  const product = applications.nidovino;
  assert.equal(product.image, "/product-previews/nidovino-view.webp");
  assert.equal(product.iconVersion, "2.0.3");
  assert.equal(previewLabel(product), "Rendu web hors ligne 2.0.3");
  assert.equal(previewLabel(product, true), "Offline web build 2.0.3");
  const bytes = readFileSync(new URL("../../public" + product.image, import.meta.url));
  assert.equal(bytes.toString("ascii", 12, 16), "VP8 ");
  assert.equal(bytes.readUInt32LE(16) + 20 + (bytes.readUInt32LE(16) % 2), bytes.length);
  assert.equal(bytes.readUInt16LE(26) & 0x3fff, 222);
  assert.equal(bytes.readUInt16LE(28) & 0x3fff, 480);
});

test("Studio shows an actual web build separately from the launcher", () => {
  const product = applications.modular;
  assert.equal(product.iconKind, "launcher");
  assert.equal(product.iconVersion, "1.0.4");
  assert.equal(product.imageKind, "local-server");
  assert.equal(previewLabel(product), "Capture du serveur local 2.5.0-bc7e36b");
  assert.equal(previewLabel(product, true), "Local server screenshot 2.5.0-bc7e36b");
  const bytes = readFileSync(new URL("../../public" + product.image, import.meta.url));
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  const size = bytes.readUInt32LE(16);
  assert.equal(20 + size + size % 2, bytes.length);
  assert.equal(bytes.readUInt16LE(26) & 0x3fff, 222);
  assert.equal(bytes.readUInt16LE(28) & 0x3fff, 480);
});

test("Ticadence labels the delivered embedded interface and signals the later trial", () => {
  const product = applications.ticadence;
  assert.equal(product.image, "/product-previews/ticadence-view.webp");
  assert.equal(product.iconVersion, "1.0.0");
  assert.equal(previewLabel(product), "HTML embarqué · hors ligne 1.0.0 · Version plus récente signalée");
  assert.equal(previewLabel(product, true), "Embedded HTML · offline 1.0.0 · Newer build reported");
  const bytes = readFileSync(new URL("../../public" + product.image, import.meta.url));
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  const size = bytes.readUInt32LE(16);
  assert.equal(20 + size + (size % 2), bytes.length);
  assert.equal(bytes.readUInt16LE(26) & 0x3fff, 222);
  assert.equal(bytes.readUInt16LE(28) & 0x3fff, 480);
});

test("Mémomaki shows the current verified embedded HTML and launcher in both languages", () => {
  const product = applications.memomaki;
  assert.equal(product.iconVersion, "2.18.5");
  assert.equal(product.iconKind, "launcher");
  assert.equal(previewLabel(product), "HTML embarqué · hors ligne 2.18.5");
  assert.equal(previewLabel(product, true), "Embedded HTML · offline 2.18.5");
  for (const [file, width, height] of [[product.icon, 88, 88], [product.image, 222, 480]]) {
    const bytes = readFileSync(new URL("../../public" + file, import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
    const size = bytes.readUInt32LE(16);
    assert.equal(20 + size + size % 2, bytes.length);
    assert.equal(bytes.readUInt16LE(26) & 0x3fff, width);
    assert.equal(bytes.readUInt16LE(28) & 0x3fff, height);
  }
});

test("Mojinobi identifies the archived Android build and launcher in both languages", () => {
  const product = applications.mojinobi;
  assert.equal(product.iconVersion, "2.16.0");
  assert.equal(product.iconKind, "launcher");
  assert.equal(previewLabel(product), "HTML embarqué · hors ligne 2.16.0");
  assert.equal(previewLabel(product, true), "Embedded HTML · offline 2.16.0");
  for (const [file, width, height] of [[product.icon, 88, 88], [product.image, 222, 480]]) {
    const bytes = readFileSync(new URL("../../public" + file, import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
    const size = bytes.readUInt32LE(16);
    assert.equal(20 + size + size % 2, bytes.length);
    assert.equal(bytes.readUInt16LE(26) & 0x3fff, width);
    assert.equal(bytes.readUInt16LE(28) & 0x3fff, height);
  }
});
