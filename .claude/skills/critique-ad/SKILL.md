---
name: critique-ad
description: Review a rendered ad's visual design and fix what's weak — layout, hierarchy, type, colour, use of space, thumbnail legibility. Use when the user says an ad looks off, flat, generic, empty, unbalanced or "AI-made"; asks to polish, improve, tighten or art-direct an existing ad; asks for a design review or second opinion on a creative; or after generating an ad when it's worth a quality pass before delivery.
---

# Critiquing an ad

Generation with taste is unreliable. Generation plus a scored review pass is
not. This skill is that second pass: look at the actual pixels, grade them
against a fixed rubric, fix what fails, look again.

**The input is a rendered image, never source code.** Layout failures in this
project are routinely invisible in CSS and obvious in a PNG — the most common
one, a layout that develops a dead band at 9:16, has no signature in the source
at all. If you haven't looked at the render, you haven't reviewed the ad.

The design principles behind every judgement here live in
`../create-ad/references/visual-design.md`. Read it first; this file is the
instrument, that file is the reasoning.

## 1. Get pixels

**Stills** (`image`, `carousel`) — render every format:

```bash
pnpm render ads/<slug>
```

**Motion** (`video`, `ugc`) — don't sit through a full encode to look at a
layout. Grab frames directly:

```bash
node .claude/skills/critique-ad/scripts/frames.mjs ads/<slug> --at 0,1.5,4,8 --format 9x16
```

Frames land in `.critique/<slug>/`. Full flags:

| Flag | |
|---|---|
| `--at 0,2,5` | Timestamps in seconds. Default: 5 spread across the duration. |
| `--format 9x16` | One ratio. Default: every format in `ad.config.json`. |
| `--slide 2` | Carousel slide, 1-indexed. |
| `--thumb` | Also write a 15%-scale copy — the thumbnail test, below. |

The script drives the same `__AD__` contract the renderer does, so a frame it
captures is the frame that would export.

Pick moments that matter: the first frame (the scroll-stopper), the headline's
resting state, the CTA, and the last frame. Not five evenly spaced ones.

## 2. Look

Two passes over every format. Both matter, and the second catches more.

**Full size** — `Read` each PNG. Work through the rubric below.

**Thumbnail** — re-`Read` the `--thumb` copy, or judge the full-size image
squinted. In feed the ad is ~400px wide, in a placement grid ~120px. Ask only:
is there one recognisable shape, and does the ad still communicate? Most
"technically fine but doesn't work" ads die here.

## 3. Score

Grade every axis **pass / weak / fail**. A verdict needs evidence from the
image — what you saw and where. "Hierarchy is weak" is not a finding;
"the subhead is 4.2u against a 9u headline but sits in the same tonal value, so
at thumbnail size they merge into one grey block" is.

| # | Axis | Fails when |
|---|---|---|
| 1 | **Thumbnail legibility** | Nothing survives at 15%. No distinct silhouette. |
| 2 | **Focal point** | Two or more elements compete, or nothing leads. |
| 3 | **Use of space** | A dead band bigger than the headline block. Air that frames nothing. |
| 4 | **Hierarchy** | Headline-to-body ratio under ~2.5×, or ranks separated by size but not by value. |
| 5 | **Type** | Headline over 3 lines, measure outside 20–40 chars, tight tracking inherited onto small type. |
| 6 | **Colour** | Accent used more than once. Muted text failing contrast on its actual ground. |
| 7 | **Ground** | Flat two-stop gradient. Ghost logo filling a hole. Nothing to look at. |
| 8 | **Ratio integrity** | One format is clearly the tuned one and the others are stretched. |
| 9 | **Distinctiveness** | Scores against the tells list in `visual-design.md`. Unmodified template. |
| 10 | **Safe zone** | Content under platform chrome — verify against the render, not `.ad-safe` being present. |

Motion adds three:

| # | Axis | Fails when |
|---|---|---|
| 11 | **First frame** | Frame 0 is empty, mid-transition, or not a legible ad on its own. |
| 12 | **Rest states** | No frame holds still long enough to read. Everything is always moving. |
| 13 | **Last frame** | Ends on anything but the CTA and brand, legible and settled. |

Report the failures ranked by how much they cost the ad. Three real problems
beat ten observations.

## 4. Fix

Work down the ranked list. Where the fix goes matters:

| Problem is in | Fix in |
|---|---|
| This ad's layout, type sizes, per-ratio adjustments | `ads/<slug>/ad.css` |
| This ad's structure — a band needs content | `ads/<slug>/index.html` |
| Timing, easing, what animates | `ads/<slug>/ad.js` |
| Shared behaviour — a runtime rule losing a specificity fight, a scrim that's wrong for everyone | `runtime/ad.css` |
| Brand colours or fonts | The brand JSON, then `pnpm brand` — never `brand.css` |

Fixing a shared bug in one ad's CSS leaves it in place for every future ad. If
you're overriding a `runtime/` rule to get a sane result, the rule is wrong.

Keep the invariants: sizes in `--u`, content inside `.ad-safe`, animation on
the paused timeline, nothing non-deterministic.

**Stay in your lane.** This is a design pass. Don't rewrite the offer, the
angle or the CTA target — flag those and let the user decide. Copy is fair game
only where length is a layout problem ("this headline needs to lose two words
to fit three lines at 9:16"), and cutting words always beats shrinking type.
Never invent claims, stats, ratings or testimonials to fill space.

## 5. Verify

Re-render, `Read` the images again, and state what changed per axis. An exit
code of 0 proves nothing here.

If an axis is still weak after two attempts, say so plainly rather than
declaring it fixed. Some failures are brief problems — an ad with no imagery
and no product shot has a ceiling that no amount of CSS raises, and the honest
finding is "this needs an asset."

## Reporting

Lead with the verdict, then the fixes, then what you'd still change:

```
9x16 — was: type block bottom-anchored, top 45% empty gradient with a ghost
logo. Fixed: headline now scales off --vh (6.5), product shot fills the upper
band, ghost mark cut. Still weak: ground is a gradient at 1x1 too — this wants
a photograph.
```

Show the before and after images when you have both. The user can judge a pair
of pictures faster than they can read a paragraph about them.
