// SECOND HELPING - Name the Chef's Swap Before the Critic Bites.
// 48 courses (6 menus x 8) / 384 swaps (8 per course) / 16 swap kinds /
// 144 recipe cards. Entry program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier, exactly as the bounty requires.
// Node 22 standard library only; no build step, no network.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

for (const name of ['game', 'screenshots']) {
  const src = join(here, name);
  if (!existsSync(src)) {
    throw new Error(`missing ${name}/ next to main.ts`);
  }
  cpSync(src, join(outDir, name), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(
  `SECOND HELPING handed in: 48 courses / 384 swaps / 16 kinds / 144 cards, ` +
  `game/ + screenshots/ + dossier.json -> ${outDir}`,
);
