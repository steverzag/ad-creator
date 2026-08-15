#!/usr/bin/env node
/* sync-vendor.mjs — copy runtime libs out of node_modules so an ad folder
   depends only on files inside this repo. Run by `pnpm bootstrap`. */

import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR = path.join(ROOT, 'runtime', 'vendor');

const FILES = [['node_modules/gsap/dist/gsap.min.js', 'gsap.min.js']];

await mkdir(VENDOR, { recursive: true });

for (const [from, to] of FILES) {
  const src = path.join(ROOT, from);
  if (!existsSync(src)) {
    process.stderr.write(`✗ missing ${from} — run \`pnpm install\` first\n`);
    process.exit(1);
  }
  await copyFile(src, path.join(VENDOR, to));
  process.stdout.write(`✓ runtime/vendor/${to}\n`);
}
