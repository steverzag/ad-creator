# Video ads

Brand-led motion. Designed, deliberate, clearly made by the company. (For the
opposite register, see `ugc.md`.)

Read `motion.md` first — it has the rules that keep the export deterministic.

## The 15-second beat sheet

| Time | Beat | Job |
|---|---|---|
| 0.0–2.0s | **Hook** | Stop the scroll. One line, on screen by frame 10. |
| 2.0–9.0s | **Body** | One benefit. Show it if you can, state it if you can't. |
| 9.0–13.0s | **Endcard** | Logo, offer, CTA — held long enough to read. |
| 13.0–15.0s | **Hold** | The endcard stays up. Don't animate over the ask. |

Scale proportionally for 6s (hook and endcard only) or 30s (two body beats).

## The first second decides everything

The hook is not a title card and not a logo. It's the reason to keep watching,
and it needs to be legible before the viewer's thumb has decided.

- Text on screen by ~0.3s
- Never open on a fade from black — it reads as buffering
- Never open on the logo; brand belongs at the end
- Motion in frame from frame 1: a push, a reveal, something arriving

## One idea per scene

Each scene gets one line of text. Two competing lines means neither is read.
Cross-fade between scenes rather than stacking — the previous scene must be
fully out before the next is in.

## Legibility

The most common failure in a generated video ad is text that is technically on
screen but never actually readable:

- Hold text for ~0.3s per word after it finishes animating in, minimum 1.5s
- Text over footage always needs a scrim
- Big. Bigger than looks right on a desktop monitor — it will be viewed at
  phone size in a feed.

## Audio

Optional and secondary. Set `"audio": "assets/track.mp3"` in `ad.config.json`
and the renderer muxes it. The ad must work fully muted regardless — assume it
will be.

## Endcard

The frame most likely to be on screen when the viewer decides. It needs the
brand, the offer in one line, and the CTA. Give it 3+ seconds and stop moving.

## Checklist

- [ ] Hook text legible before 0.5s
- [ ] Every animation on `tl`
- [ ] Each text block held long enough to read
- [ ] Works with no sound
- [ ] Endcard held ≥ 3s, static
- [ ] Last frame is the endcard, not a fade-out
- [ ] Previewed at real speed, not just scrubbed
