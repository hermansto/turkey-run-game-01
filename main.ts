// Turkey Run: Thanksgiving Escape — entry program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop browser
// loads offline (game/index.html and its ES modules, no library, no network request).
// This program copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library, so the judge can
// read the game. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Validation guard: refuse to write a dossier when game/ is empty, when
// game/index.html is over 1 MiB, when the screenshot count is not 3 or 4,
// or when any reachable file (index.html or a .js/.mjs module) names a network URL.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}
function listFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) found.push(...listFiles(path));
    else if (st.isFile()) found.push(path);
  }
  return found;
}

const gameDir = join(here, 'game');
const indexPath = join(gameDir, 'index.html');
if (!existsSync(indexPath)) fail('game/index.html is missing');
if (statSync(indexPath).size > 1048576) fail('game/index.html is over 1 MiB');
const gameFiles = listFiles(gameDir);
if (gameFiles.length === 0) fail('game/ is empty');
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')) : [];
if (shots.length < 3 || shots.length > 4) fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
const reachable = gameFiles.filter((f) => f.endsWith('.html') || f.endsWith('.js') || f.endsWith('.mjs'));
for (const file of reachable) {
  const text = readFileSync(file, 'utf8');
  if (/https?:\/\//i.test(text) || /\/\/(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}/.test(text)) fail(`network URL found in ${file}`);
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
console.log(`dossier written to ${join(out, 'dossier.json')} (${gameFiles.length} game files, ${shots.length} screenshots)`);
