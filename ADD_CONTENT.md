# Brief

<!-- This section is the ad to build. Edit it, then run /build-ad.
     Everything below "# Reference" is documentation, not part of the brief.
     Ships pre-filled with a working example — replace it with your own. -->

**Name:** northwind-forgot-beans
**Format:** image
**Placement:** Instagram Reels, Facebook
**Ratios:** 9x16, 1x1
**Duration:** 24s
**Brand:** Elevia Services

**Angle:** problem-solution

**Audience:** Persona en busca o necesitando un seguro medico. Ejemplo de persona:
     - Quien es: Hispana, soltera o en pareja, vive en Miami. Estilista, mesera, conductora de apps o creadora de contenido. Sin seguro del empleador.
     - Que hace: Ingresos variables, vive del mes a mes con altibajos. Muy digital, resuelve todo por el celular.
     - Que le importa: Su independencia. No quedar en la quiebra por una emergencia médica. Odia el papeleo y lo complicado.

**Pain point:** No tengo seguro del trabajo y por mi cuenta parece imposible o carísimo.

**Product & offer:** Seguro medico.

**Hook:** "Un resbalón no debería costarte tus ahorros."

**CTA:** Descubre tu ayuda por WhatsApp

**Proof / claims allowed:**
- Cotiza gratis y sin compromisos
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
/build-ad
```

Reads the brief above, generates the ad into `ads/<name>/`, renders it, checks
the output and reports.
Pass overrides inline: `/build-ad ratios 9x16 and 1x1, skip render`.

To run one stage on its own: `/brief` validates this file without building,
`/generate` writes the ad without rendering, then `/render`, `/verify`,
`/report`. Afterwards, `/adjust` makes a targeted change and `/critique` grades
the design.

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
