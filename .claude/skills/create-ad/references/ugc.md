# UGC ads

UGC works because it doesn't look like an ad. Every instinct that makes a good
brand video — polish, symmetry, restraint, a strong logo moment — actively
hurts here. This is the one type where you deliberately make it rougher.

Read `motion.md` for the export rules; they still apply.

## Register

| Brand video | UGC |
|---|---|
| Third person, about the product | First person, about an experience |
| Centered, art-directed | Off-centre, handheld, imperfect |
| Brand font | System/default-looking type |
| Logo early | Logo last, briefly, or not at all |
| Polished VO | Someone talking, unscripted-sounding |

## The script is the asset

Write `CAPTIONS` in `ad.js` first — it is simultaneously the voiceover and the
burned-in subtitles. If the script doesn't work as plain text, no amount of
motion saves it.

The arc, roughly 20–30s:

1. **Hook (0–3s)** — a first-person claim or a mid-sentence entry.
   "I tried four of these and every one quit on me."
2. **Problem (3–8s)** — the specific frustration, in their words.
3. **Discovery (8–14s)** — how they found it. Casual, no product beauty shot.
4. **Proof (14–20s)** — the one concrete thing that changed.
5. **Ask (20–24s)** — soft. "Just try it", not "Shop now".

## Sounding human

- Contractions everywhere. "I haven't" not "I have not".
- Fragments are correct. Start sentences with "and" or "so".
- Specific, slightly odd details read as true: "took about ten seconds",
  "it's been on my counter since March".
- Cut every marketing verb. Nobody says "elevate" out loud.
- One small negative buys the rest: "the packaging is ugly, but".

## Captions

Non-negotiable — most UGC is watched muted, and the captions *are* the ad.

- Big, bottom third, above the platform UI
- All caps, heavy weight, black stroke — legible over any footage
- One short phrase at a time, 2–3s per cue
- Highlight the emphasis word in the accent colour (`*asterisks*` in the cue)
- Cues are placed with `tl.set()`, so they scrub correctly

## Handheld feel

A slow `sine.inOut` yoyo drift with overscan on the container. Subtle — the
goal is "filmed by a person", not "shaky". Never a shake or a jump cut.

## Footage

Swap the placeholder for real b-roll and register it so it seeks with the
timeline:

```html
<video class="ad-media" src="assets/broll.mp4" muted playsinline></video>
```
```js
ctx.video('.ad-media', { start: 0 });
```

Without registration the video renders as a frozen first frame.

## Disclosure

UGC-*style* content made by the brand is not a real testimonial. Never write
copy that presents a fabricated person as a genuine customer, and never invent
a review or a result. Keep it as a first-person creative device, and tell the
user that a real endorsement needs a real creator and the platform's paid
partnership disclosure.

## Checklist

- [ ] Script reads as speech, out loud
- [ ] Hook lands in the first 3s, first person
- [ ] Captions on every line of speech, legible over any frame
- [ ] Brand appears only at the end
- [ ] Drift is subtle
- [ ] Nothing presented as a real customer's testimonial
