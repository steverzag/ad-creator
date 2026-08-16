---
name: create-ad
description: Generate an advertisement as a self-contained HTML folder in ads/, for any of the four supported types — image, carousel, video, or UGC. Use whenever the user asks for an ad, creative, banner, promo, spot, or campaign variant; asks to restyle or retarget an existing ad to another format, brand, or length; or asks for ad copy that will end up on screen. Handles the brief, the copy, the layout, the motion, and hands off to render-ad for export.
---

# Creating an ad

An ad is a folder in `ads/<slug>/` containing `index.html`, `ad.css`, `ad.js`,
`brand.css` and `ad.config.json`. It previews in a browser and exports to the
PNG or MP4 a platform actually accepts.

## Workflow

### 0. Check for a written brief

If `ADD_CONTENT.md` exists and its `# Brief` section is filled in, that **is**
the brief — skip step 1 and read it instead of asking. The `/build-ad` command
does this automatically. Inline requests still go through step 1.

### 1. Settle the brief before writing markup

You need five things. Infer what you reasonably can from the request and the
brand profile; ask only about what genuinely changes the creative:

| | Why it matters |
|---|---|
| **Product / offer** | Without the specific offer the copy defaults to vague hype |
| **Audience** | Decides vocabulary and what objection to answer |
| **One takeaway** | An ad carries exactly one idea; a second idea halves both |
| **Action** | The CTA verb, and where it goes |
| **Placement** | Decides type and format — see `references/platform-specs.md` |

If the user gave a one-liner ("make me an ad for my coffee subscription"),
don't interrogate them. Pick sensible defaults, state your assumptions in one
short block, and build. A concrete ad they can react to beats a questionnaire.

**Never invent claims.** No statistics, prices, ratings, guarantees, award
names, or testimonials that the user didn't supply. If a layout wants social
proof and you have none, use a placeholder that is obviously a placeholder
(`"[rating]"`), and say so.

### 2. Choose the angle and the type

The **angle** is the argument the ad makes — problem-solution, testimonial,
educational, comparison, and so on. It decides the ad's structure, so settle it
before the layout. `references/angles.md` covers what each one requires, which
ones a thin brief can't support, and how to pick when the brief is silent.

Then the **type**:

| Type | Use when | Default formats |
|---|---|---|
| `image` | One idea, one frame. Cheapest to produce and test. | `1x1`, `4x5` |
| `carousel` | A sequence: steps, range, before/after, objections. | `1x1` |
| `video` | Motion or a designed reveal. Brand-led. | `9x16` |
| `ugc` | Should look creator-shot, not brand-made. | `9x16` |

Read the matching file in `references/` for the beat structure of that type —
they differ a lot, and the structure is most of the quality.

### 3. Scaffold

```bash
pnpm new <type> <slug> --brand <brand> --formats 1x1,9x16
```

This copies the template, writes `ad.config.json`, and compiles `brand.css`
from `brands/<brand>.json`. If the brand doesn't exist yet, use the
`brand-setup` skill first, or omit `--brand` to fall back to neutral tokens.

### 4. Write the ad

Edit the scaffolded files. The template is a starting structure, not a
constraint — replace the markup freely, but keep these invariants:

- **All content inside `.ad-safe`.** Platform UI covers the edges. The numbers
  are in `references/platform-specs.md`; press `S` in the preview to see them.
- **Size in `--u`, never in `px`.** `--u` is 1% of the stage's smaller side, so
  one layout survives every aspect ratio. A `px` value is a bug at 9:16.
- **No CSS transitions or `@keyframes`.** They can't be scrubbed, so they don't
  render. `runtime/ad.css` blocks them; use GSAP. See `references/motion.md`.
- **Text sits on a scrim** whenever it overlaps imagery, or it will be
  illegible on some frames.
- **Copy stays short.** Headline ≤ 8 words. Everything is read at thumbnail
  size on a phone.

For copy, read `references/copywriting.md`. It is the difference between an ad
that looks designed and one that works.

For the layout itself, read `references/visual-design.md` — composition,
hierarchy, type scale, colour proportion, and the failure modes that make an ad
look templated. It also covers why a layout tuned at 1:1 grows a dead band at
9:16, which is the most common defect in this project's output.

### 5. Preview, then export

```bash
pnpm dev      # index of every ad; space plays, S shows safe zones
```

Look at it before declaring it done — especially motion, where timing is
invisible in source. Then hand off to the `render-ad` skill, or:

```bash
pnpm render ads/<slug>
```

## Variants

Testing needs several ads that differ in one dimension. Generate them as
separate folders with a shared prefix (`sale-hook-a`, `sale-hook-b`) and change
**one** variable between them — headline, or image, or CTA, never several at
once. Say which variable you varied.

## Anatomy

```
ads/<slug>/
├── index.html        structure; loads runtime, brand.css, ad.css, ad.js
├── ad.css            this ad's styling — layout, per-ratio adjustments
├── ad.js             AdRuntime.define({...}); the GSAP timeline for motion
├── brand.css         generated — regenerate with `pnpm brand`, don't edit
├── ad.config.json    type, formats, duration, fps, audio
├── assets/           images, footage, audio for this ad
└── out/              render output (gitignored)
```

## References

- `references/angles.md` — what each angle argues and how it shapes structure
- `references/platform-specs.md` — sizes, safe zones, durations, file limits
- `references/copywriting.md` — hooks, headline patterns, CTAs, what to avoid
- `references/visual-design.md` — composition, hierarchy, type, colour, space
- `references/motion.md` — GSAP patterns, timing, the determinism rules
- `references/image.md`, `carousel.md`, `video.md`, `ugc.md` — per-type structure

When the ad is built and rendered, the `critique-ad` skill grades the output
against a rubric and fixes what's weak. Worth a pass before delivery.
