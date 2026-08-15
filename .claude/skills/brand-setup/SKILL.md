---
name: brand-setup
description: Create or edit a brand profile in brands/ — colours, fonts, logo, and voice — that ads compile their styling from. Use when the user wants to add a new brand or client, change brand colours or fonts across ads, set up brand assets, re-skin an existing ad to a different brand, or asks why an ad doesn't match their brand.
---

# Brand profiles

A brand is one JSON file in `brands/<name>.json`. It compiles to a plain
`brand.css` inside each ad folder, so an ad stays a static page with no runtime
lookup.

## Creating one

Copy `brands/_template.json` and fill it in. `brands/demo.json` is a working
example that needs no asset files.

```json
{
  "name": "Northwind Coffee",
  "url": "northwind.coffee",
  "colors": {
    "bg": "#14100d",
    "fg": "#fdf6ee",
    "muted": "rgb(253 246 238 / 0.68)",
    "accent": "#e0653a",
    "onAccent": "#14100d",
    "surface": "rgb(253 246 238 / 0.1)"
  },
  "fonts": { "display": "Söhne", "body": "Söhne", "faces": [] },
  "voice": { "tone": "...", "avoid": ["..."], "claims": "..." }
}
```

Every field is optional and falls back to a neutral default.

## The colour roles

| Token | Role |
|---|---|
| `bg` | Stage background behind everything |
| `fg` | Primary text |
| `muted` | Secondary text — use an alpha value, not a grey |
| `accent` | CTA fill, highlights. **One** accent. |
| `onAccent` | Text on the accent — must clear 4.5:1 against it |
| `surface` | Cards and chips over the background |

Check `fg` on `bg` and `onAccent` on `accent` for contrast. Ad creative is
viewed small, in sunlight, at a glance — low contrast fails in the field long
before it fails a checker.

## Fonts

Put files in `brands/assets/<brand>/` and list them under `fonts.faces`:

```json
"faces": [
  { "family": "Söhne", "src": "northwind/Sohne-Buch.woff2", "weight": 400 },
  { "family": "Söhne", "src": "northwind/Sohne-Dreiviertelfett.woff2", "weight": 700 }
]
```

`woff2` is preferred. Fonts must be **local files** — a CDN link makes renders
non-reproducible and fails offline. If the user has no font files, leave
`faces` empty and set `display`/`body` to `null`; the system stack is a
perfectly good default and won't silently render as Times.

Confirm the licence permits embedding before vendoring a commercial font.

## Voice

`voice` is read by the `create-ad` skill before it writes copy. It's the
highest-leverage field in the file — `avoid` in particular is usually a list of
words the user is sick of seeing.

## Applying to an ad

```bash
pnpm new image spring-sale --brand northwind   # at creation
pnpm brand ads/spring-sale northwind           # re-skin, or pick up edits
```

`brand.css` is generated. Never hand-edit it — edit the JSON and recompile, or
the next `pnpm brand` silently reverts the change. Ad-specific styling that
isn't brand-level belongs in the ad's own `ad.css`.

## Changing a brand everywhere

Edit the JSON, then recompile each affected ad and re-render:

```bash
pnpm brand ads/<slug> <brand> && pnpm render ads/<slug>
```
