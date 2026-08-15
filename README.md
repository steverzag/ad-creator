# Ad Creator

Generate ads by asking for them. Each ad is authored as a self-contained HTML
folder and exported to the PNG or MP4 that ad platforms accept.

There's no app to build — the interface is a prompt.

## Setup

```bash
pnpm bootstrap
```

Installs dependencies, downloads the Chromium build Playwright uses for
capture, and copies GSAP into `runtime/vendor/`. ffmpeg ships with the
`ffmpeg-static` package, so nothing needs to be installed system-wide.

It's `bootstrap` rather than `setup` because `pnpm setup` is a built-in pnpm
command that would shadow the script.

## Use it

Ask for what you want:

> Make a 9:16 UGC ad for the Northwind cold brew subscription, aimed at people
> who keep forgetting to buy beans. 20 seconds.

Claude picks the type, scaffolds the folder, writes the copy and the timeline,
and renders it. Then:

```bash
pnpm dev     # preview everything — space plays, S shows safe zones
```

## Ad types

| Type | What it is | Exports |
|---|---|---|
| `image` | One frame, one idea | PNG per format |
| `carousel` | A sequence of cards | Numbered PNG per card |
| `video` | Brand-led motion | MP4 + poster |
| `ugc` | Creator-style, captioned | MP4 + poster |

## Commands

```bash
pnpm new video launch-spot --brand demo --formats 9x16,1x1
pnpm render ads/launch-spot
pnpm render --all
pnpm brand ads/launch-spot demo
pnpm clear --dry-run              # list every generated ad
pnpm clear                        # ...then delete them, with confirmation
pnpm report                       # rebuild docs/ad-creator-guide.pdf
```

## How rendering works

Playwright opens the ad at the exact pixel size of each format. For motion it
steps `window.__AD__.seek(t)` one frame at a time and pipes screenshots into
ffmpeg — so every frame is exact and the output is reproducible, unlike screen
recording.

This is why ads animate with a paused GSAP timeline rather than CSS: a timeline
can be scrubbed to an arbitrary time. `runtime/ad.css` disables CSS transitions
and `@keyframes` inside the stage so the mistake fails loudly.

Expect ~2–5 frames/second. A 15s ad at 30fps takes roughly two minutes.

## Stack

Vanilla HTML/CSS/JS, no build step. GSAP for scrubbable motion, Playwright for
capture, ffmpeg for encoding. Brand tokens are CSS custom properties compiled
from JSON. Nothing loads from a CDN, so renders work offline and don't drift.

## Layout

```
docs/        guide.html + the generated PDF guide
runtime/     ad.css + ad.js, shared by every ad
templates/   scaffolding, one per ad type
brands/      brand profiles as JSON
ads/         generated ads; out/ holds the exports
scripts/     the CLI
.claude/     the skills that do the generating
```
