/* ============================================================
   The timeline is the ad.

   Rules that keep the MP4 export exact:
     · every animation goes on `tl` — a stray gsap.to() outside it will
       not be scrubbed and will render as a frozen frame
     · no CSS transitions or @keyframes (runtime/ad.css blocks them)
     · absolute times (the third argument) beat chained delays; they
       make the beat sheet readable and easy to retime
   ============================================================ */

AdRuntime.define({
  type: 'video',
  duration: 15,
  fps: 30,

  build(tl, ctx) {
    const { $, split } = ctx;

    const hookWords = split($('.scene-1 .ad-headline'), 'words');
    const eyebrow = $('.scene-1 .ad-eyebrow');

    /* ---- 0.0s  hook ------------------------------------------------ */
    tl.set('.scene-1', { opacity: 1 }, 0)
      .from(eyebrow, { opacity: 0, y: 20, duration: 0.5, ease: 'power2.out' }, 0.15)
      .from(
        hookWords,
        { opacity: 0, yPercent: 110, duration: 0.65, ease: 'power3.out', stagger: 0.06 },
        0.35
      )
      .to('.scene-1', { opacity: 0, duration: 0.4, ease: 'power1.in' }, 4.4);

    /* ---- 4.6s  benefit --------------------------------------------- */
    tl.set('.scene-2', { opacity: 1 }, 4.6)
      .from('.scene-2 .ad-headline', { opacity: 0, y: 40, duration: 0.6, ease: 'power3.out' }, 4.6)
      .from('.scene-2 .ad-subhead', { opacity: 0, y: 28, duration: 0.6, ease: 'power3.out' }, 4.85)
      .to('.scene-2', { opacity: 0, duration: 0.4, ease: 'power1.in' }, 9.2);

    /* ---- 9.4s  endcard --------------------------------------------- */
    tl.set('.scene-3', { opacity: 1 }, 9.4)
      .from('.scene-3 .ad-headline', { opacity: 0, scale: 0.94, duration: 0.6, ease: 'back.out(1.6)' }, 9.4)
      .from('.scene-3 .ad-cta', { opacity: 0, y: 30, duration: 0.5, ease: 'power3.out' }, 9.8)
      .from('.scene-3 .url', { opacity: 0, duration: 0.5 }, 10.1);

    /* Slow push on the background for the full runtime — cheap, and it
       stops static frames from reading as a broken video. */
    tl.fromTo('.ad-media', { scale: 1 }, { scale: 1.08, duration: 15, ease: 'none' }, 0);
  },
});
