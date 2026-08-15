# Platform specs

> Platforms change these without much notice. Treat this as a working default,
> and check the current spec before a large or paid delivery. Where a number
> matters commercially, say in your handoff which spec you built to.

## Formats in this repo

Named presets from `scripts/lib/config.mjs`:

| id | px | Where it goes |
|---|---|---|
| `1x1` | 1080 × 1080 | Feed (all networks), carousel cards |
| `4x5` | 1080 × 1350 | Meta/Instagram feed — tallest allowed, most screen |
| `9x16` | 1080 × 1920 | Stories, Reels, TikTok, Shorts |
| `16x9` | 1920 × 1080 | YouTube in-stream, landscape display |
| `191x1` | 1200 × 628 | Link previews, Google Display, right column |

Custom sizes: `{"id": "300x250", "width": 300, "height": 250}`.

## Safe zones

The creative is 1080 wide, but platform UI sits on top of it. `.ad-safe` in
`runtime/ad.css` encodes these; press `S` in preview to see the boundary.

**9:16 (Stories / Reels / TikTok)** — the strictest case.

- Top ~14% (≈250px of 1920): profile name, ad label, close button
- Bottom ~20% (≈340px): CTA bar and caption. On **Reels and TikTok** the
  interactive rail pushes this to ~35% — keep critical text above 65% height.
- Right edge ~12%: like/comment/share rail on TikTok and Reels
- Sides: 8% minimum

**4:5 and 1:1 feed** — no platform chrome over the creative itself, but leave
6% padding so nothing looks pinned to the edge, and expect the bottom to be
visually crowded by the caption below the frame.

The general rule: **anything the ad fails without goes in the middle 60%.**

## Duration

| Placement | Hard limit | What actually works |
|---|---|---|
| Reels / TikTok / Shorts | 90s / 10min / 60s | 15–30s; hook in the first 1s |
| Feed video | very long | 15s or less |
| YouTube skippable | 3min+ | 15–30s, brand in the first 5s |
| YouTube bumper | 6s | 6s, one idea only |
| Stories | 60s per card | 15s |

Default to **15s** unless there's a reason. UGC earns more room — 20–30s.

## Carousel

- 2–10 cards; 3–5 is the common sweet spot
- All cards must share one aspect ratio — 1:1 is safest
- Card 1 does all the work of earning the swipe

## File limits

- Image: JPG/PNG, under 30MB
- Video: MP4/MOV, H.264, AAC audio, under 4GB
- The renderer already outputs H.264 + `yuv420p` + faststart, which is the
  combination every platform accepts.

## Sound

Most feed video is watched muted. **Any spoken or written information must
also be on screen.** Captions are not an accessibility extra here; they are the
primary channel. This is why the UGC template burns them in.
