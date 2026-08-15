#!/usr/bin/env node
/* ============================================================
   clear.mjs — remove generated ads from ads/.

     pnpm clear             list what would go, then confirm
     pnpm clear --yes       delete without asking (for scripts / CI)
     pnpm clear --dry-run   list only, never delete

   Only directories containing an ad.config.json are touched. Anything
   else in ads/ is left alone and reported, so a stray folder of assets
   is never swallowed by a cleanup.
   ============================================================ */

import { readdir, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ADS = path.join(ROOT, 'ads');

function parseArgs(argv) {
  const args = { yes: false, dryRun: false };
  for (const a of argv) {
    if (a === '--yes' || a === '-y') args.yes = true;
    else if (a === '--dry-run' || a === '-n') args.dryRun = true;
    else throw new Error(`Unknown flag: ${a}`);
  }
  return args;
}

/** Recursive byte total, for showing what's about to be lost. */
async function dirSize(dir) {
  let total = 0;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += await dirSize(full);
    else total += (await stat(full)).size;
  }
  return total;
}

const human = (bytes) =>
  bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!existsSync(ADS)) {
    process.stdout.write('Nothing to clear — ads/ does not exist.\n');
    return;
  }

  const entries = await readdir(ADS, { withFileTypes: true });
  const ads = [];
  const skipped = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(ADS, entry.name);
    if (existsSync(path.join(dir, 'ad.config.json'))) {
      ads.push({ name: entry.name, dir, size: await dirSize(dir) });
    } else {
      skipped.push(entry.name);
    }
  }

  if (!ads.length) {
    process.stdout.write('Nothing to clear — no ads in ads/.\n');
    if (skipped.length) {
      process.stdout.write(`  (left alone: ${skipped.join(', ')})\n`);
    }
    return;
  }

  const total = ads.reduce((sum, ad) => sum + ad.size, 0);
  process.stdout.write(`\n${ads.length} ad(s) in ads/ — ${human(total)}\n\n`);
  for (const ad of ads) {
    process.stdout.write(`  ${ad.name.padEnd(28)} ${human(ad.size).padStart(8)}\n`);
  }
  if (skipped.length) {
    process.stdout.write(`\n  not an ad, left alone: ${skipped.join(', ')}\n`);
  }
  process.stdout.write('\n');

  if (args.dryRun) {
    process.stdout.write('Dry run — nothing deleted.\n');
    return;
  }

  if (!args.yes) {
    // Deleting is not reversible unless the ads were committed, so a
    // non-interactive shell must opt in explicitly rather than be prompted.
    if (!process.stdin.isTTY) {
      process.stderr.write('Refusing to delete without a TTY. Re-run with --yes.\n');
      process.exit(1);
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question(`Delete all ${ads.length}? This cannot be undone. [y/N] `);
    rl.close();
    if (!/^y(es)?$/i.test(answer.trim())) {
      process.stdout.write('Cancelled.\n');
      return;
    }
  }

  for (const ad of ads) {
    await rm(ad.dir, { recursive: true, force: true });
    process.stdout.write(`  removed ${ad.name}\n`);
  }
  process.stdout.write(`\n✓ cleared ${ads.length} ad(s), freed ${human(total)}\n`);
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
