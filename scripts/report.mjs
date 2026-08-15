#!/usr/bin/env node
/* ============================================================
   report.mjs — render docs/guide.html to a PDF.

     pnpm report

   Reuses the Chromium that Playwright already installs for ad capture,
   so the PDF costs no extra dependency. Edit docs/guide.html and re-run.
   ============================================================ */

import path from 'node:path';
import { existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';
import { createStaticServer } from './lib/server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'docs', 'guide.html');
const OUTPUT = path.join(ROOT, 'docs', 'ad-creator-guide.pdf');

if (!existsSync(SOURCE)) {
  process.stderr.write(`✗ missing ${path.relative(ROOT, SOURCE)}\n`);
  process.exit(1);
}

const server = createStaticServer(ROOT);
const base = await server.listen();
const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto(`${base}/docs/guide.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  await page.pdf({
    path: OUTPUT,
    format: 'A4',
    printBackground: true,
    margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' },
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: `
      <div style="width:100%;font-size:7.5pt;color:#9aa0aa;padding:0 14mm;
                  font-family:-apple-system,Segoe UI,sans-serif;display:flex;
                  justify-content:space-between;">
        <span>Ad Creator — Guide</span>
        <span class="pageNumber"></span>
      </div>`,
  });

  if (errors.length) process.stdout.write(`  ⚠ ${errors.join(' | ')}\n`);
} finally {
  await browser.close();
  await server.close();
}

const { size } = await stat(OUTPUT);
process.stdout.write(
  `✓ ${path.relative(ROOT, OUTPUT).split(path.sep).join('/')}  (${Math.round(size / 1024)} KB)\n`
);
