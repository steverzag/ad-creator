---
name: campaign-strategy
description: Plan a campaign's creative structure before any ad is built — buyer personas, the pain points that actually move them, and a mapped set of conceptually distinct ad concepts with formats and angles assigned. Use when the user wants a campaign rather than a single ad; asks for personas, audience research, ad concepts, a creative matrix or a production map; asks what ads they should run for a business or product; or supplies a website and wants the creative structure derived from it. Produces briefs the create-ad skill then builds.
---

# Campaign strategy

A campaign here is **one product line, one placement set, one language**, and a
set of ads that are *different from each other on purpose*. This skill decides
what that set contains. It writes strategy documents and briefs — never HTML,
never an ad.

"One product line" means one entry in the client profile's `business.lines`
(`brands/<name>.json`). Read that profile first: what the client is, where they
trade, what they sell and their socials are already in it, so this stage picks
from a list rather than interviewing the user again. What the profile
deliberately does *not* hold is claims — see below.

## Why a set, not an ad

Meta's delivery has moved the targeting decision into the creative: the ad's
content is what the retrieval system uses to find who it's shown to. The
practical consequence is that a campaign's reach is bounded by how many
*conceptually distinct* creatives it can feed — not by audience settings. The
current working guidance is 10–25 meaningfully different assets per campaign,
and the gap between advertisers testing many and few is large.

Two caveats that matter here:

- Those figures come from agency write-ups, not Meta documentation, and they
  drift. Treat them as the reason the method is shaped this way, not as fact.
- **None of them may ever appear in an ad.** Performance statistics about
  advertising are not claims about the client's product. See the claim rules
  below.

The useful part is the mechanism, and it survives the specifics: *distinct*
means a different person, a different problem, or a different argument. Fifteen
rewordings of one hook are one creative with fifteen coats of paint, and the
system reads them that way.

## Workflow

**The counts are inputs, not constants.** How many personas, how many pain
points each, how many concepts per pain point, and the minimum spread of angles
are agreed with the user before this starts — `/campaign` step 2 asks for them
and records the result in `campaign.md`. The recommended values appear below as
defaults for that question, never as a rule to enforce.

What *doesn't* move is the quality bar. A count is a target; the
differentiation test, the format+angle rule and the claim boundary are
constraints. When a target and a constraint disagree, **the constraint wins and
you say so** — deliver the smaller honest set and name what bound it. Padding to
hit a number is the one failure this stage can't recover from, because every
padded persona multiplies into padded pain points and padded concepts.

### 1. Personas — recommended 3–5

A persona earns its place by **deciding differently**, not by being a different
age. If two personas would be convinced by the same ad, they're one persona.

Build each from: who they are and what they do → what they're protecting →
**how they decide** (what triggers action, what stalls it) → the words they use
for the problem.

That last one does more work than the rest. The vocabulary gap between a brand
and its buyer is where most ads die — a person who says "no me alcanza" is not
reached by copy about "affordable coverage options".

`references/personas.md` covers the method and the failure modes.

### 2. Pain points — recommended 2–3 each

A pain point is a **moment**, not a category. "Worried about health costs" maps
to nothing; "the urgent care asked for $400 up front and I put it on a credit
card" is an ad.

Each needs: the problem in their words, the outcome they actually want, and
what they've already tried that failed. The third is what makes the ad
non-obvious — it tells you which objection the creative has to clear.

A persona with fewer real pain points than the agreed count gets the ones it
has. Say which persona came up short rather than inventing a third.

### 3. Concepts — recommended 3 per pain point

Each concept is one future ad: format, angle, hook, core message, CTA.

The rule that makes the set work: **within a pain point, no two concepts share
both a format and an angle.** Across the campaign, no two concepts share a
hook *shape* — three ads that all open with a rhetorical question are one ad.

That rule is what actually bounds this number. Four formats × the angles the
brief can support is the ceiling, and it drops fast: rule out `demo` with no
assets and `social-proof` with no figures and you may have four usable angles,
so a request for six concepts on one pain point can't be met without repeating a
pair. When that happens, say which angles were unavailable and why.

Format and angle are independent axes and both must vary. `references/creative-matrix.md`
covers how to spread them, and which cells are worth filling first when the
budget is smaller than the map.

The angle is the argument, and it decides the ad's structure. Read
`../create-ad/references/angles.md` before assigning them — what each angle
requires, and which ones a thin brief cannot support, is there and is not
repeated here.

### 4. Write it out

The `/campaign` command owns the output contract — the three files, their
shape, and the promote step. Follow it for structure; this skill decides what
goes in.

## Claim discipline

Campaign planning is where invented facts enter a project, because the strategy
document reads like analysis and analysis feels like it may assert things.

- **The claim boundary is the campaign's, not the concept's.** It's fixed once
  in `campaign.md` from sourced material, and every concept lives inside it.
- **It is fetched, never inherited.** The client profile caches the stable
  things — what they sell, where, in what languages. It caches no prices,
  offers, response times or testimonials, because a cached claim goes stale
  silently and every later campaign would inherit the stale copy. Read the
  line's page at planning time and date the boundary to that day.
- **A persona is a model, not a customer.** Never write a persona as though it
  were a real interviewed person, and never turn one into a testimonial. A
  first-person UGC script is a creative device — `angles.md` and `ugc.md` have
  the boundary.
- **An unsupported concept is worth mapping and worth flagging.** If the
  strongest idea for a pain point needs a price or a rating you don't have,
  map it, mark what it needs, and say so. Don't silently downgrade it to a
  weaker angle and don't fill the gap with a plausible number.
- Regulated categories — insurance, health, finance — need the user's
  compliance boundary stated, not assumed.

## Language

If the audience's language isn't the user's, **write the hooks and scripts in
the audience's language**, and keep the strategy prose in the user's. A hook
translated after the fact loses the idiom that made it a hook.

## What this skill does not do

- It doesn't build ads. `create-ad` does, from the briefs this produces.
- It doesn't set brand colour, type or voice. `brand-setup` does, and the brand
  must exist before briefs reference it.
- It doesn't judge finished creative. `critique-ad` does.

## References

- `references/personas.md` — building personas that differentiate, and pain
  points specific enough to hook
- `references/creative-matrix.md` — spreading format × angle for real
  diversity, and what to promote first
- `../create-ad/references/angles.md` — what each angle argues
- `../create-ad/references/platform-specs.md` — placements, ratios, durations
