#!/usr/bin/env node
/* apply-brand.mjs — recompile an ad's brand.css from a brand profile.

     pnpm brand ads/my-ad acme

   Use it to re-skin an existing ad, or to pick up edits to the brand
   JSON without regenerating the ad. */

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { loadBrand, brandToCss } from './lib/brand.mjs';

const [adDir, brandName] = process.argv.slice(2);

if (!adDir || !brandName) {
  process.stdout.write('Usage: pnpm brand <ad-dir> <brand-name>\n');
  process.exit(1);
}

const dir = path.resolve(adDir);
const configPath = path.join(dir, 'ad.config.json');
if (!existsSync(configPath)) {
  process.stderr.write(`✗ No ad.config.json in ${dir}\n`);
  process.exit(1);
}

const brand = await loadBrand(brandName);
await writeFile(path.join(dir, 'brand.css'), brandToCss(brand));

const config = JSON.parse(await readFile(configPath, 'utf8'));
config.brand = brandName;
await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);

process.stdout.write(`✓ ${path.basename(dir)} now uses brand "${brandName}"\n`);
