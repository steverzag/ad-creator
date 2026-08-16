#!/usr/bin/env node
/* apply-brand.mjs — recompile an ad's brand.css from a brand profile.

     pnpm brand ads/my-ad acme     assign brand "acme" to one ad
     pnpm brand --all              recompile every ad from its own brand
     pnpm brand --all acme         recompile only the ads using "acme"

   Use it to re-skin an existing ad, or to pick up edits to the brand
   JSON without regenerating the ad. Nothing else recompiles brand.css —
   `pnpm render` deliberately doesn't, so it doesn't mutate source. */

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { loadBrand, brandToCss } from './lib/brand.mjs';
import { findAdDirs } from './lib/config.mjs';

const USAGE =
  'Usage: pnpm brand <ad-dir> <brand-name>   |   pnpm brand --all [brand-name]\n';

/** Compile one ad's brand.css and point its config at that brand. */
async function applyTo(dir, brandName) {
  const configPath = path.join(dir, 'ad.config.json');
  if (!existsSync(configPath)) throw new Error(`No ad.config.json in ${dir}`);

  const brand = await loadBrand(brandName);
  await writeFile(path.join(dir, 'brand.css'), brandToCss(brand));

  const config = JSON.parse(await readFile(configPath, 'utf8'));
  config.brand = brandName;
  await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);
}

/** The brand an ad already uses, or null if it has none. */
async function brandOf(dir) {
  const config = JSON.parse(await readFile(path.join(dir, 'ad.config.json'), 'utf8'));
  return config.brand ?? null;
}

async function main() {
  const argv = process.argv.slice(2);
  const all = argv.includes('--all');
  const positional = argv.filter((a) => !a.startsWith('--'));

  if (all) {
    // With a name, only the ads on that brand. Without, each ad's own brand —
    // which is what you want after editing several profiles at once.
    const [only = null] = positional;
    if (only) await loadBrand(only); // fail fast on a typo, before writing

    const dirs = await findAdDirs();
    let done = 0;
    let skipped = 0;

    for (const dir of dirs) {
      const name = await brandOf(dir);
      if (!name || (only && name !== only)) {
        skipped++;
        continue;
      }
      await applyTo(dir, name);
      process.stdout.write(`  ✓ ${path.basename(dir)}  →  ${name}\n`);
      done++;
    }

    const scope = only ? `brand "${only}"` : 'their own brands';
    process.stdout.write(
      done
        ? `\n✓ recompiled ${done} ad(s) from ${scope}${skipped ? `, skipped ${skipped}` : ''}\n`
        : `\nNo ads use ${scope}.\n`
    );
    return;
  }

  const [adDir, brandName] = positional;
  if (!adDir || !brandName) {
    process.stdout.write(USAGE);
    process.exit(1);
  }

  const dir = path.resolve(adDir);
  await applyTo(dir, brandName);
  process.stdout.write(`✓ ${path.basename(dir)} now uses brand "${brandName}"\n`);
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
