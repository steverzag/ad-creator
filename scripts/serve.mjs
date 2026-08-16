#!/usr/bin/env node
/* serve.mjs — preview server. `pnpm dev`, then open the printed URL.
   The index lists every ad and links each of its formats. */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadAdConfig, findAdDirs } from './lib/config.mjs';
import { checkBrandFreshness } from './lib/brand.mjs';
import { createStaticServer } from './lib/server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT ?? 4321);

async function collectAds() {
  const ads = [];
  for (const dir of await findAdDirs()) {
    const name = path.basename(dir);
    try {
      const ad = await loadAdConfig(dir);
      // The preview doesn't compile brand.css either, so it can be showing
      // stale colours and fonts just as an export can. Surface it here.
      ad.brandStale = await checkBrandFreshness(dir, ad.brand);
      ads.push(ad);
    } catch (err) {
      ads.push({ name, dir, error: err.message, formats: [] });
    }
  }
  return ads;
}

function renderIndex(ads) {
  const rows = ads
    .map((ad) => {
      const rel = path.relative(ROOT, ad.dir).split(path.sep).join('/');
      if (ad.error) {
        return `<li class="ad broken"><b>${ad.name}</b><span class="err">${ad.error}</span></li>`;
      }
      const links = ad.formats
        .map(
          (f) =>
            `<a href="/${rel}/index.html?w=${f.width}&h=${f.height}&ratio=${f.id}">${f.id}` +
            `<em>${f.width}×${f.height}</em></a>`
        )
        .join('');
      const meta = [ad.type, ad.brand, ad.duration ? `${ad.duration}s` : null]
        .filter(Boolean)
        .join(' · ');
      const stale = ad.brandStale
        ? `<span class="warn" title="${ad.brandStale.reason}">stale brand · pnpm brand ${rel} ${ad.brand}</span>`
        : '';
      return `<li class="ad"><div><b>${ad.name}</b><span class="meta">${meta}</span>${stale}</div><div class="links">${links}</div></li>`;
    })
    .join('');

  return `<!doctype html><meta charset="utf-8"><title>Ad Creator</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; padding:48px 32px; background:#0e0f12; color:#e8e9ed;
         font:15px/1.5 ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif; }
  main { max-width: 760px; margin: 0 auto; }
  h1 { font-size:20px; letter-spacing:-0.01em; margin-bottom:4px; }
  p.sub { color:#8b8f9c; margin-bottom:32px; font-size:13px; }
  ul { list-style:none; padding:0; display:flex; flex-direction:column; gap:10px; }
  .ad { display:flex; justify-content:space-between; align-items:center; gap:16px;
        padding:16px 18px; background:#17181d; border:1px solid #24262e; border-radius:10px; }
  b { font-weight:600; }
  .meta { display:block; color:#8b8f9c; font-size:12px; margin-top:2px; }
  .links { display:flex; gap:6px; flex-wrap:wrap; }
  .links a { display:flex; flex-direction:column; align-items:center; gap:1px;
             padding:7px 11px; border-radius:7px; background:#22242c; color:#c9ccd6;
             text-decoration:none; font-size:12px; font-weight:600; }
  .links a:hover { background:#2e313b; color:#fff; }
  .links em { font-style:normal; font-size:10px; color:#7f838f; }
  .broken { border-color:#5c2b2b; } .err { color:#ff8f8f; font-size:12px; }
  .warn { display:inline-block; margin-top:6px; padding:2px 7px; border-radius:4px;
          background:#3b2f14; color:#f0c674; font-size:11px; font-weight:600; }
  .empty { color:#8b8f9c; padding:24px; border:1px dashed #2b2d36; border-radius:10px; }
  code { background:#22242c; padding:2px 6px; border-radius:4px; font-size:12px; }
</style>
<main>
  <h1>Ad Creator</h1>
  <p class="sub">Space plays · <b>S</b> toggles safe-zone guides · arrows step one frame</p>
  ${ads.length ? `<ul>${rows}</ul>` : '<div class="empty">No ads yet. Ask Claude for one, or run <code>pnpm new image my-first-ad</code>.</div>'}
</main>`;
}

const server = createStaticServer(ROOT, { onIndex: async () => renderIndex(await collectAds()) });
const url = await server.listen(PORT);
process.stdout.write(`\n  Ad preview → ${url}\n  Ctrl+C to stop\n\n`);
