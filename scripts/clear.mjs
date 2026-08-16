#!/usr/bin/env node
/* ============================================================
   clear.mjs — remove generated ads from ads/.

     pnpm clear             list what would go, then confirm
     pnpm clear --yes       delete without asking (for scripts / CI)
     pnpm clear --dry-run   list only, never delete

   Two kinds of directory are removed: real ads (they contain an
   ad.config.json) and empty leftovers (no files anywhere beneath them).
   A directory that holds files but isn't an ad — a stray folder of
   assets — is always left alone and reported, never swallowed.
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
  bytes === 0
    ? '0 KB'
    : bytes > 1e6
      ? `${(bytes / 1e6).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1e3))} KB`;

/**
 * Does this tree contain no files at all? Directories-only counts as empty —
 * an ad half-deleted by a failed run leaves behind its `assets/` and nothing
 * else, and that husk holds nothing worth protecting.
 */
async function isEmptyTree(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) return false;
    if (!(await isEmptyTree(path.join(dir, entry.name)))) return false;
  }
  return true;
}

/**
 * Delete a directory and prove it's gone.
 *
 * On Windows a handle held by OneDrive, an editor or the preview server makes
 * rm throw EBUSY/EPERM part-way through the walk — `force` only suppresses
 * ENOENT, so the tree is left half-deleted. Retrying is Node's documented
 * remedy; verifying afterwards is what stops a partial delete passing silently.
 *
 * @returns {Promise<string|null>} an error message, or null on success
 */
async function removeDir(dir) {
  try {
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch (err) {
    return err.message;
  }
  return existsSync(dir) ? 'still present after delete — something is holding a handle' : null;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!existsSync(ADS)) {
    process.stdout.write('Nothing to clear — ads/ does not exist.\n');
    return;
  }

  const entries = await readdir(ADS, { withFileTypes: true });
  const ads = [];
  const empties = [];
  const kept = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(ADS, entry.name);
    if (existsSync(path.join(dir, 'ad.config.json'))) {
      ads.push({ name: entry.name, dir, size: await dirSize(dir) });
    } else if (await isEmptyTree(dir)) {
      empties.push({ name: entry.name, dir, size: 0 });
    } else {
      kept.push(entry.name);
    }
  }

  const targets = [...ads, ...empties];

  if (!targets.length) {
    process.stdout.write('Nothing to clear — no ads in ads/.\n');
    if (kept.length) process.stdout.write(`  (left alone: ${kept.join(', ')})\n`);
    return;
  }

  const total = ads.reduce((sum, ad) => sum + ad.size, 0);

  if (ads.length) {
    process.stdout.write(`\n${ads.length} ad(s) in ads/ — ${human(total)}\n\n`);
    for (const ad of ads) {
      process.stdout.write(`  ${ad.name.padEnd(28)} ${human(ad.size).padStart(8)}\n`);
    }
  }
  if (empties.length) {
    process.stdout.write(`\n${empties.length} empty leftover(s) — nothing in them to lose:\n\n`);
    for (const dir of empties) {
      process.stdout.write(`  ${dir.name}\n`);
    }
  }
  if (kept.length) {
    process.stdout.write(`\n  not an ad, left alone: ${kept.join(', ')}\n`);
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
    const answer = await rl.question(`Delete all ${targets.length}? This cannot be undone. [y/N] `);
    rl.close();
    if (!/^y(es)?$/i.test(answer.trim())) {
      process.stdout.write('Cancelled.\n');
      return;
    }
  }

  // One stuck directory must not abandon the rest, so failures are collected
  // rather than thrown.
  const failed = [];
  let removed = 0;

  for (const target of targets) {
    const err = await removeDir(target.dir);
    if (err) {
      failed.push({ name: target.name, err });
      process.stdout.write(`  ✗ ${target.name} — ${err}\n`);
    } else {
      removed++;
      process.stdout.write(`  removed ${target.name}\n`);
    }
  }

  process.stdout.write(`\n✓ cleared ${removed} of ${targets.length}, freed ${human(total)}\n`);

  if (failed.length) {
    process.stderr.write(
      `\n✗ ${failed.length} could not be removed. Close anything using them — the preview\n` +
        `  server, an editor, a file manager — and run pnpm clear again.\n`
    );
    process.exit(1);
  }
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
