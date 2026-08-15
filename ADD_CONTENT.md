# Brief

<!-- This section is the ad to build. Edit it, then run /create-add.
     Everything below "# Reference" is documentation, not part of the brief.
     Ships pre-filled with a working example — replace it with your own. -->

**Name:** northwind-forgot-beans
**Format:** ugc
**Placement:** Instagram Reels, TikTok
**Ratios:** 9x16
**Duration:** 24s
**Brand:** demo

**Angle:** problem-solution

**Audience:** People who drink coffee at home daily and buy beans at the
supermarket. Not enthusiasts — they don't own a scale and don't want to.

**Pain point:** They run out of beans without noticing, and find out at 7am on a
weekday when there's no time to do anything about it.

**Product & offer:** Northwind Coffee subscription. Roasted to order, delivered
on a schedule you set. First bag free.

**Hook:** "I've run out of coffee on a Monday morning three times this year."

**Script:**
- Opens mid-sentence, first person, no product in frame
- The specific failure: standing at an empty jar before work
- What they tried: buying two bags at once, and forgetting anyway
- The shift: it just arrives before they run out, no thinking involved
- Soft close — "first bag's free, so you're not really risking anything"

**CTA:** Start your box

**Proof / claims allowed:**
- First bag free
- Roasted to order
- You choose the delivery schedule
<!-- ONLY facts listed here may appear in the ad. No invented stats,
     prices, ratings, or testimonials. Leave blank if you have none. -->

**Do not say:** artisanal, curated, elevate, journey, game-changing

**Assets:** none yet — use placeholder treatments

**Variants:** none

---

# Reference

<!-- Documentation. Not read as brief content. -->

## Running it

```
/create-add
```

Reads the brief above, generates the ad into `ads/<name>/`, and renders it.
Pass overrides inline: `/create-add ratios 9x16 and 1x1, skip render`.

## The fields

| Field | What it's for |
|---|---|
| **Name** | Folder slug under `ads/`. Lowercase, hyphens. |
| **Format** | `image`, `carousel`, `video`, or `ugc` — the *kind* of ad |
| **Placement** | Where it runs. Decides safe zones and length. |
| **Ratios** | `1x1`, `4x5`, `9x16`, `16x9`, `191x1`. One ad renders to several. |
| **Duration** | Seconds. `video`/`ugc` only. |
| **Brand** | Filename in `brands/` — supplies colours, fonts, voice |
| **Angle** | The *argument* the ad makes. See below. |
| **Audience** | Who it's for. Decides vocabulary and which objection to answer. |
| **Pain point** | The specific frustration. Specific beats broad. |
| **Product & offer** | What's sold, and the actual offer attached |
| **Hook** | The first line. Earns the next two seconds. |
| **Script** | Beats or full copy. Rough is fine — bullets work. |
| **CTA** | Verb + object, 2–4 words |
| **Proof / claims allowed** | **The only facts permitted on screen.** |
| **Do not say** | Banned words and claims |
| **Assets** | Files in the ad's `assets/`, or "none" for placeholders |
| **Variants** | What to vary for testing — change one thing per variant |

Format, Angle, Pain point, Hook and Script are the ones that must be filled in.
The rest are inferred from the brand and the request if you leave them out —
you'll be told what was assumed.

## Angles

The angle is the *shape of the argument*, independent of format. The same pain
point sells very differently depending on which you pick.

| Angle | The argument |
|---|---|
| `problem-solution` | Here's the frustration, here's what removes it |
| `testimonial` | Someone like you already made this work |
| `educational` | Here's how this actually works / why the usual way fails |
| `comparison` | Against the alternative, including doing nothing |
| `social-proof` | Lots of people chose this |
| `founder-story` | Built by someone who had the problem |
| `demo` | Watch it work, no argument needed |
| `offer` | The deal itself is the reason to act now |
| `myth-bust` | The thing you believe about this is wrong |

Unsure? `problem-solution` is the safe default and works with every format.

Angle and format are independent choices — a testimonial can be a static image,
an educational ad can be a carousel. But some pairings are natural:
`testimonial` → `ugc`, `educational` → `carousel`, `demo` → `video`.

## On claims

**Proof / claims allowed** is a hard boundary, not a suggestion. Nothing goes on
screen that isn't in the brief, the brand file, or the product description.
Prices, percentages, ratings, delivery times, awards and customer quotes are
invented easily and are exactly the things that cause real problems.

If a layout wants proof you don't have, you'll get an obvious placeholder
(`"[rating]"`) and a note — never a plausible-looking number.

UGC is a first-person creative device. A script written for a brand is not a
real customer's testimonial, and won't be presented as one.
