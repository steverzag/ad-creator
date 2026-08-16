# Ad Creator

Generate ads by asking for them. Each ad is authored as a self-contained HTML
folder and exported to the PNG or MP4 that ad platforms accept.

There's no app to build — the interface is a prompt.

## Requirements

| | |
|---|---|
| **[Claude Code](https://claude.com/claude-code)** | The interface. Ads are written by asking for them, and the slash commands below live in `.claude/commands/` — they only exist inside Claude Code |
| **Node.js 20+** | Runs the CLI and Playwright |
| **pnpm 11** | Pinned by `packageManager`; `corepack enable` picks up the right version |

```bash
npm install -g @anthropic-ai/claude-code
```

Claude Code is a genuine dependency, not a convenience. Nothing in this repo
generates an ad on its own — `scripts/` only scaffolds, renders and cleans up.
The copy, the layout and the timeline are written by Claude, guided by the
skills in `.claude/skills/`.

The pnpm scripts do work standalone, so you can render and preview an ad you
already have without it. You just can't make a new one.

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

Two ways in.

**Ask for one ad:**

> Make a 9:16 UGC ad for the Northwind cold brew subscription, aimed at people
> who keep forgetting to buy beans. 20 seconds.

You'll be asked for anything genuinely missing — format, angle, pain point,
hook, script — and told what was inferred from the brand. There's no brief file
to fill in for a one-off.

**Or plan a campaign** — point `/brand` at the client's website once
(`/brand create acme from https://acme.com`) and it extracts the palette, the
fonts and what they sell. Then `/campaign` picks one of those product lines and
works out who to talk to, which pain point to press, and the set of distinct
ads that covers it. It writes a strategy and a brief per concept into
`campaigns/<slug>/`; you build them one at a time with
`/build-ad campaigns/<slug>/briefs/<file>.md`. Use it when you need a set rather
than an ad.

Either way Claude picks the type, scaffolds the folder, writes the copy and the
timeline, renders it, and looks at the result. Then:

```bash
pnpm dev     # preview everything — space plays, S shows safe zones
```

### One stage at a time

`/build-ad` runs the whole pipeline. Each stage is also its own command, for
when you've changed something by hand and only want part of it:

| | |
|---|---|
| `/campaign` | Plan a campaign — personas, pain points, concepts. Builds nothing |
| `/brief` | Check a brief is complete — builds nothing |
| `/generate` | Write the ad files, stop before rendering |
| `/render` | Export to `out/` |
| `/verify` | Look at every rendered format, report what's wrong |
| `/report` | Summarize an ad for handoff |
| `/adjust` | Apply one specific change, then re-render |
| `/critique` | Grade the design and fix what's weak |
| `/brand` | Build a client profile from their URL, or edit one, and recompile |
| `/variant` | Sibling ads differing in exactly one element |

Edited the HTML yourself? `/verify`. Edited a brand? `/brand`.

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
pnpm brand ads/launch-spot demo   # compile a brand into one ad
pnpm brand --all [brand]          # recompile every ad, or only that brand's
pnpm clear --dry-run              # list what would go
pnpm clear                        # ...then delete it, with confirmation
pnpm report                       # rebuild docs/ad-creator-guide.pdf
```

`pnpm clear` removes generated ads and empty leftover folders. A directory that
holds files but isn't an ad is always left alone.

**Editing a brand takes two steps.** Nothing recompiles `brand.css` implicitly —
not `pnpm render`, not `pnpm dev` — so that an export never rewrites your source,
and so a shipped ad keeps the styling it was approved with. Change
`brands/<name>.json`, then run `pnpm brand`. Both commands warn when an ad's
compiled `brand.css` has fallen behind, so you won't export the old colours
without being told.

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
campaigns/   planned campaigns: strategy, claim boundary, one brief per concept
docs/        guide.html + the generated PDF guide
runtime/     ad.css + ad.js, shared by every ad
templates/   scaffolding, one per ad type
brands/      brand profiles as JSON
ads/         generated ads; out/ holds the exports
scripts/     the CLI
.claude/     skills/ the domain knowledge, commands/ the slash commands
```
