# Visual design

The angle decides what the ad argues, the copy decides how it's said, and this
decides whether anyone stops. All three fail together — a good argument set in
a bad layout is an ad nobody reads.

## The viewing condition

Design for the real one, not the one on your monitor:

- **Thumbnail size.** A 1080px creative is shown around 400px wide in-feed, and
  as low as 120px in a placement grid. If it doesn't work at 15% zoom, it
  doesn't work.
- **1.5 seconds.** That's the scroll budget. One idea gets across, maybe.
- **A hostile surround.** The feed above and below is full-bleed photography of
  faces and food. A flat gradient with type on it disappears between them.

The practical consequence: **contrast of shape, not just of colour.** What
makes a thumbnail stop a thumb is a distinct silhouette — a face, a product cut
out, a hard colour block, one huge word. Even tone across the whole frame is
invisible at 400px regardless of how much contrast the text has.

## The `--u` trap at tall ratios

`--u` is `min(--vw, --vh)`. At 1:1 (1080×1080) and 9:16 (1080×1920) the width
is identical, so **`--u` is the same value in both** — 10.8px. Type sized in
`--u` therefore renders at exactly the same physical size on both, while the
9:16 canvas has 78% more height to fill.

A layout tuned at 1:1 does not scale up to 9:16. It keeps its size and grows a
void. With `.ad-safe { justify-content: space-between }` that void lands in the
middle, and you get a logo stranded at the top, a type block at the bottom, and
half the ad empty.

Three ways out, in order of preference:

1. **Give the band content.** The extra height at 9:16 is where imagery, a
   product shot, or a proof strip goes. Tall placements want *more ad*, not
   more air.
2. **Scale type off height.** For a type-only layout, drive the headline off
   `--vh` at tall ratios so it grows with the canvas:
   ```css
   .ad-stage[data-ratio='9x16'] .ad-headline { font-size: calc(var(--vh) * 6.5); }
   ```
3. **Re-anchor the stack.** Drop `space-between`, centre the block, and let the
   air sit as a deliberate margin above and below rather than a hole in the
   middle.

Whatever you pick: **look at every ratio rendered.** This failure is invisible
in source and obvious in the PNG.

## Composition

Decide the focal point before writing markup. One thing is the loudest; rank
everything else below it. If the headline, the product and the CTA are all
shouting, the ad reads as noise.

Three layouts cover most work — see `image.md` for when each applies. Whichever
you use, hold these:

| | |
|---|---|
| **One focal point** | The eye lands in one place, then travels. Two competing anchors halve both. |
| **Optical weight, not geometric centre** | A block of type reads heavier than its bounding box. Nudge it up; dead-centre looks like it's sinking. |
| **Deliberate air** | Empty space that frames something is composition. Empty space left over after the content is a bug. Ask of every gap: is this holding something apart on purpose? |
| **One alignment spine** | Pick left or centre for the whole stack. Mixing them reads as a layout accident. |
| **Edge tension** | Content pinned to the safe-zone edge feels intentional; content floating just inside it feels like it slipped. |

## Type

The runtime ships a major-third ramp (`.ad-eyebrow` 3.2u, `.ad-subhead` 4.2u,
`.ad-headline` 9u). Use it as the floor, not the ceiling.

- **Push the ratio.** The gap between headline and everything else should be
  emphatic — 3× or more. A timid scale is the single most common reason an ad
  looks templated. `data-size='xl'` (12u) exists for this.
- **Budget lines.** Headline: 2 lines, 3 at 9:16. Subhead: 2. A 4-line headline
  is a copy problem, not a type-size problem — cut words before shrinking type.
- **Measure.** 20–30 characters per line for a headline, ~40 for a subhead.
  `max-width` in `--u`, not a percentage, or it drifts between ratios.
- **Set the display face tight.** `line-height: 1.02` and `letter-spacing:
  -0.02em` are the runtime defaults and they're right for large type. Never
  inherit them onto small type — the eyebrow needs `+0.14em`, not less.
- **Two families maximum.** Display for the headline, body for everything else.
  A third face needs a reason.

## Colour

Work in proportions, not swatches:

| Share | Role | Token |
|---|---|---|
| ~70% | Ground — the background or imagery | `--color-bg` |
| ~25% | Type and surfaces on top of it | `--color-fg`, `--color-surface` |
| ~5% | Accent, and it appears **once** | `--color-accent` |

The accent belongs on the CTA. If it's also on the eyebrow, a rule, and an
icon, it isn't an accent any more and the CTA stops being the brightest thing
in the frame.

`--color-muted` is for genuinely secondary text. Check it against the ground it
sits on — a muted tone tuned for a light background is unreadable on a dark
one, and this is the most common contrast failure in a render. Body text wants
4.5:1 minimum; large display type can go to 3:1.

## Depth and texture

A flat two-stop gradient is the house style of AI-generated design. It reads as
"background not yet decided". If the brief has no photography, earn the ground
some other way:

- Photography or footage, scrimmed — always the strongest option
- A hard colour block split against the ground, not a blend
- Real material: grain, paper, a product macro, a duotone photo
- A large crop of a brand mark, cropped hard past the edge so it reads as a
  graphic device rather than a watermark

**Ghost logos don't count.** A brand mark at 8% opacity floating in empty space
is decoration that encodes nothing — it fills a hole without giving the eye
anything. If the mark is worth showing, crop it big and commit; if not, cut it.

### Scrims

Text over imagery always sits on one — `data-scrim='bottom' | 'top' | 'full'`.
Two rules the defaults won't enforce:

- The scrim ends where the text ends. A gradient that fades out mid-headline
  leaves the last line illegible on a light frame.
- Check it against the **brightest** frame of a video, not the first one.

## Signature

The difference between a competent ad and a memorable one is usually one
deliberate element: a headline that breaks across a product edge, a number set
enormous, a hard diagonal, a single word in the display face at 20u. Spend
boldness in exactly one place and keep everything around it disciplined.

Then take one thing out. Whatever survives removal was the ad.

## Tells that a layout is templated

Recognise these in your own output:

- Ghost brand mark, low opacity, top-right
- Two-stop diagonal gradient as the entire background
- Numbered markers (01 / 02 / 03) on content that isn't a sequence
- Every element centred, every gap equal
- Pill CTA + eyebrow + headline + subhead stacked bottom-left with nothing else
  in the frame — the default template, unmodified
- Decorative rules and dividers separating things that weren't touching
- An icon next to every label

None are wrong in isolation. All of them at once means no choices were made.

## Per-ratio work

One layout, adjusted per ratio with attribute selectors — never a second file.

```css
.ad-stage[data-ratio='9x16'] .ad-headline { font-size: calc(var(--vh) * 6.5); }
.ad-stage[data-ratio='191x1'] .ad-subhead { display: none; }
```

| Ratio | The thing that breaks |
|---|---|
| `1x1` | Usually the tuned one. Fine. |
| `4x5` | Bottom safe zone is 10% — the CTA rides up into the subhead. |
| `9x16` | Dead space (above). Safe zone is 14% top / 20% bottom — a fifth of the canvas is unusable. |
| `16x9` | Vertical room disappears; the stack has to become horizontal. |
| `191x1` | Headline and CTA only. Cut everything else. |

## Checklist

Run against the **rendered PNG**, not the source:

- [ ] Recognisable at 15% zoom — squint; whatever survives is the ad
- [ ] One obvious focal point
- [ ] No dead band larger than the headline block
- [ ] Ground is more than a flat gradient
- [ ] Accent colour appears once
- [ ] Muted text passes contrast on its actual ground
- [ ] Headline ≤ 3 lines at every ratio
- [ ] One alignment spine
- [ ] Checked at every format in the config
