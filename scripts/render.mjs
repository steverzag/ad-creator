#!/usr/bin/env node
/* ============================================================
   render.mjs — export an authored HTML ad to the files a platform
   will actually accept.

     image     -> PNG per format
     carousel  -> PNG per slide, per format
     video/ugc -> MP4 per format (+ a poster PNG), audio muxed if present

   Motion is captured by stepping window.__AD__.seek(t) one frame at a
   time and piping the screenshots into ffmpeg. Slower than screen
   recording, but every frame is exact and the result is reproducible.

   Usage:
     pnpm render ads/my-ad
     pnpm render ads/my-ad --format 9x16
     pnpm render --all
   ============================================================ */

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';
import ffmpegPath from 'ffmpeg-static';

import { loadAdConfig, findAdDirs } from './lib/config.mjs';
import { checkBrandFreshness } from './lib/brand.mjs';
import { createStaticServer } from './lib/server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ---------------------------------------------------------- args ---- */

function parseArgs(argv) {
  const args = { targets: [], format: null, all: false, posterAt: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') args.all = true;
    else if (a === '--format') args.format = argv[++i];
    else if (a === '--poster-at') args.posterAt = Number(argv[++i]);
    else if (a.startsWith('--')) throw new Error(`Unknown flag: ${a}`);
    else args.targets.push(a);
  }
  return args;
}

/* ------------------------------------------------------- helpers ---- */

const log = (msg) => process.stdout.write(`${msg}\n`);

function progress(label, done, total) {
  const width = 24;
  const filled = Math.round((done / total) * width);
  const bar = '█'.repeat(filled) + '·'.repeat(width - filled);
  process.stdout.write(`\r  ${label} ${bar} ${done}/${total}`);
  if (done === total) process.stdout.write('\n');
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

  if (errors.length) {
    log(`  ⚠ page errors: ${errors.slice(0, 3).join(' | ')}`);
  }

  // A missing asset still exports — it just exports a hole. Say so, loudly,
  // because an exit code of 0 and a plausible-looking PNG hide it completely.
  const broken = await page.evaluate(() => window.__AD__.brokenAssets ?? []);
  if (broken.length) {
    log(`  ⚠ ${broken.length} asset(s) failed to load — these render empty:`);
    broken.forEach((src) => log(`      ${src}`));
  }

  return page;
}

/* --------------------------------------------------------- stills --- */

async function renderStill(page, outFile, selector = '.ad-stage') {
  const el = await page.locator(selector).first();
  await el.screenshot({ path: outFile, type: 'png', animations: 'disabled' });
}

/* ---------------------------------------------------------- video --- */

async function renderVideo(page, config, format, outFile) {
  const fps = config.fps;
  const totalFrames = Math.max(1, Math.round(config.duration * fps));

  const args = [
    '-y',
    '-f', 'image2pipe',
    '-framerate', String(fps),
    '-i', 'pipe:0',
  ];

  if (config.audio) {
    args.push('-i', path.join(config.dir, config.audio));
  }

  args.push(
    '-map', '0:v:0',
    ...(config.audio ? ['-map', '1:a:0', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
    '-c:v', 'libx264',
    '-profile:v', 'high',
    '-crf', '19',
    '-preset', 'slow',
    '-pix_fmt', 'yuv420p',
    '-r', String(fps),
    '-movflags', '+faststart',
    outFile
  );

  const ff = spawn(ffmpegPath, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (chunk) => {
    ffErr += chunk.toString();
    if (ffErr.length > 8000) ffErr = ffErr.slice(-4000);
  });

  const finished = once(ff, 'close');
  // Surface a dead ffmpeg immediately instead of hanging on a broken pipe.
  ff.stdin.on('error', () => {});

  const stage = page.locator('.ad-stage').first();

  try {
    for (let frame = 0; frame < totalFrames; frame++) {
      const t = frame / fps;
      await page.evaluate((time) => window.__AD__.seek(time), t);
      const buf = await stage.screenshot({ type: 'png', animations: 'disabled' });

      if (ff.exitCode !== null) break;
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');

      if (frame % 5 === 0 || frame === totalFrames - 1) {
        progress(format.id.padEnd(6), frame + 1, totalFrames);
      }
    }
  } finally {
    ff.stdin.end();
  }

  const [code] = await finished;
  if (code !== 0) {
    throw new Error(`ffmpeg exited ${code}\n${ffErr.split('\n').slice(-12).join('\n')}`);
  }
}

/* ----------------------------------------------------------- main --- */

async function renderAd(browser, base, config) {
  const outDir = path.join(config.dir, 'out');
  await mkdir(outDir, { recursive: true });

  log(`\n▸ ${config.name}  (${config.type})`);

  // Rendering never recompiles brand.css — an export shouldn't mutate source.
  // But exporting the wrong tokens in silence is worse, so say so.
  const staleBrand = await checkBrandFreshness(config.dir, config.brand);
  if (staleBrand) {
    const rel = path.relative(ROOT, config.dir).split(path.sep).join('/');
    log(`  ⚠ ${staleBrand.reason}`);
    log(`    this export will use the old tokens — fix: pnpm brand ${rel} ${config.brand}`);
  }

  const written = [];

  for (const format of config.formats) {
    const url = adUrl(base, config, format);
    // Video encoders need even dimensions and true-size frames.
    const scale = config.isMotion ? 1 : config.scale;
    const page = await openPage(browser, url, format, scale);

    try {
      if (config.type === 'carousel') {
        const count = await page.evaluate(() => window.__AD__.slideCount);
        for (let i = 0; i < count; i++) {
          await page.evaluate((idx) => window.__AD__.setSlide(idx), i);
          const file = path.join(outDir, `${config.name}__${format.id}__${String(i + 1).padStart(2, '0')}.png`);
          await renderStill(page, file, '.ad-slide:not([hidden])');
          written.push(file);
        }
        log(`  ${format.id.padEnd(6)} ${count} slides`);
      } else if (config.isMotion) {
        const file = path.join(outDir, `${config.name}__${format.id}.mp4`);
        await renderVideo(page, config, format, file);
        written.push(file);

        // A poster frame doubles as the thumbnail most placements ask for.
        const posterTime = config.posterAt ?? Math.min(1, config.duration / 3);
        await page.evaluate((t) => window.__AD__.seek(t), posterTime);
        const poster = path.join(outDir, `${config.name}__${format.id}__poster.png`);
        await renderStill(page, poster);
        written.push(poster);
      } else {
        const file = path.join(outDir, `${config.name}__${format.id}.png`);
        await renderStill(page, file);
        written.push(file);
        log(`  ${format.id.padEnd(6)} ${format.width}×${format.height}`);
      }
    } finally {
      await page.close();
    }
  }

  await writeFile(
    path.join(outDir, 'manifest.json'),
    JSON.stringify(
      {
        name: config.name,
        type: config.type,
        brand: config.brand,
        renderedAt: new Date().toISOString(),
        files: written.map((f) => path.relative(config.dir, f).split(path.sep).join('/')),
      },
      null,
      2
    )
  );

  return written;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  let targets = args.targets;
  if (args.all) targets = await findAdDirs();
  if (!targets.length) {
    log('Usage: pnpm render <ad-dir> [--format 9x16]   |   pnpm render --all');
    process.exit(1);
  }

  const configs = [];
  for (const target of targets) {
    const config = await loadAdConfig(target);
    if (args.format) {
      const match = config.formats.find((f) => f.id === args.format);
      if (!match) {
        throw new Error(
          `${config.name} has no format "${args.format}" (has: ${config.formats.map((f) => f.id).join(', ')})`
        );
      }
      config.formats = [match];
    }
    configs.push(config);
  }

  const server = createStaticServer(ROOT);
  const base = await server.listen();
  const browser = await chromium.launch({
    args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'],
  });

  const started = Date.now();
  let total = 0;

  try {
    for (const config of configs) {
      const files = await renderAd(browser, base, config);
      total += files.length;
    }
  } finally {
    await browser.close();
    await server.close();
  }

  log(`\n✓ ${total} file(s) in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((err) => {
  process.stderr.write(`\n✗ ${err.message}\n`);
  process.exit(1);
});
