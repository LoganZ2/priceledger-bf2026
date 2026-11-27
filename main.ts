// PriceLedger hand-in entrypoint for Node 22 (standard library only).
// Copies the static app/ bundle and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output)
// and generates a deterministic dossier.json using the unmodified make.fun frontend helper.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyDirectoryClean(src: string, dest: string): void {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  mkdirSync(dest, { recursive: true });
  if (existsSync(src)) {
    cpSync(src, dest, { recursive: true });
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyDirectoryClean(join(ROOT_DIR, 'app'), join(OUTPUT_DIR, 'app'));
copyDirectoryClean(join(ROOT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

const dossierPayload = buildDossier(OUTPUT_DIR, DOSSIER_LIMITS);
writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierPayload);
