# The creative matrix

How to turn personas × pain points into a set of ads that are actually
different from each other, and which ones to build when you can't build them
all.

## The three axes

Each concept picks one value on each. They're independent — that's what makes
the matrix large enough to be useful.

| Axis | Values | Decides |
|---|---|---|
| **Person** | the personas | who recognises themselves |
| **Argument** | the angle | the ad's structure |
| **Artefact** | the format | how it's produced and consumed |

A fourth thing varies but isn't an axis: the **hook**, which is the concrete
execution. Two concepts identical on all three axes with different hooks are
one concept and a rewrite.

## Diversity rules

Applied in order of how much they matter:

1. **Different person or different problem.** This is the only axis the
   retrieval system can act on strongly, because it changes who the ad reads as
   being *for*. A campaign covering five pain points beats one covering two, at
   the same ad count.
2. **Within a pain point, never repeat a format+angle pair.** Three concepts on
   one pain point means three distinct pairs — say `image`/`problem-solution`,
   `ugc`/`testimonial`, `carousel`/`educational`.
3. **Across the campaign, vary hook shape.** Question, statement, number,
   scene, direct address, contradiction. If half the map opens with a
   rhetorical question, the map is narrower than its row count suggests.
4. **Spread formats across the whole campaign, not evenly per cell.** See the
   mix below.

The failure this prevents: a map with thirty rows where twenty-eight are
"problem-solution, image, question hook, different adjective".

## Format mix

Not an even split — production cost and placement differ enormously.

| Format | Share of a map | Because |
|---|---|---|
| `image` | ~40% | Cheapest to produce and to iterate. Carries a single idea well. |
| `ugc` | ~25% | Highest trust for a testimonial or a first-person objection |
| `carousel` | ~20% | The only format that can hold a sequence or handle several objections |
| `video` | ~15% | Most expensive to render and to get right. Reserve for demo or a designed reveal. |

Two constraints from `angles.md` bite here and should be checked at mapping
time, not discovered at build time:

- **`demo` needs real assets.** No footage or product imagery, no demo concept.
- **`social-proof` needs real numbers.** If the claim boundary has none, the
  concept is unbuildable — map it, mark it blocked on proof, and don't
  substitute a placeholder-filled version.

## Angle spread

The minimum spread of distinct angles across the campaign is agreed in
`/campaign` step 2; four is the recommended floor, since below it the set stops
being diverse in the way that matters. Some angles map naturally onto particular
pain points:

| The pain point is… | Reach for |
|---|---|
| A misconception about cost or eligibility | `myth-bust` |
| Prior failure with an alternative | `comparison` |
| Not knowing how the thing works | `educational` |
| Fear of a specific outcome | `problem-solution` |
| Doubt that people like them do this | `testimonial` |
| Having decided but not acted | `offer` |

Note the last row: *doing nothing* is the real competitor in most categories,
and `comparison` against inaction is usually stronger than against a named
rival — and safer, since competitor claims can't be sourced.

## Sizing the map

The size is **personas × pain points × concepts**, and all three are agreed with
the user in `/campaign` step 2 rather than fixed here. At the recommended
defaults — 3–5 personas, 2–3 pain points each, 3 concepts per pain point — that
lands between 18 and 45.

Anywhere in that band is a good size for a **map**: a one-line concept costs
almost nothing, and having the full field on paper is what makes the promoted
subset a choice rather than whatever got written first.

It is not the right size for a build queue, and that asymmetry is worth stating
when the numbers are agreed. A 24-second video is roughly 720 frames at ~4
frames/second of render time; a map built end to end is hours. Mapping wide and
promoting narrow costs almost nothing. Mapping narrow costs options you can't
recover without re-running the stage.

### When a requested count can't be met

Two ceilings bind before appetite does, and both are worth naming rather than
quietly rounding down:

- **Personas** are capped by the differentiation test in `personas.md`. Two
  personas the same ad would convince are one persona.
- **Concepts per pain point** are capped by the format+angle rule. Four formats
  × the angles this brief can support is the ceiling, and unavailable angles cut
  it fast — no assets rules out `demo`, no figures rules out `social-proof`. If
  only four angles survive, a fifth concept on one pain point has to repeat a
  pair, which makes it a variant rather than a concept.

Deliver the smaller honest set, say which ceiling bound it, and say what would
lift it — usually assets, or a claim the client can substantiate.

## What to promote first

When the map is larger than the budget, promote for **coverage**, not for
favourites:

1. **One per pain point** before a second on any of them. Breadth across
   problems is the axis that matters most.
2. **Cheapest format that carries the argument.** An `image` that lands beats a
   `video` that gets deferred. Motion is worth it where the angle needs
   sequence or reveal.
3. **Fully-sourced concepts before placeholder-dependent ones**, so the first
   batch ships without waiting on the client for a number.
4. **Then depth**: a second and third concept on whichever pain point the first
   round proved.

A first batch of 8–12 across every pain point is a real test. Fifteen concepts
on one pain point is one test run fifteen times.

## Recording it

Every concept goes in the production map in `strategy.md` whether promoted or
not, with a `Status`. The unpromoted rows are the campaign's backlog — when a
pain point proves out, the next concepts on it are already written down and
already known to be distinct from what shipped.
