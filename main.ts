// Sunpatch Garden — the entrypoint the grader runs (Node 22, stdlib only).
// It copies game/ and screenshots/ into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// The run is deterministic: same files in, same bytes out, every time.

import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

if (outDir === repoRoot || outDir === path.parse(outDir).root) {
  throw new Error(`Refusing to use ${outDir} as the output directory.`);
}

const gameDir = path.join(repoRoot, "game");
const shotsDir = path.join(repoRoot, "screenshots");
if (!fs.existsSync(path.join(gameDir, "index.html"))) {
  throw new Error(`No game/index.html under ${repoRoot}.`);
}
if (!fs.existsSync(shotsDir)) {
  throw new Error(`No screenshots/ under ${repoRoot}.`);
}

// Start from a clean output directory so stale files can never leak in.
// /output is a root-owned mount point: never remove it itself, only the
// entries inside it (the grader starts it empty, but stale runs may reuse it).
for (const entry of fs.readdirSync(outDir)) {
  fs.rmSync(path.join(outDir, entry), { recursive: true, force: true });
}
fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(gameDir, path.join(outDir, "game"), { recursive: true });
fs.cpSync(shotsDir, path.join(outDir, "screenshots"), { recursive: true });

// The dossier is built from the copied tree, exactly as the gate rebuilds it.
const dossier = await buildDossier(outDir, { text_max_bytes: 163840 });
const dossierPath = path.join(outDir, "dossier.json");
fs.writeFileSync(dossierPath, dossier);

// Fail loudly instead of handing in an entry the gate would refuse:
// 3-4 screenshots, each at most 256 KiB, index.html at most 1 MiB,
// and the dossier itself at most 1.5 MiB.
const shotFiles = fs.readdirSync(path.join(outDir, "screenshots"));
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`Expected 3-4 screenshots, found ${shotFiles.length}.`);
}
for (const shot of shotFiles) {
  const bytes = fs.statSync(path.join(outDir, "screenshots", shot)).size;
  if (bytes > 256 * 1024) throw new Error(`Screenshot ${shot} is ${bytes} bytes, over the 256 KiB cap.`);
}
const indexBytes = fs.statSync(path.join(outDir, "game", "index.html")).size;
if (indexBytes > 1024 * 1024) throw new Error(`game/index.html is ${indexBytes} bytes, over the 1 MiB cap.`);
if (dossier.byteLength > 1536 * 1024) {
  throw new Error(`dossier.json is ${dossier.byteLength} bytes, over the 1.5 MiB cap.`);
}

const gameFiles = fs.readdirSync(path.join(outDir, "game"), { recursive: true });
console.log(`Sunpatch Garden handed in: ${gameFiles.length} game entries, ${shotFiles.length} screenshots.`);
console.log(`dossier.json: ${dossier.byteLength} bytes at ${dossierPath}`);
