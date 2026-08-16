import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Named format presets. Every one is a real placement spec. */
export const FORMATS = {
  '1x1': { width: 1080, height: 1080, label: 'Feed square' },
  '4x5': { width: 1080, height: 1350, label: 'Feed portrait' },
  '9x16': { width: 1080, height: 1920, label: 'Stories / Reels / TikTok' },
  '16x9': { width: 1920, height: 1080, label: 'YouTube / landscape' },
  '191x1': { width: 1200, height: 628, label: 'Link / display' },
};

export const AD_TYPES = ['image', 'carousel', 'video', 'ugc'];

const DEFAULTS = {
  type: 'image',
  brand: null,
  formats: ['1x1'],
  fps: 30,
  scale: 1,
  duration: null,
  audio: null,
};

/**
 * Every generated ad directory, in name order.
 * An ad is a folder under ads/ containing an ad.config.json — the same
 * definition `pnpm clear` uses before it deletes anything.
 */
export async function findAdDirs() {
  const adsDir = path.join(ROOT, 'ads');
  if (!existsSync(adsDir)) return [];
  const entries = await readdir(adsDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && existsSync(path.join(adsDir, e.name, 'ad.config.json')))
    .map((e) => path.join(adsDir, e.name));
}

/** Resolve a format entry — a preset id or an inline {id,width,height}. */
export function resolveFormat(entry) {
  if (typeof entry === 'string') {
    const preset = FORMATS[entry];
    if (!preset) {
      throw new Error(
        `Unknown format "${entry}". Known: ${Object.keys(FORMATS).join(', ')}, ` +
          `or use {"id":"custom","width":1080,"height":1080}.`
      );
    }
    return { id: entry, ...preset };
  }
  if (!entry?.width || !entry?.height) {
    throw new Error(`Invalid format entry: ${JSON.stringify(entry)}`);
  }
  return { id: entry.id ?? `${entry.width}x${entry.height}`, ...entry };
}

/**
 * Load and validate an ad's config.
 * @param {string} adDir directory containing index.html + ad.config.json
 */
export async function loadAdConfig(adDir) {
  const dir = path.resolve(adDir);
  const configPath = path.join(dir, 'ad.config.json');

  if (!existsSync(configPath)) {
    throw new Error(`No ad.config.json in ${dir}`);
  }
  if (!existsSync(path.join(dir, 'index.html'))) {
    throw new Error(`No index.html in ${dir}`);
  }

  let raw;
  try {
    raw = JSON.parse(await readFile(configPath, 'utf8'));
  } catch (err) {
    throw new Error(`Could not parse ${configPath}: ${err.message}`);
  }

  const config = { ...DEFAULTS, ...raw };
  config.dir = dir;
  config.name = config.name ?? path.basename(dir);

  if (!AD_TYPES.includes(config.type)) {
    throw new Error(`Unknown ad type "${config.type}". Use one of: ${AD_TYPES.join(', ')}`);
  }

  config.formats = (config.formats ?? ['1x1']).map(resolveFormat);
  if (!config.formats.length) throw new Error('Config lists no formats.');

  config.isMotion = config.type === 'video' || config.type === 'ugc';

  if (config.isMotion && !config.duration) {
    throw new Error(`A "${config.type}" ad needs a "duration" (seconds) in ad.config.json.`);
  }
  if (config.audio && !existsSync(path.join(dir, config.audio))) {
    throw new Error(`Audio file not found: ${path.join(dir, config.audio)}`);
  }

  return config;
}
