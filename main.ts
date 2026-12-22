// LAST CARRIAGE — entrypoint for the make.fun escape-room bounty.
//
// The game itself is the static page in game/ (one self-contained index.html,
// no network, no libraries). This program hands the entry in: it copies game/
// and screenshots/ next to the output directory and writes dossier.json there
// with the vendored make.fun library, which is the summary the judge reads.
//
// Local run (stands in for the grader's /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it by opening game/index.html in any browser.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(entryDir, 'screenshots'))) {
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps for this competition: dossier text budget, at most four
// screenshots of at most 256 KiB each, and generous game-tree limits that a
// single HTML file comes nowhere near.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  // One line of proof for the local run: size plus where it landed.
  console.log(`LAST CARRIAGE dossier.json written (${dossier.length} bytes) to ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused: ${err.message}`);
  process.exitCode = 1;
}
