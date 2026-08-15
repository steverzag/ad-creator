---
name: render-ad
description: Export an authored HTML ad to the PNG and MP4 files a platform accepts, and diagnose failed or wrong-looking renders. Use when the user asks to render, export, build, or output an ad; asks for the final files to upload; asks for another format or aspect ratio of an existing ad; or reports that an export is blank, frozen, cropped, or missing text.
---

# Rendering an ad

```bash
pnpm render ads/<slug>              # every format in the config
pnpm render ads/<slug> --format 9x16
pnpm render --all                   # every ad in ads/
```

Output lands in `ads/<slug>/out/` alongside a `manifest.json`. That directory
is gitignored — it's build output, always regenerable.

| Type | Produces |
|---|---|
| `image` | `<name>__<ratio>.png` |
| `carousel` | `<name>__<ratio>__01.png`, `__02.png`, … |
| `video` / `ugc` | `<name>__<ratio>.mp4` + `__poster.png` |

## How it works

Playwright opens the ad at the exact pixel size of each format with
`?mode=render`. For stills it screenshots the stage. For motion it calls
`window.__AD__.seek(t)` once per frame, waits for the DOM and any `<video>` to
settle, and pipes the PNGs into ffmpeg (H.264, yuv420p, faststart).

Frame-stepping rather than screen recording is what makes the output exact and
reproducible — and it's why the determinism rules in the `create-ad` skill's
`references/motion.md` are strict.

Expect roughly 2–5 frames/second. A 15s ad at 30fps is 450 frames, so about
two minutes. That's normal; don't kill it early.

## Adding a format

Edit `formats` in `ad.config.json`, then re-render:

```json
{ "formats": ["1x1", "4x5", "9x16"] }
```

Then **check each new ratio in the preview**. A layout tuned for 1:1 usually
needs per-ratio adjustments at 9:16 — the safe zone is far tighter. Add them
with `.ad-stage[data-ratio='9x16'] { … }` in the ad's `ad.css`.

## Diagnosing a bad render

| Symptom | Cause |
|---|---|
| MP4 is one frozen frame | Animation isn't on the timeline — a bare `gsap.to()` outside `tl` |
| Video layer frozen, graphics move | `<video>` not registered with `ctx.video()` |
| Text cut off at 9:16 | Content outside `.ad-safe`, or a hardcoded `px` size |
| Blank / black PNG | Asset failed to load — check the `⚠ page errors` line in the output |
| Fonts look wrong | Font file missing from `brands/assets/`; it fell back to system |
| `ffmpeg exited 1` | Odd pixel dimensions, or a bad audio path in the config |
| `spawn ... ffmpeg.exe ENOENT` | ffmpeg-static's postinstall was blocked — check `allowBuilds` in `pnpm-workspace.yaml`, then `pnpm install` |
| Hangs at frame 0 | `AdRuntime.define()` never ran — check for a JS error in preview |

First move for anything visual: open it in `pnpm dev` and step frames with
the arrow keys. The renderer shows exactly what the browser shows.

## Before handing files over

- Open the actual output files, don't just report that the command exited 0
- Check the last frame of a video — that's where a broken `.to()` shows up
- Confirm every requested format is present in `out/`
- Say which formats and durations you built, so specs can be checked
