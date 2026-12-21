#!/usr/bin/env node
/**
 * Verrou hors ligne de la publication manuelle de @blueprint-modular/core.
 *
 * Le declencheur humain nomme exactement la version et le commit relus. Le
 * workflow checkout ce commit, puis ce script refuse toute divergence entre
 * l'intention, les sources et le lock npm. Aucune requete registre n'est faite
 * ici et ce script ne publie rien.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PACKAGE_NAME = "@blueprint-modular/core";
const FULL_SHA = /^[0-9a-f]{40}$/;
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

function fail(message) {
  throw new Error(message);
}

function json(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`${path}: JSON illisible (${error.message})`);
  }
}

export function verifyNpmCoreRelease({ root, expectedVersion, sourceCommit, actualCommit }) {
  if (!expectedVersion) fail("version attendue requise");
  if (!SEMVER.test(expectedVersion)) fail(`version attendue invalide: ${expectedVersion}`);
  if (!FULL_SHA.test(sourceCommit ?? "")) fail("commit source requis au format SHA-1 complet (40 hex)");
  if (!FULL_SHA.test(actualCommit ?? "")) fail("commit du checkout invalide (SHA-1 complet attendu)");
  if (sourceCommit !== actualCommit) fail(`commit demande ${sourceCommit} != checkout ${actualCommit}`);

  const packagePath = resolve(root, "packages/core/package.json");
  const lockPath = resolve(root, "packages/core/package-lock.json");
  const manifest = json(packagePath);
  const lock = json(lockPath);

  if (manifest.name !== PACKAGE_NAME) fail(`${packagePath}: paquet ${manifest.name ?? "absent"} != ${PACKAGE_NAME}`);
  if (manifest.version !== expectedVersion) {
    fail(`version demandee ${expectedVersion} != manifeste ${manifest.version ?? "absente"}`);
  }

  const lockRoot = lock.packages?.[""];
  const lockMatches =
    lock.name === PACKAGE_NAME &&
    lock.version === expectedVersion &&
    lockRoot?.name === PACKAGE_NAME &&
    lockRoot?.version === expectedVersion;
  if (!lockMatches) {
    fail(
      `${lockPath}: identite desynchronisee; attendu ${PACKAGE_NAME}@${expectedVersion} ` +
        `dans la racine et packages[\"\"]`,
    );
  }

  return { name: PACKAGE_NAME, version: expectedVersion, sourceCommit };
}

function main() {
  const args = process.argv.slice(2);
  let root = process.cwd();
  if (args[0] === "--root") {
    args.shift();
    root = resolve(args.shift() ?? "");
  }
  const [expectedVersion, sourceCommit, actualCommit] = args;
  try {
    const identity = verifyNpmCoreRelease({ root, expectedVersion, sourceCommit, actualCommit });
    console.log(`OK ${identity.name}@${identity.version} depuis ${identity.sourceCommit}`);
  } catch (error) {
    console.error(`ERREUR: ${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) main();
