# Carousel ads

A carousel is a sequence, not a gallery. If the cards could be shuffled without
loss, it should have been an image ad.

## Structure

All slides live in one `index.html` as `<section class="ad-slide">` elements.
The runtime finds them; the renderer exports one numbered PNG per slide. Adding
a card means adding a section — no config change.

3–5 cards. Ten is allowed and almost always worse.

## The shapes that work

| Shape | Cards |
|---|---|
| **Steps** | how it works, one step per card |
| **Range** | one product per card, for a line-up |
| **Objections** | one doubt answered per card |
| **Before / after** | the state, the fix, the result |
| **Story** | setup, turn, payoff |

Pick one and commit. Mixing them is what makes a carousel feel arbitrary.

## Card 1 carries the ad

Most people never swipe. Card 1 must work as a standalone image ad **and**
create a reason to continue. An explicit swipe affordance (`Swipe →`, a
number, a cropped element bleeding off the right edge) measurably helps.

Never put the payoff on card 1. Never make card 1 a title slide — "Our 2025
Collection" is a wasted impression.

## Continuity

The set must read as one object:

- Same layout skeleton on every card — type in the same place, same size
- One visual system: consistent treatment, consistent colour
- Vary the *content*, not the *structure*

Number the cards (`01`, `02`) when the order carries meaning. Skip numbering
when it doesn't — it implies a sequence that isn't there.

## The last card

The ask. Restate the offer in one line, put the CTA on it, and make it visually
distinct from the others so the end of the sequence is unmistakable.

## Checklist

- [ ] Card 1 stands alone and earns the swipe
- [ ] One shape, held across all cards
- [ ] Consistent layout skeleton; only content changes
- [ ] Last card has the single CTA
- [ ] Every card inside `.ad-safe`
- [ ] Preview shows the strip side by side — check it reads left to right
