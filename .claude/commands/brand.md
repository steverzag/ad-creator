---
description: Create or edit a brand profile, then recompile brand.css into every ad that uses it
argument-hint: [brand name and what to change, e.g. "elevia: accent to gold"]
---

Work on a brand profile: **$ARGUMENTS**

If that's empty, ask which brand and what should change. List what's in
`brands/` so the answer is easy.

## 1. Edit the JSON, never the CSS

Brands live in `brands/<name>.json`. `ads/<slug>/brand.css` is **generated** —
hand edits there are silently reverted by the next `pnpm brand`, which is a
confusing way to lose work.

For a new brand, or for structural changes to colours, fonts, logo or voice,
invoke the **`brand-setup`** skill; it owns the field-by-field guidance.

Compiled tokens are a fixed set — `bg`, `fg`, `muted`, `accent`, `onAccent`,
`surface`, the two font stacks, two radii. A brand with more colours than that
has to map them onto those roles; extra shades belong in an ad's own `ad.css`
or in an asset, not invented as new tokens.

Fonts listed under `fonts.faces` must exist in `brands/assets/<brand>/`. A
variable font can declare a range (`"weight": "400 700"`). No CDNs — download
the file into the repo.

## 2. Recompile into every ad that uses it

**This is the step that gets missed.** `pnpm render` does not recompile
`brand.css`, so an edited brand JSON changes nothing on screen until you do
this — the ad exports with the old tokens and looks fine while being wrong.

Recompile the whole fleet, not just the ad in front of you — a brand edit that
lands in one ad and not its siblings is worse than not making it:

```bash
pnpm brand --all <name>     # every ad using this brand
pnpm brand --all            # every ad, each from its own brand
pnpm brand ads/<slug> <name>  # one ad, or to move it onto a different brand
```

`pnpm render` and `pnpm dev` both warn when an ad's `brand.css` is stale, so you
don't have to track this by hand — but they won't fix it, by design.

## 3. Re-render and look

A brand change is visual, so it isn't done until you've seen it. Follow
`/render`, then `Read` at least one exported PNG per affected ad.

Colour changes are where this matters most: a `muted` tone tuned for a light
ground goes illegible on a dark one, and an `accent` with poor contrast against
`onAccent` fails on the CTA — the one element that must stay readable. Check
those in the render, not in the hex values.

## 4. Report

- What changed in the JSON
- Which ads were recompiled, and which you re-rendered
- Anything that now fails contrast, with the format it fails in
- Any ad using this brand you did **not** recompile, and why
