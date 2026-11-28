// Turkey Run: Thanksgiving Escape — entry program, revision 1 (second writing).
// Node 22, standard library only. The entry is the static game in game/:
// plain files a desktop browser loads offline (game/index.html plus its
// classic <script> files, no library, no network request at all).
//
// Running it copies game/ and screenshots/ from next to this file into
// /output (or MAKEFUN_OUTPUT_DIR when set, for local runs) and writes
// /output/dossier.json through the vendored make.fun library, so the judge
// can read the game and its screenshots:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Revision 1 changes vs the submitted entry: the cover screenshot is now a
// full-HUD gameplay frame (see shots.json), and the falling knife in the
// play shot no longer crosses the ESCAPE progress label (shots.js), with a
// dark chip behind that label in render.js so it stays readable.
// Nothing else about the game changed.
//
// Validation guard: refuse to write a dossier when game/ is empty, when
// game/index.html is missing or over 1 MiB, when screenshots/ does not hold
// 3 or 4 images, when any screenshot is not a PNG or is over 256 KiB (the
// dossier cap), or when any file reachable from index.html (an .html page
// or a .js/.mjs script) names a network URL.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SCREENSHOT_BYTES = 262144;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function collect(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const st = statSync(path);
    if (st.isDirectory()) found.push(...collect(path));
    else if (st.isFile()) found.push(path);
  }
  return found;
}

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const indexPath = join(gameDir, 'index.html');

if (!existsSync(indexPath)) fail('game/index.html is missing');
if (statSync(indexPath).size > 1048576) fail('game/index.html is over 1 MiB');

const gameFiles = collect(gameDir);
if (gameFiles.length === 0) fail('game/ is empty');

const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}
for (const name of shots) {
  if (!name.toLowerCase().endsWith('.png')) fail(`screenshot ${name} is not a PNG`);
  const size = statSync(join(shotsDir, name)).size;
  if (size > MAX_SCREENSHOT_BYTES) {
    fail(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
  }
}

const reachable = gameFiles.filter((f) => f.endsWith('.html') || f.endsWith('.js') || f.endsWith('.mjs'));
for (const file of reachable) {
  const text = readFileSync(file, 'utf8');
  if (/https?:\/\//i.test(text) || /\/\/(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}/.test(text)) {
    fail(`network URL found in ${file}`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
const shotSizes = shots.map((n) => `${n}=${statSync(join(shotsDir, n)).size}B`).join(' ');
console.log(`dossier written to ${join(out, 'dossier.json')} (${gameFiles.length} game files, ${shots.length} screenshots: ${shotSizes})`);
