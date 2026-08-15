---
description: Build an ad from the brief in ADD_CONTENT.md — parse it, generate the ad folder, render it
argument-hint: [optional overrides, e.g. "ratios 9x16 and 1x1, skip render"]
---

Build the ad described in @ADD_CONTENT.md.

Inline overrides for this run (may be empty): **$ARGUMENTS**
These win over the file. Say which fields they changed.

## 1. Read the brief

Only the `# Brief` section is the brief. Everything under `# Reference` is
documentation — never treat it as ad content.

If `# Brief` is missing, empty, or still the shipped example when the user
clearly meant their own, stop and say so rather than generating the example.

## 2. Validate

**Must be present** — ask for any that are missing, don't invent them:

- Format (`image` | `carousel` | `video` | `ugc`)
- Angle
- Pain point
- Hook
- Script

**Infer if absent**, then state what you assumed in one short block:

- Name → slug from the hook or product
- Ratios → the type's default (`image` 1x1+4x5, `carousel` 1x1, `video`/`ugc` 9x16)
- Duration → 15s video, 24s UGC
- Brand → the only file in `brands/`, or ask if there are several
- Placement, Audience, CTA → from the brand and the offer

Flag contradictions instead of silently resolving them: a `Duration` on an
`image`, a 6s `ugc`, ratios that fight the stated placement.

## 3. Fix the claim boundary before writing

List the facts allowed on screen: **Proof / claims allowed**, plus the product
and offer as stated. Nothing else may appear — no prices, percentages, ratings,
delivery windows, awards, or customer quotes that aren't on that list.

Where a layout wants proof the brief doesn't supply, use a visibly fake
placeholder (`"[rating]"`) and name it in your report. Never a plausible number.

Honour **Do not say** literally, and the brand's `voice.avoid` alongside it.

## 4. Generate

Invoke the **`create-ad`** skill and follow it — it owns the craft. Read
`references/angles.md` for how this angle shapes the structure, plus the file
for this format. Skip the skill's brief-gathering step; the brief is above.

Scaffold, then write the real ad:

```bash
pnpm new <format> <name> --brand <brand> --formats <ratios>
```

Scaffolding sets only name, type, brand and formats. **Duration is not applied**
— if the brief gives one, edit `duration` in the ad's `ad.config.json` and match
the timeline to it, or the ad renders at the template's default length.

The Script is the source for on-screen copy — tighten it to ad length, keep its
substance and its specifics. Don't replace the user's Hook with your own; if you
think it's weak, build it as written and say why in your report.

## 5. Verify — do not skip

Render, then **look at the output**:

```bash
pnpm render ads/<name>
```

`Read` the exported PNG (or the poster and a mid-timeline frame for motion).
Exit code 0 means the encoder ran, not that the ad is right.

For motion, check a frame from each beat rather than re-encoding repeatedly —
CLAUDE.md describes the single-frame seek trick.

If the render exposes a bug in shared behaviour, fix it in `runtime/`, not by
patching this one ad.

Skip rendering only if the overrides said to.

## 6. Report

- Where it is, and what was exported
- Which fields you inferred or overrode
- Any placeholder standing in for proof you weren't given
- One honest note on the weakest part of the creative — the hook, the CTA, or
  the fact that it's carrying placeholder art

Then, if the brief is one the user will iterate on, offer to vary a single
element rather than regenerating the whole ad.
