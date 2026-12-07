// The Lantern Keeper's Last Night — hand-in program (Node 22, stdlib only).
//
// It hands the game in: it copies this repository's game/ and screenshots/
// into the output directory and writes dossier.json there, the summary the
// judge reads, using the kit's vendored dossier library.
//
// Run it locally the same way the grader does, with MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader rules this program obeys on purpose: /output is a mount the
// program must never remove, rename or chmod — only the entries inside it
// are cleared. Every file it leaves behind is mode 0644 and every
// directory 0755, set explicitly, never left to the umask. The two runs
// the grader makes must write identical bytes, so nothing here reads the
// clock, the network or a random value.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: the dossier's text budget, the
// screenshot count and size, and game/'s file count, bytes and path cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearInside(dir: string): void {
  // Clear only the entries inside dir, never dir itself. A copied
  // directory can be read-only, so make it writable before removing it.
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = lstatSync(path);
    if (st.isDirectory()) {
      chmodSync(path, 0o755);
      rmSync(path, { recursive: true, force: true });
    } else {
      rmSync(path, { force: true });
    }
  }
}

function setModes(dir: string): void {
  // Every file 0644, every directory 0755, set explicitly.
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      setModes(path);
      chmodSync(path, 0o755);
    } else {
      chmodSync(path, 0o644);
    }
  }
}

mkdirSync(out, { recursive: true });
clearInside(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (process.exitCode !== 1) {
  chmodSync(join(out, 'dossier.json'), 0o644);
  setModes(join(out, 'game'));
  setModes(join(out, 'screenshots'));
}
