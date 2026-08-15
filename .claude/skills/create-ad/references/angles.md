# Angles

The angle is the argument the ad makes. It's independent of format — the same
pain point becomes a different ad depending on which you pick, and the angle
decides the **structure**, not the styling.

Getting this wrong is the most common way a technically clean ad falls flat: a
testimonial written in third person, or an educational ad that opens with the
product instead of the question.

## problem-solution

The default. Works with every format.

**Structure:** the frustration, made specific → what removes it → the ask.

Spend most of the runtime on the problem, not the product. The viewer has to
recognise themselves before they care what you're selling. A vague problem
("coffee is hard") kills it; a scene does the work ("empty jar, 7am, Monday").

**Fails when:** the problem is stated in the brand's words rather than the
customer's, or the ad resolves the tension in the first two seconds.

## testimonial

One person's experience, first person throughout.

**Structure:** who they were before → what changed → what they'd tell you.

Never third person. "Customers love the freshness" is not a testimonial, it's a
claim. It also needs a *specific* detail to be believed — a time, a place, an
inconvenience. Perfectly positive reads as fake; one small complaint buys the
rest of it.

**Constraint:** a script you wrote is not a real customer's words. Keep it a
first-person device, never attribute it to a named or pictured real person, and
never fabricate a quote or a review. See `ugc.md`.

## educational

Teach the mechanism. Earns attention by being useful before it sells.

**Structure:** a question worth asking → the actual answer → why that means this
product. The lesson has to stand alone; if it's only true because you sell the
thing, it's not education.

Natural fit for `carousel` — one step per card.

**Fails when:** the "lesson" is a feature list wearing a hat.

## comparison

Against the alternative — including doing nothing, which is the real competitor.

**Structure:** the two options side by side → the difference that matters → the
ask. One axis of comparison only. Comparing on five dimensions convinces nobody.

**Constraint:** never name a competitor with claims you can't support, and never
invent their numbers. Comparing against "the usual way" is safer and usually
lands harder.

## social-proof

Volume as the argument: lots of people chose this.

**Structure:** the number or the crowd → what they have in common with the
viewer → the ask.

**Constraint:** this angle is nothing but claims. If the brief supplies no real
numbers, say so and propose a different angle rather than building it on
placeholders — a social-proof ad with `[count]` in it is not testable.

## founder-story

Built by someone who had the problem.

**Structure:** the personal frustration → the decision to fix it → what exists
now. First person, plain, no origin-myth grandeur.

Buys trust for new or unknown brands better than any other angle. Wasted on
brands the audience already knows.

## demo

Show it working. The weakest copy angle and often the strongest ad.

**Structure:** the thing, in use, with as little talk as possible. Text labels
what's happening; it doesn't argue.

Needs real footage or product imagery. **Don't pick this if the brief has no
assets** — a demo built from placeholder gradients demonstrates nothing.

## offer

The deal is the reason to act.

**Structure:** the offer, stated immediately and legibly → what you get → the
deadline or limit → the ask. No slow build; the offer is the hook.

**Constraint:** the offer must be exactly as the brief states it. Terms,
deadlines, and discount amounts are the highest-risk thing in this repo to get
creative with.

## myth-bust

Contradict something the audience believes.

**Structure:** the belief, stated fairly → why it's wrong → what's true instead.

The belief has to be one they actually hold, and stating it fairly is what makes
the correction land. A strawman reads as condescension.

**Constraint:** the correction has to be defensible. Don't bust a myth with an
assertion you invented.

## Choosing when the brief doesn't say

- No assets → avoid `demo`
- No real numbers → avoid `social-proof`
- Unknown brand → `founder-story` or `problem-solution`
- Strong, specific offer → `offer`
- Crowded category where the audience has already tried alternatives →
  `comparison` or `myth-bust`
- Anything else → `problem-solution`

## Angle and format

Independent, but some pairings are natural:

| Angle | Reaches for |
|---|---|
| `testimonial` | `ugc` |
| `educational` | `carousel` |
| `demo` | `video` |
| `offer` | `image` |
| `problem-solution` | any |

A mismatch isn't wrong — an educational carousel and an educational video are
both good. But a testimonial as a polished brand `video` fights itself: the
polish undercuts the credibility the angle depends on.
