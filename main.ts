// Neon Apex Drift v4 — submission entrypoint.
//
// Run it to hand the game in: it copies game/ and screenshots/ into the
// output directory and asks the vendor library to build the dossier the
// scorer grades from, so the entry can be judged from that directory
// alone.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory comes from MAKEFUN_OUTPUT_DIR first; without it,
// the grader's /output when that directory exists, else ./out for a
// local run. Node 22 runs this file as-is: standard library only,
// nothing to install, no network calls.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The bounty gate's own caps, as spelled out in the vendor library's
// header: dossier text, screenshot count/size, game file count/size.
const GATE_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// The repository root, derived from this file's location so the program
// works from any working directory.
const ROOT = dirname(fileURLToPath(import.meta.url));

// The three outputs this program owns. Clearing them first means a stale
// game, stale screenshots or a stale dossier from an earlier run can
// never leak into the hand-in; nothing else in the directory is touched.
const OWNED_OUTPUTS = ['game', 'screenshots', 'dossier.json'];

function pickOutputDir(): string {
  const envDir = (process.env.MAKEFUN_OUTPUT_DIR ?? '').trim();
  if (envDir !== '') return resolve(envDir);
  if (existsSync('/output') && statSync('/output').isDirectory()) return '/output';
  return resolve('./out');
}

function countFilesUnder(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const child = join(dir, entry.name);
    total += entry.isDirectory() ? countFilesUnder(child) : 1;
  }
  return total;
}

function wipeOwned(outDir: string): void {
  for (const name of OWNED_OUTPUTS) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
}

function main(): void {
  const outDir = pickOutputDir();
  const gameDir = join(ROOT, 'game');
  const shotsDir = join(ROOT, 'screenshots');

  if (!existsSync(gameDir)) throw new Error(`game/ missing beside main.ts: ${gameDir}`);
  if (!existsSync(shotsDir)) throw new Error(`screenshots/ missing beside main.ts: ${shotsDir}`);

  mkdirSync(outDir, { recursive: true });
  wipeOwned(outDir);

  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  const gameCount = countFilesUnder(join(outDir, 'game'));
  const shotCount = readdirSync(join(outDir, 'screenshots')).length;

  if (!existsSync(join(outDir, 'game', 'index.html'))) {
    throw new Error('game/index.html did not land in the output directory');
  }
  if (shotCount === 0) throw new Error('no screenshots landed in the output directory');

  const dossier = buildDossier(outDir, GATE_LIMITS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(`handed in: ${ROOT} -> ${outDir}`);
  console.log(`game/: ${gameCount} files, screenshots/: ${shotCount} files`);
  console.log(`dossier.json: ${dossier.length} bytes`);
}

try {
  main();
} catch (err) {
  console.error(`main.ts: ${(err as Error).message}`);
  process.exitCode = 1;
}
