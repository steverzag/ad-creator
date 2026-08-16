/* ============================================================
   ad.js — the ad runtime.

   Every ad calls AdRuntime.define({...}) once. The runtime then serves
   two masters:

     preview  (browser)  plays the ad on a loop with a scrub bar
     render   (headless) exposes window.__AD__.seek(t), which puts the
                         DOM into its exact state at time t and resolves
                         only once every pixel has settled

   That second mode is the whole reason this project uses GSAP timelines
   instead of CSS animations: a timeline can be scrubbed to an arbitrary
   time deterministically, so frame N of an MP4 is reproducible.
   ============================================================ */

(function () {
  'use strict';

  const params = new URLSearchParams(location.search);
  const MODE = params.get('mode') === 'render' ? 'render' : 'preview';
  const root = document.documentElement;
  root.dataset.mode = MODE;

  /* --------------------------------------------------------
     Helpers exposed to ad code via the build() context
     -------------------------------------------------------- */

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /**
   * Split an element's text into wrapped spans so words or characters can
   * be animated individually. Replaces GSAP's paid SplitText plugin.
   * Returns the array of created spans, in document order.
   */
  function split(el, type = 'words') {
    if (typeof el === 'string') el = $(el);
    if (!el) return [];
    if (el.dataset.split) return $$(`.ad-${type === 'chars' ? 'char' : 'word'}`, el);

    const source = el.textContent;
    const cls = type === 'chars' ? 'ad-char' : 'ad-word';
    const pieces = type === 'chars' ? Array.from(source) : source.split(/(\s+)/);

    el.textContent = '';
    const made = [];
    for (const piece of pieces) {
      if (/^\s+$/.test(piece)) {
        el.appendChild(document.createTextNode(piece));
        continue;
      }
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = piece;
      el.appendChild(span);
      made.push(span);
    }
    el.dataset.split = type;
    return made;
  }

  /* --------------------------------------------------------
     Media registry
     A <video> cannot be scrubbed by GSAP. We seek it by hand and wait
     for the browser to actually decode the requested frame.
     -------------------------------------------------------- */

  const mediaClips = [];

  function registerVideo(el, opts = {}) {
    if (typeof el === 'string') el = $(el);
    if (!el) return null;
    el.muted = true;
    el.playsInline = true;
    el.pause();
    mediaClips.push({ el, start: opts.start ?? 0, offset: opts.offset ?? 0 });
    return el;
  }

  function seekVideo(clip, adTime) {
    const { el, start, offset } = clip;
    const local = Math.max(0, adTime - start + offset);
    const target = el.duration ? Math.min(local, Math.max(0, el.duration - 0.001)) : local;
    if (Math.abs(el.currentTime - target) < 1e-3) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener('seeked', finish);
        resolve();
      };
      el.addEventListener('seeked', finish, { once: true });
      // Guard against a seek that never fires (e.g. missing file).
      setTimeout(finish, 1000);
      el.currentTime = target;
    });
  }

  /* --------------------------------------------------------
     Asset readiness
     -------------------------------------------------------- */

  /** Sources that failed to load. Read by the renderer and the preview. */
  const brokenAssets = [];

  async function assetsReady() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        /* fonts are best-effort */
      }
    }

    await Promise.all(
      $$('img').map((img) => {
        const note = () => {
          // naturalWidth stays 0 for an image that never decoded.
          if (!img.naturalWidth) brokenAssets.push(img.getAttribute('src') || '(img with no src)');
        };

        // `complete` is true both for a finished load and for one that has
        // already errored. Requiring naturalWidth here would send a broken
        // image to the listener branch to wait for an event that has already
        // fired — which never resolves, and hangs `ready` forever.
        if (img.complete) {
          note();
          return img.naturalWidth ? img.decode?.().catch(() => {}) : undefined;
        }

        return new Promise((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            note();
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 5000);
        });
      })
    );

    await Promise.all(
      mediaClips.map(
        (clip) =>
          new Promise((resolve) => {
            const done = () => {
              if (clip.el.readyState < 2) {
                brokenAssets.push(clip.el.getAttribute('src') || '(video with no src)');
              }
              resolve();
            };
            if (clip.el.readyState >= 2) return resolve();
            clip.el.addEventListener('loadeddata', done, { once: true });
            clip.el.addEventListener('error', done, { once: true });
            setTimeout(done, 5000);
          })
      )
    );
  }

  /* --------------------------------------------------------
     Stage sizing
     The renderer passes the target format as URL params so one ad file
     can be exported at several aspect ratios.
     -------------------------------------------------------- */

  function sizeStage(stage) {
    const w = params.get('w');
    const h = params.get('h');
    const ratio = params.get('ratio');
    if (w) stage.style.setProperty('--ad-w', `${w}px`);
    if (h) stage.style.setProperty('--ad-h', `${h}px`);
    if (ratio) stage.dataset.ratio = ratio;
  }

  function fitToWindow(stage) {
    if (MODE === 'render') return;
    const rect = { w: stage.offsetWidth, h: stage.offsetHeight };
    if (!rect.w || !rect.h) return;
    const pad = 96;
    const scale = Math.min(
      1,
      (window.innerWidth - pad) / rect.w,
      (window.innerHeight - pad) / rect.h
    );
    stage.style.setProperty('--ad-fit', scale);
  }

  /* --------------------------------------------------------
     define()
     -------------------------------------------------------- */

  function define(spec) {
    const stage = $(spec.stage || '.ad-stage');
    if (!stage) throw new Error('AdRuntime: no .ad-stage element found');

    sizeStage(stage);

    const slides = $$('.ad-slide', stage);
    const isCarousel = slides.length > 0;

    const ready = (async () => {
      await assetsReady();

      // Still ads never load GSAP; give them an inert timeline so the
      // seek/render path stays identical across every ad type.
      const hasGsap = typeof gsap !== 'undefined';
      if (hasGsap) gsap.ticker.lagSmoothing(0);

      const tl = hasGsap
        ? gsap.timeline({ paused: true })
        : { pause() {}, seek() {}, duration: () => 0 };

      const ctx = {
        stage,
        slides,
        $: (sel) => $(sel, stage),
        $$: (sel) => $$(sel, stage),
        split,
        video: registerVideo,
        gsap: hasGsap ? gsap : null,
      };

      if (typeof spec.build === 'function') spec.build(tl, ctx);

      const duration = spec.duration ?? tl.duration() ?? 0;
      return { tl, duration };
    })();

    /* ---- the contract the renderer drives ---- */

    const api = {
      mode: MODE,
      type: spec.type || (isCarousel ? 'carousel' : 'static'),
      fps: spec.fps ?? 30,
      slideCount: isCarousel ? slides.length : 1,
      ready,

      /** Sources that failed to load. Empty unless something is missing. */
      get brokenAssets() {
        return brokenAssets.slice();
      },

      get duration() {
        return this._duration ?? 0;
      },

      /** Put the ad into its exact state at `t` seconds and settle. */
      async seek(t) {
        const { tl } = await ready;
        tl.pause();
        tl.seek(t, false);
        await Promise.all(mediaClips.map((clip) => seekVideo(clip, t)));
        // Two frames: one for GSAP's write, one for the compositor.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      },

      /** Isolate a single carousel slide for capture. */
      async setSlide(index) {
        await ready;
        slides.forEach((slide, i) => {
          slide.hidden = i !== index;
        });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      },
    };

    ready.then(({ duration }) => {
      api._duration = duration;
      if (MODE !== 'preview') return api.seek(0);
      addGuide(stage);
      startPreview(api);
    });

    window.__AD__ = api;
    window.addEventListener('resize', () => fitToWindow(stage));
    fitToWindow(stage);
    return api;
  }

  /* --------------------------------------------------------
     Preview mode: loop playback, scrub bar, guides
     -------------------------------------------------------- */

  function addGuide(stage) {
    if ($('.ad-safe-guide', stage)) return;
    const guide = document.createElement('div');
    guide.className = 'ad-safe-guide';
    stage.appendChild(guide);
  }

  function startPreview(api) {
    if (api.duration <= 0) return; // still ad — nothing to play

    let playing = true;
    let t = 0;
    let last = performance.now();

    const bar = document.createElement('div');
    bar.className = 'ad-scrubber';
    bar.innerHTML =
      '<button type="button" data-play>❚❚</button>' +
      '<input type="range" min="0" max="1000" value="0" data-seek>' +
      '<span data-time>0.00s</span>';
    document.body.appendChild(bar);

    const playBtn = $('[data-play]', bar);
    const seekBar = $('[data-seek]', bar);
    const label = $('[data-time]', bar);

    const apply = async (time) => {
      t = Math.max(0, Math.min(api.duration, time));
      await api.seek(t);
      seekBar.value = String((t / api.duration) * 1000);
      label.textContent = `${t.toFixed(2)}s`;
    };

    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? '❚❚' : '▶';
      last = performance.now();
    });

    seekBar.addEventListener('input', () => {
      playing = false;
      playBtn.textContent = '▶';
      apply((Number(seekBar.value) / 1000) * api.duration);
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        playBtn.click();
      }
      if (e.key === 'ArrowRight') {
        playing = false;
        apply(t + 1 / api.fps);
      }
      if (e.key === 'ArrowLeft') {
        playing = false;
        apply(t - 1 / api.fps);
      }
    });

    const frame = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (playing) {
        let next = t + dt;
        if (next > api.duration) next = 0;
        apply(next);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // Safe-zone guides toggle for every ad, animated or not.
  if (MODE === 'preview') {
    window.addEventListener('keydown', (e) => {
      if (e.key === 's' || e.key === 'S') {
        root.dataset.guides = root.dataset.guides === 'on' ? 'off' : 'on';
      }
    });
  }

  window.AdRuntime = { define, split, $, $$ };
})();
