import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const studio = resolve(new URL("..", import.meta.url).pathname);
const repository = resolve(studio, "..");
const core = join(repository, "packages/core");
const temporary = mkdtempSync(join(tmpdir(), "modular-studio-core-"));
const packaged = join(temporary, "package");

function removeCommonJs(directory) {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) removeCommonJs(path);
    else if (name.endsWith(".js")) rmSync(path);
  }
}

try {
  for (const name of ["package.json", "dist", "bin", "USAGE.md", "OBJECTS.md", "LICENSE", "NOTICE"])
    cpSync(join(core, name), join(packaged, name), { recursive: true });
  rmSync(join(packaged, "dist/assets/objects"), { recursive: true, force: true });
  // Studio est exclusivement ESM. Les doubles CommonJS et les actifs lourds
  // d'objets restent dans le paquet Core complet, mais pas dans ce verrou privé.
  removeCommonJs(join(packaged, "dist"));
  const tar = execFileSync("tar", [
    "--sort=name", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner",
    "--format=gnu", "-cf", "-", "package",
  ], { cwd: temporary, maxBuffer: 64 * 1024 * 1024 });
  const archive = gzipSync(tar, { level: 9, mtime: 0 });
  const destination = join(studio, "vendor/core.tgz");
  writeFileSync(destination, archive);
  const lockPath = join(studio, "package-lock.json");
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const entry = lock.packages["node_modules/@blueprint-modular/core"];
  entry.version = JSON.parse(readFileSync(join(core, "package.json"), "utf8")).version;
  entry.integrity = "sha512-" + createHash("sha512").update(archive).digest("base64");
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + "\n");
  console.log(JSON.stringify({ bytes: archive.length, sha256: createHash("sha256").update(archive).digest("hex") }));
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
