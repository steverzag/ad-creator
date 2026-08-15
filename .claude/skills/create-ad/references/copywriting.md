# Ad copy

Layout gets attention. Copy is what converts it. Most weak generated ads are
weak here, not visually.

## The one rule

**One ad, one idea.** If you can't say what the ad is about in a single
sentence, it isn't about anything. A second idea doesn't add — it halves.

## Headlines

Under 8 words. Read at thumbnail size, on a phone, while scrolling.

Patterns that carry weight:

| Pattern | Example shape |
|---|---|
| Specific outcome | "Cold brew, ready when you wake up" |
| Named objection | "No subscription. No app. Just coffee." |
| Contrast | "Roasted Tuesday. On your counter Thursday." |
| Concrete number *(only if supplied)* | "Ships in 48 hours" |
| Direct question, if genuinely asked | "Still buying beans from a shelf?" |

Avoid: "Discover…", "Introducing…", "Elevate your…", "Unlock…",
"Revolutionary", "Game-changing", "The future of…", "Seamless".
These say nothing and read as generated.

## Specificity beats intensity

"Ridiculously fast delivery" is weaker than "Here Thursday."
Concrete nouns and real numbers outperform adjectives every time. If you have
no specifics, the fix is to ask the user for one — not to reach for a bigger
adjective.

## CTAs

A verb plus an object, 2–4 words. "Shop the roast", "Start your box",
"Get the guide". "Learn more" is the default you use when the offer is unclear
— treat it as a signal to sharpen the offer instead.

Exactly one CTA per ad.

## Structure by type

- **image** — headline does everything. Eyebrow adds context, subhead adds one
  supporting fact, CTA names the action. Cut anything else.
- **carousel** — hook, then one idea per card, then the ask. Card 1 is the ad.
- **video** — hook (0–2s), one benefit (2–10s), ask (10–15s).
- **ugc** — a person talking. See `ugc.md`; the rules are almost inverted.

## Brand voice

`brands/<name>.json` may carry a `voice` block with `tone`, `avoid`, and
`claims`. Read it before writing and honour it — especially `avoid`, which is
usually a list the user has already gotten tired of seeing.

## Claims

Never write a statistic, price, guarantee, rating, award, or testimonial the
user did not give you. This is the one place where an invented detail turns a
creative deliverable into a legal problem. If the layout needs one, use an
obvious placeholder and flag it in your summary.
