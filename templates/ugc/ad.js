/* ============================================================
   UGC ad.

   The script is the asset. Write CAPTIONS first — it doubles as the
   voiceover script and as the burned-in subtitles, which is how real
   UGC ads are consumed (most viewers watch on mute).

   Each cue is [startSeconds, endSeconds, text]. Wrap the word you want
   highlighted in *asterisks*.
   ============================================================ */

const CAPTIONS = [
  [0.4, 2.6, 'I tried *four* of these'],
  [2.6, 5.0, 'and every one of them *quit* on me'],
  [5.2, 7.8, 'this is the *first* one that stuck'],
  [8.0, 10.6, 'took about *ten seconds* to set up'],
  [10.8, 13.4, "and I haven't *touched it* since"],
  [13.6, 16.0, 'genuinely, just *try it*'],
];

AdRuntime.define({
  type: 'ugc',
  duration: 20,
  fps: 30,

  build(tl, ctx) {
    const { $, split } = ctx;

    /* If you swapped the placeholder for real footage, register it here so
       the renderer seeks the video alongside the timeline:
         ctx.video('.ad-media', { start: 0 }); */

    /* ---- captions ---------------------------------------------------
       Built as one element per cue, shown and hidden with tl.set() at
       absolute times. Using set() rather than call() matters: it survives
       scrubbing in both directions, which call() does not. */
    const track = $('.captions');
    for (const [start, end, text] of CAPTIONS) {
      const cue = document.createElement('p');
      cue.className = 'caption';
      cue.innerHTML = text.replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
      track.appendChild(cue);

      tl.set(cue, { autoAlpha: 1 }, start)
        .from(cue, { y: 14, duration: 0.18, ease: 'power2.out' }, start)
        .set(cue, { autoAlpha: 0 }, end);
    }

    /* ---- hook sticker ----------------------------------------------- */
    tl.from(
      '.sticker',
      { opacity: 0, scale: 0.9, duration: 0.4, ease: 'back.out(2)' },
      0.2
    ).to('.sticker', { opacity: 0, duration: 0.3 }, 6.5);

    /* ---- handheld drift ---------------------------------------------
       A slow yoyo, not a shake. Repeats scrub deterministically, so this
       is safe to run for the whole duration. */
    tl.to(
      '.handheld',
      {
        xPercent: 1.2,
        yPercent: -1,
        rotation: 0.4,
        scale: 1.03,
        duration: 6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      },
      0
    );

    /* ---- endcard ----------------------------------------------------- */
    const askWords = split($('.endcard .ad-headline'), 'words');
    tl.to('.endcard', { opacity: 1, duration: 0.45, ease: 'power2.out' }, 16.4)
      .from(askWords, { opacity: 0, y: 24, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, 16.6)
      .from('.endcard .ad-cta', { opacity: 0, scale: 0.92, duration: 0.45, ease: 'back.out(1.8)' }, 17.1)
      .from('.endcard .url', { opacity: 0, duration: 0.4 }, 17.5);
  },
});
