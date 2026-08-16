---
name: brand-setup
description: Create or edit a client profile in brands/ — colours, fonts, logo, voice, and the business's product lines and socials — that ads compile their styling from and campaigns read their scope from. Use when the user wants to add a new brand or client, points at a client's website to set one up, changes brand colours or fonts across ads, sets up brand assets, re-skins an existing ad to a different brand, updates what a client sells, or asks why an ad doesn't match their brand.
---

# Brand profiles

A brand is one JSON file in `brands/<name>.json` — **the whole client profile**,
not just its colours. Its `colors`, `fonts` and `radius` compile to a plain
`brand.css` inside each ad folder, so an ad stays a static page with no runtime
lookup. `business`, `logo` and `voice` compile to nothing; they're read by the
skills that plan campaigns and write copy.

That split matters when editing: adding or changing anything outside
`colors`/`fonts`/`radius` leaves every compiled `brand.css` correct, so no
recompile is needed. Changing a colour or a font means recompiling the fleet.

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

## Building one from a URL

Given the client's website, read it rather than asking. One fetch yields most
of the file, and doing it here is what stops `/campaign` asking later for
things the project has already seen.

Get the **design tokens from the stylesheet, not from a screenshot**. Modern
sites declare the whole palette as custom properties; a markdown conversion of
the page strips them, so fetch the CSS asset itself and read `--color-*` and
the font stacks out of it. That's exact, and eyeballing hexes isn't.

Then map what you found onto the six roles below — a site palette is always
larger than the token set, and the leftovers belong in an ad's `ad.css`.

## What the business block is for

`business` is the client's stable identity: what they are, where they trade,
what they sell, and where each line lives.

```json
"business": {
  "what": "Independent insurance and financial agency",
  "operates": "Licensed in Florida only",
  "languages": ["en", "es"],
  "socials": { "instagram": "…", "facebook": "…" },
  "lines": [
    { "id": "health", "name": "Health Insurance",
      "url": "https://…/health-insurance/",
      "covers": "ACA marketplace plans and supplements" }
  ]
}
```

`lines` is the important one: a campaign is scoped to exactly one of them, so
this is the list `/campaign` offers instead of asking what the client sells.

**Stable facts only.** Prices, offers, response times, savings figures and
testimonials do not go here, however tempting — a cached claim goes stale
silently and every future campaign inherits it. Those are fetched fresh from
the line's `url` when a campaign is planned, dated at that moment. Caching the
stable half is what makes fetching the volatile half cheap: the profile hands
over the exact URL to read.

`covers` is routing information — enough to pick a line. It is **not** copy and
it is not claim-authorized, even where it's quoted from the site.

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
