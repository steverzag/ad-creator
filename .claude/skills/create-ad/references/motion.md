# Motion

Every animated ad is one paused GSAP timeline. The renderer scrubs it with
`timeline.seek(t)`, screenshots, and steps to the next frame. That is the whole
architecture, and it dictates the rules below.

## The determinism rules

1. **Everything goes on `tl`.** A bare `gsap.to()` outside the timeline is
   driven by the ticker, which never advances during capture. It will render as
   a frozen frame — the single most common way a video ad silently breaks.
2. **No CSS transitions or `@keyframes`.** They can't be scrubbed.
   `runtime/ad.css` disables them inside `.ad-stage` so this fails loudly.
3. **No `Date.now()`, `Math.random()`, or rAF-driven state.** Frame *n* must
   look the same on every render. Seed anything random at build time into a
   fixed array.
4. **`.set()`, not `.call()`.** Callbacks don't fire predictably when scrubbing
   backwards; `.set()` always resolves to the right state.
5. **`<video>` must be registered** with `ctx.video(el, { start })` or it will
   not seek with the timeline.

## Absolute times

Use the third argument — the absolute position on the timeline — rather than
chained delays:

```js
tl.from('.headline', { opacity: 0, y: 40, duration: 0.6 }, 0.35)
  .to('.headline',   { opacity: 0, duration: 0.3 },        4.4);
```

The `ad.js` then reads as a beat sheet. Retiming means changing one number
instead of unpicking a delay chain.

## `.from()` is the default

Author the element in its **final** position in CSS, then animate *from* an
offset. The last frame is correct by construction, and a broken timeline
degrades to a readable ad rather than an empty one.

## Timing that reads on a phone

| Move | Duration |
|---|---|
| Text in | 0.4–0.7s |
| Cross-fade between scenes | 0.3–0.5s |
| Word stagger | 0.04–0.08s |
| Slow push on a background | the full runtime, `ease: 'none'` |

Easing: `power3.out` for entrances, `power2.in` for exits, `back.out(1.6)` for
a CTA that should feel like it lands. `sine.inOut` for anything that loops.

Under 0.3s reads as a glitch at 30fps. Over 1s wastes runtime you don't have.

## Holds

Text needs to be **readable**, which is longer than it needs to be visible.
Roughly 0.3s per word, minimum 1.5s on screen after it finishes animating in.
A headline that animates for 0.6s and cuts at 1.2s has not been read.

## Splitting text

`ctx.split(el, 'words' | 'chars')` wraps each piece in a span and returns them
for staggering. Word-level nearly always looks better than char-level; chars
read as a screensaver unless the word is very short.

```js
const words = ctx.split(ctx.$('.ad-headline'), 'words');
tl.from(words, { yPercent: 110, opacity: 0, stagger: 0.06, ease: 'power3.out' }, 0.35);
```

`yPercent: 110` with `overflow: hidden` on the parent gives the mask-reveal
that reads as professionally made.

## Debugging

- Nothing moves in the export but preview is fine → animation isn't on `tl`
- The end frame is wrong → you used `.to()` where `.from()` was right
- Video layer is frozen → the `<video>` was never registered
- Judder → a duration that isn't a clean multiple of the frame interval
- Preview: `space` plays, `←`/`→` step one frame, `S` shows safe zones
