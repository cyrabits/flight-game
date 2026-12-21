// Sunrise Harbour Bakery — entry program (Node 22+, standard library only).
//
// The game is a single self-contained page at game/index.html: two
// hand-drawn canvas pictures of a seaside bakery, five levels from
// dawn to lantern dusk, no network requests and no build step.
//
// This program hands the entry in. It copies game/ and screenshots/
// from beside this file into the output directory and writes
// dossier.json there with the vendored make.fun library, using the
// same caps the scorer applies so the dossier matches byte for byte.
//
// Local check, outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps }
  from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* Copy the playable game and its screenshots exactly as they sit in
   the repository; nothing is generated or transformed on the way. */
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'),
         { recursive: true });
}

/* The scorer's caps: text_max_bytes shapes the dossier bytes, the
   rest refuse an entry the scorer would refuse anyway (more than
   four screenshots, one over 256 KiB, an oversized game tree). */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
