// VOID TETHER — main.ts (my own hand-in program, Node 22, standard library only)
//
// What it does, in plain words: it takes the game in game/ and the four
// screenshots in screenshots/ from beside this file, copies both into the
// output folder, and writes the dossier there — the summary the judge reads.
// The dossier comes from the kit's own library (vendor/makefun-game.ts,
// unchanged), and it is written exactly as that library returns it: the
// bytes go straight to the file, never re-serialised, so the
// dossier the grader rebuilds is byte-identical to the one handed in.
//
// Where it runs: the grader runs `node /bot/main.ts` with cwd `/`, so every
// path is resolved from this file's own location (import.meta.url), never
// from the working directory. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Every file the program writes is mode 0644, set twice: once in the write
// call and once with an explicit chmod, because a umask can mask the first.

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// This file's own directory, and the output folder beside the grader's root.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The game and its screenshots, copied whole into the output folder.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The dossier, written exactly as buildDossier returns it.
const dossierPath = join(out, 'dossier.json');
try {
  const bytes = buildDossier(out, caps);
  writeFileSync(dossierPath, bytes, { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
} catch (err) {
  if (err instanceof DossierError) {
    // The dossier is refused: say why, plainly, and stop with a failure.
    // The grader keeps a run's output, so a local run is where this is read.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
