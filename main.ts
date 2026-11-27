// HomeLedger entrypoint (program/v1): hands the site in.
// Copies app/ and screenshots/ from this repository into the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Runs under Node 22 with no install and no network. Standard library only.
// The output directory is taken from MAKEFUN_OUTPUT_DIR, or /output in the grader.

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function freshCopy(sourceDir, targetDir) {
  if (existsSync(targetDir)) rmSync(targetDir, { recursive: true, force: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

mkdirSync(outDir, { recursive: true });

const appSource = join(repoRoot, "app");
if (!existsSync(appSource)) throw new Error("app/ is missing from the repository");
freshCopy(appSource, join(outDir, "app"));

const shotsSource = join(repoRoot, "screenshots");
if (existsSync(shotsSource)) freshCopy(shotsSource, join(outDir, "screenshots"));

const dossierPath = join(outDir, "dossier.json");
if (existsSync(dossierPath)) rmSync(dossierPath, { force: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 3, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
writeFileSync(dossierPath, dossier);

const dossierBytes = Buffer.byteLength(dossier, "utf8");
if (dossierBytes > 1572864) throw new Error("dossier.json is over the 1.5 MiB cap: " + dossierBytes + " bytes");
console.log("HomeLedger handed in: app/ + screenshots/ copied, dossier.json (" + dossierBytes + " bytes) written to " + outDir);
