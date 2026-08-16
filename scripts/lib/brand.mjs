import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const BRANDS_DIR = path.join(ROOT, 'brands');

/**
 * A brand is a JSON file in brands/. It is compiled to a plain CSS file
 * inside each ad folder, so an ad stays a static, self-contained page
 * that opens over file:// with no fetch and no build step.
 */
export async function loadBrand(name) {
  if (!name) return null;
  const file = path.join(BRANDS_DIR, `${name}.json`);
  if (!existsSync(file)) {
    throw new Error(`No brand "${name}" — expected ${file}`);
  }
  const brand = JSON.parse(await readFile(file, 'utf8'));
  brand.id = name;
  return brand;
}

const FALLBACK_DISPLAY =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

/**
 * Compile a brand into CSS custom properties plus any @font-face rules.
 * @param {object} brand parsed brand JSON
 * @param {string} assetPrefix path from the ad folder to font files
 */
export function brandToCss(brand, assetPrefix = '../../brands/assets') {
  if (!brand) return '';

  const c = brand.colors ?? {};
  const f = brand.fonts ?? {};

  const faces = (f.faces ?? [])
    .map((face) => {
      const src = face.src.startsWith('http') ? face.src : `${assetPrefix}/${face.src}`;
      const format = src.endsWith('.woff2') ? 'woff2' : src.endsWith('.otf') ? 'opentype' : 'truetype';
      return [
        '@font-face {',
        `  font-family: '${face.family}';`,
        `  src: url('${src}') format('${format}');`,
        `  font-weight: ${face.weight ?? 400};`,
        `  font-style: ${face.style ?? 'normal'};`,
        '  font-display: block;',
        '}',
      ].join('\n');
    })
    .join('\n\n');

  const stack = (name) => (name ? `'${name}', ${FALLBACK_DISPLAY}` : FALLBACK_DISPLAY);

  const tokens = [
    `  --color-bg: ${c.bg ?? '#0e0f12'};`,
    `  --color-fg: ${c.fg ?? '#ffffff'};`,
    `  --color-muted: ${c.muted ?? 'rgb(255 255 255 / 0.7)'};`,
    `  --color-accent: ${c.accent ?? '#4f46e5'};`,
    `  --color-on-accent: ${c.onAccent ?? '#ffffff'};`,
    `  --color-surface: ${c.surface ?? 'rgb(255 255 255 / 0.08)'};`,
    `  --font-display: ${stack(f.display)};`,
    `  --font-body: ${stack(f.body)};`,
    `  --radius-pill: ${brand.radius?.pill ?? '999px'};`,
    `  --radius-card: ${brand.radius?.card ?? 'calc(var(--u) * 3)'};`,
  ].join('\n');

  return [
    `/* Generated from brands/${brand.id}.json — edit that file, then`,
    `   re-run: pnpm brand <ad-dir> ${brand.id}  */`,
    '',
    faces,
    faces ? '' : null,
    ':root {',
    tokens,
    '}',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

/**
 * Is an ad's compiled brand.css out of date with the brand JSON it came from?
 *
 * Nothing recompiles brand.css implicitly — not `pnpm render`, not the preview
 * server — because that would make an export mutate source. The cost of that
 * choice is a silent failure: edit a brand, render, and you get the old tokens
 * with no complaint. This is what lets the callers complain instead.
 *
 * Compares compiled *content*, not timestamps. `brandToCss` is pure, so the
 * comparison is exact — and mtimes lie on synced filesystems (OneDrive,
 * Dropbox), where a sync rewrites them in both directions.
 *
 * @returns {Promise<{reason: string} | null>} null when brand.css is current
 */
export async function checkBrandFreshness(adDir, brandName) {
  if (!brandName) return null;

  const cssPath = path.join(adDir, 'brand.css');
  if (!existsSync(cssPath)) return { reason: 'brand.css is missing' };

  let fresh;
  try {
    fresh = brandToCss(await loadBrand(brandName));
  } catch (err) {
    return { reason: err.message };
  }

  const onDisk = await readFile(cssPath, 'utf8');
  if (fresh === onDisk) return null;

  return { reason: `brand.css is stale — brands/${brandName}.json has changed since it compiled` };
}
