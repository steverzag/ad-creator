#!/usr/bin/env node
/* ============================================================
   new.mjs — scaffold an ad folder from a template.

     pnpm new <type> <slug> [--brand acme] [--formats 1x1,9x16]

   <type> is one of: image | carousel | video | ugc

   This only lays down the skeleton. The interesting part — copy,
   layout, timing — is written by Claude into the generated files.
   ============================================================ */

import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { AD_TYPES, resolveFormat } from './lib/config.mjs';
import { loadBrand, brandToCss } from './lib/brand.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DEFAULT_FORMATS = {
  image: ['1x1', '4x5'],
  carousel: ['1x1'],
  video: ['9x16'],
  ugc: ['9x16'],
};

function parseArgs(argv) {
  const args = { positional: [], brand: null, formats: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--brand') args.brand = argv[++i];
    else if (a === '--formats') args.formats = argv[++i].split(',').map((s) => s.trim());
    else if (a.startsWith('--')) throw new Error(`Unknown flag: ${a}`);
    else args.positional.push(a);
  }
  return args;
}

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [type, rawSlug] = args.positional;

  if (!type || !rawSlug) {
    process.stdout.write(
      'Usage: pnpm new <image|carousel|video|ugc> <slug> [--brand name] [--formats 1x1,9x16]\n'
    );
    process.exit(1);
  }
  if (!AD_TYPES.includes(type)) {
    throw new Error(`Unknown type "${type}". Use one of: ${AD_TYPES.join(', ')}`);
  }

  const slug = slugify(rawSlug);
  const adDir = path.join(ROOT, 'ads', slug);
  if (existsSync(adDir)) {
    throw new Error(`ads/${slug} already exists — pick another slug or delete it first.`);
  }

  const templateDir = path.join(ROOT, 'templates', type);
  if (!existsSync(templateDir)) throw new Error(`No template for type "${type}"`);

  // Validate formats before writing anything.
  const formats = args.formats ?? DEFAULT_FORMATS[type];
  formats.forEach(resolveFormat);

  const brand = args.brand ? await loadBrand(args.brand) : null;

  await cp(templateDir, adDir, { recursive: true });
  await mkdir(path.join(adDir, 'assets'), { recursive: true });

  // Merge template defaults with the requested identity.
  const configPath = path.join(adDir, 'ad.config.json');
  const config = existsSync(configPath) ? JSON.parse(await readFile(configPath, 'utf8')) : {};
  Object.assign(config, { name: slug, type, brand: args.brand ?? null, formats });
  await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);

  await writeFile(
    path.join(adDir, 'brand.css'),
    brand
      ? brandToCss(brand)
      : '/* No brand selected. Apply one with:  pnpm brand ads/' +
          slug +
          ' <brand-name>\n   Until then the ad falls back to runtime defaults. */\n' +
          ':root {\n  --color-bg: #0e0f12;\n  --color-fg: #ffffff;\n  --color-accent: #4f46e5;\n  --color-on-accent: #ffffff;\n  --font-display: system-ui, sans-serif;\n  --font-body: system-ui, sans-serif;\n}\n'
  );

  const first = resolveFormat(formats[0]);
  process.stdout.write(
    `\n✓ ads/${slug}\n` +
      `  type     ${type}\n` +
      `  brand    ${args.brand ?? '(none)'}\n` +
      `  formats  ${formats.join(', ')}\n\n` +
      `  preview  pnpm dev  →  /ads/${slug}/index.html?w=${first.width}&h=${first.height}&ratio=${first.id}\n` +
      `  export   pnpm render ads/${slug}\n\n`
  );
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
