#!/usr/bin/env node
/* ============================================================
   frames.mjs — grab specific moments of an ad as PNGs, without
   sitting through a full encode.

   Drives the same window.__AD__ contract scripts/render.mjs uses,
   so a frame captured here is the frame that would export.

   Usage:
     node .claude/skills/critique-ad/scripts/frames.mjs ads/my-ad
     node .claude/skills/critique-ad/scripts/frames.mjs ads/my-ad --at 0,1.5,4 --format 9x16
     node .claude/skills/critique-ad/scripts/frames.mjs ads/my-ad --thumb
   ============================================================ */

import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');

const { loadAdConfig } = await import(pathToFileURL(path.join(ROOT, 'scripts/lib/config.mjs')));
const { createStaticServer } = await import(pathToFileURL(path.join(ROOT, 'scripts/lib/server.mjs')));

/** Scale used for the thumbnail pass — roughly a placement-grid preview. */
const THUMB_SCALE = 0.15;

const log = (msg) => process.stdout.write(`${msg}\n`);

/* ---------------------------------------------------------- args ---- */

function parseArgs(argv) {
  const args = { target: null, at: null, format: null, slide: null, thumb: false, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--at') args.at = argv[++i].split(',').map(Number);
    else if (a === '--format') args.format = argv[++i];
    else if (a === '--slide') args.slide = Number(argv[++i]);
    else if (a === '--thumb') args.thumb = true;
    else if (a === '--out') args.out = argv[++i];
    else if (a.startsWith('--')) throw new Error(`Unknown flag: ${a}`);
    else if (!args.target) args.target = a;
    else throw new Error(`Unexpected argument: ${a}`);
  }
  if (!args.target) {
    throw new Error('Usage: frames.mjs <ad-dir> [--at 0,1.5] [--format 9x16] [--slide 2] [--thumb]');
  }
  return args;
}

/** Five moments that actually tell you something, when none were asked for. */
function defaultTimes(config) {
  const d = config.duration;
  const last = Math.max(0, d - 1 / config.fps);
  return [0, d * 0.25, d * 0.5, d * 0.75, last].map((t) => Number(t.toFixed(3)));
}

function adUrl(base, config, format) {
  const rel = path.relative(ROOT, config.dir).split(path.sep).join('/');
  const q = new URLSearchParams({
    mode: 'render',
    w: String(format.width),
    h: String(format.height),
    ratio: format.id,
  });
  return `${base}/${rel}/index.html?${q}`;
}

async function openPage(browser, url, format, scale) {
  const page = await browser.newPage({
    viewport: { width: format.width, height: format.height },
    deviceScaleFactor: scale,
  });

  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__AD__ && window.__AD__.ready, null, { timeout: 15000 });
  await page.evaluate(() => window.__AD__.ready);

  if (errors.length) log(`  ⚠ page errors: ${errors.slice(0, 3).join(' | ')}`);
  return page;
}

/* ----------------------------------------------------------- main --- */

async function capture(browser, base, config, args, outDir) {
  const written = [];
  const scales = args.thumb ? [1, THUMB_SCALE] : [1];

  for (const format of config.formats) {
    const url = adUrl(base, config, format);

    for (const scale of scales) {
      const suffix = scale === 1 ? '' : '__thumb';
      const page = await openPage(browser, url, format, scale);

      try {
        if (config.type === 'carousel') {
          const count = await page.evaluate(() => window.__AD__.slideCount);
          const slides = args.slide ? [args.slide - 1] : [...Array(count).keys()];

          for (const i of slides) {
            if (i < 0 || i >= count) throw new Error(`No slide ${i + 1} (ad has ${count})`);
            await page.evaluate((idx) => window.__AD__.setSlide(idx), i);
            const file = path.join(
              outDir,
              `${config.name}__${format.id}__s${String(i + 1).padStart(2, '0')}${suffix}.png`
            );
            await page.locator('.ad-slide:not([hidden])').first()
              .screenshot({ path: file, type: 'png', animations: 'disabled' });
            written.push(file);
          }
        } else if (config.isMotion) {
          const times = args.at ?? defaultTimes(config);

          for (const t of times) {
            if (!Number.isFinite(t) || t < 0 || t > config.duration) {
              throw new Error(`Time ${t}s is outside the ad's 0–${config.duration}s duration`);
            }
            await page.evaluate((time) => window.__AD__.seek(time), t);
            const file = path.join(
              outDir,
              `${config.name}__${format.id}__t${t.toFixed(2)}${suffix}.png`
            );
            await page.locator('.ad-stage').first()
              .screenshot({ path: file, type: 'png', animations: 'disabled' });
            written.push(file);
          }
        } else {
          const file = path.join(outDir, `${config.name}__${format.id}${suffix}.png`);
          await page.locator('.ad-stage').first()
            .screenshot({ path: file, type: 'png', animations: 'disabled' });
          written.push(file);
        }
      } finally {
        await page.close();
      }
    }
  }

  return written;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = await loadAdConfig(args.target);

  if (args.format) {
    const match = config.formats.find((f) => f.id === args.format);
    if (!match) {
      throw new Error(
        `${config.name} has no format "${args.format}" (has: ${config.formats.map((f) => f.id).join(', ')})`
      );
    }
    config.formats = [match];
  }

  const outDir = path.resolve(args.out ?? path.join(ROOT, '.critique', config.name));
  await mkdir(outDir, { recursive: true });

  const server = createStaticServer(ROOT);
  const base = await server.listen();
  const browser = await chromium.launch({
    args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'],
  });

  let written = [];
  try {
    log(`\n▸ ${config.name}  (${config.type})`);
    written = await capture(browser, base, config, args, outDir);
  } finally {
    await browser.close();
    await server.close();
  }

  for (const file of written) {
    log(`  ${path.relative(ROOT, file).split(path.sep).join('/')}`);
  }
  log(`\n✓ ${written.length} frame(s)`);
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
