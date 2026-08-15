# Image ads

One frame, one idea. The cheapest thing to produce and the fastest to test, so
it's the right default when the user hasn't specified a type.

## Structure

Four slots, in priority order. Use the first two always; the rest only if they
earn their place.

1. **Headline** — the ad. If someone reads only this, they should get it.
2. **CTA** — the action. One, never two.
3. **Eyebrow** — category or offer framing ("New", "Limited", a product line).
4. **Subhead** — one supporting fact. Cut it if it restates the headline.

## Composition

Three layouts cover almost everything:

- **Bottom-weighted** (the template) — imagery on top, type stacked over a
  bottom scrim. Safest, works at every ratio.
- **Centered** — type in the middle over a full scrim. Use when there's no
  strong image, or the headline is the whole idea.
- **Split** — a colour block for type, imagery in the remainder. Best when the
  product needs to be seen clean and undarkened.

## Hierarchy

There must be an obvious first thing to look at. If the headline, the product
and the CTA are all shouting, the ad reads as noise at thumbnail size. Set the
headline large, everything else clearly smaller.

Squint at the preview. Whatever survives is what the ad communicates.

## Per-ratio work

A single layout won't be optimal at both 1:1 and 9:16 — 9:16 has far more
vertical room and a much tighter safe zone. Adjust with an attribute selector
rather than a second file:

```css
.ad-stage[data-ratio='9x16'] .ad-headline { font-size: calc(var(--u) * 10); }
.ad-stage[data-ratio='191x1'] .ad-subhead { display: none; }
```

Wide formats (`16x9`, `191x1`) are short: usually drop the subhead entirely.

## Checklist

- [ ] Everything inside `.ad-safe` (press `S`)
- [ ] Headline ≤ 8 words
- [ ] Text over a scrim wherever it crosses imagery
- [ ] Exactly one CTA
- [ ] Every size in `--u`, no `px`
- [ ] Checked at every format in the config, not just the first
