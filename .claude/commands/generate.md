---
description: Scaffold and author an ad's files from a brief — stops before rendering
argument-hint: [optional overrides, e.g. "ratios 9x16 and 1x1"]
---

Build the ad files. **Stop before rendering** — `/render` and `/verify` own that.

Inline overrides for this run (may be empty): **$ARGUMENTS**
These win over the brief. Say which fields they changed.

## 1. Get the brief

From @ADD_CONTENT.md if its `# Brief` section is filled in, otherwise from the
request and this conversation. Validate it as `/brief` does — required fields,
contradictions, the claim boundary — and stop if a required field is missing.

If `# Brief` is still the shipped example when the user clearly meant their own,
say so rather than generating the example.

## 2. Settle angle and format before markup

The **angle** is the argument (problem-solution, testimonial, educational…) and
it decides structure. The **format** is the artefact. They're independent.

Read `references/angles.md` for what this angle requires, then the file for this
format — `image.md`, `carousel.md`, `video.md` or `ugc.md`. The structure is
most of the quality.

Some angles can't be built from a thin brief: `social-proof` with no real
numbers, `demo` with no assets. Say so and propose another rather than filling
the gap with placeholders.

## 3. Scaffold

```bash
pnpm new <format> <name> --brand <brand> --formats <ratios>
```

This fails if `ads/<slug>` already exists — pick another slug or clear the old
one deliberately. It sets only name, type, brand and formats.

**Duration is not applied by scaffolding.** If the brief gives one, edit
`duration` in `ad.config.json` and match the timeline to it, or the ad renders
at the template's default length.

If the brand doesn't exist yet, run `/brand` first, or omit `--brand` for
neutral tokens.

## 4. Write it

Invoke the **`create-ad`** skill and follow it — it owns the craft. Read
`references/copywriting.md` before the copy and `references/visual-design.md`
before the layout.

The template is a starting structure, not a constraint. Replace the markup
freely; keep the invariants:

- Size in `--u`, never `px`
- Content inside `.ad-safe`
- Animation on the paused GSAP timeline — no CSS transitions or `@keyframes`
- Nothing non-deterministic in a timeline
- Text over imagery sits on a scrim
- No CDNs — assets local, `brand.css` generated

The Script is the source for on-screen copy — tighten it to ad length, keep its
substance and its specifics. Don't replace the user's Hook with your own; build
it as written and say why you'd change it.

A layout tuned at one ratio does not scale to another. Do the per-ratio work now
with attribute selectors, not a second file — you'll confirm it at `/verify`.

## 5. Hand off

Report where the ad is, what you assumed, and any placeholder standing in for
proof you weren't given.

Then say what's next: `/render` to export, or `/verify` to export and check the
pixels. **You have not looked at this ad yet** — say that plainly rather than
implying it's finished.
