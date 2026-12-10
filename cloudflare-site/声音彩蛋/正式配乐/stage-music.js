(() => {
  const base = new URL('.', document.currentScript.src);
  const tracks = ['', '01-observe.mp3', '02-assemble.mp3', '03-respond.mp3', '04-open.mp3'];

  function createLegacyStoryMusic(opening, onChange) {
    if (opening.pathname?.endsWith('/window-theme-loop.wav')) {
      opening = new URL(opening);
      opening.pathname = opening.pathname.replace(/\.wav$/, '.mp3');
    }
    const player = new Audio(opening);
    player.loop = true;
    player.preload = 'none';

    let allowed = false;
    let target = 0;
    let loaded = 0;
    let volume = 1;
    let gain = 1;
    let frame = 0;
    let fadingOut = false;
    let attempted = false;
    let pending = null;
    let waiting = false;

    function applyVolume() {
      player.volume = volume * gain;
    }

    function fade(to, duration, after) {
      const from = gain;
      const started = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - started) / duration);
        gain = from + (to - from) * (.5 - .5 * Math.cos(Math.PI * progress));
        applyVolume();
        if (progress < 1) frame = requestAnimationFrame(step);
        else {
          frame = 0;
          after?.();
        }
      }
      frame = requestAnimationFrame(step);
    }

    function loadTarget(fadeIn) {
      attempted = false;
      pending = null;
      if (target !== loaded) {
        loaded = target;
        player.src = target ? new URL(tracks[target], base) : opening;
      }
      gain = fadeIn ? 0 : 1;
      applyVolume();
    }

    function start() {
      if (!allowed || attempted || pending || !player.paused) return;
      attempted = true;
      const request = player.play();
      pending = request;
      request.then(() => {
        if (pending !== request) return;
        waiting = false;
        if (gain < 1) fade(1, 160);
      }, error => {
        if (pending === request) waiting = error.name === 'NotAllowedError';
      }).finally(() => {
        if (pending !== request) return;
        pending = null;
        onChange();
      });
    }

    return {
      setStage(stage) {
        if (stage === target || !Number.isInteger(stage) || stage < 0 || stage >= tracks.length) return;
        target = stage;
        if (fadingOut) return;
        cancelAnimationFrame(frame);
        if (!allowed || player.paused || pending) {
          player.pause();
          loadTarget(false);
          start();
          return;
        }
        fadingOut = true;
        fade(0, 400, () => {
          fadingOut = false;
          player.pause();
          loadTarget(true);
          start();
        });
      },
      sync(value) {
        allowed = value;
        if (allowed) {
          start();
          return;
        }
        cancelAnimationFrame(frame);
        fadingOut = false;
        player.pause();
        loadTarget(false);
      },
      setVolume(value) {
        volume = value;
        applyVolume();
      },
      retryOnInteraction() {
        if (player.paused) attempted = false;
      },
      waitingForInteraction: () => waiting,
      clearWaiting() { waiting = false; },
      paused: () => player.paused,
    };
  }

  window.createStoryMusic = (opening, onChange) => {
    if (window.createContinuousStoryMusic) {
      return window.createContinuousStoryMusic(onChange, () => createLegacyStoryMusic(opening, onChange));
    }
    return createLegacyStoryMusic(opening, onChange);
  };
})();
