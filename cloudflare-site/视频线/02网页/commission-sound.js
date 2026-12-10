(() => {
  const script = document.currentScript;
  const version = new URLSearchParams(location.search).get('motionSound');
  const preview = ['sync', 'paper-b', 'original'].includes(version);
  const preference = 'liuhen-message-sound';
  const volumeKey = 'liuhen-master-volume';
  let enabled = true;
  let volume = 1;
  function readPreferences() {
    if (preview) return;
    try {
      enabled = localStorage.getItem(preference) !== 'off';
      const savedVolume = localStorage.getItem(volumeKey);
      volume = savedVolume !== null && /^\d{1,3}$/.test(savedVolume) ? Math.min(100, Number(savedVolume)) / 100 : 1;
    } catch {}
  }
  readPreferences();
  const src = version === 'original' ? 'preview/motion-sound/paper-extract-original.wav'
    : version === 'paper-b' ? 'assets/audio/paper-extract-b.wav?v=paper-detail'
    : 'assets/audio/paper-extract.wav?v=paper-detail';
  const audio = new Audio(new URL(src, script.src));
  audio.preload = enabled ? 'auto' : 'none';
  const pageTurn = new Audio(new URL('assets/audio/commission-page-turn.wav', script.src));
  pageTurn.preload = enabled ? 'auto' : 'none';

  const control = document.querySelector('[data-motion-sound-toggle]');
  const slider = document.querySelector('[data-master-volume]');
  const output = document.querySelector('[data-volume-value]');
  const music = !preview && window.createStoryMusic?.(new URL('assets/audio/window-theme-loop.wav', script.src), syncControl);

  function syncMusic() {
    audio.volume = pageTurn.volume = volume;
    if (!enabled || volume === 0) {
      audio.pause();
      pageTurn.pause();
    }
    music?.setVolume(.65 * volume);
    music?.sync(enabled && volume > 0 && !document.hidden);
  }

  function syncControl() {
    control.setAttribute('aria-pressed', String(enabled));
    control.title = enabled ? '声音已开启' : '声音已关闭';
    slider.value = Math.round(volume * 100);
    output.value = slider.value + '%';
  }

  control.addEventListener('click', () => {
    enabled = !enabled;
    if (!preview) {
      try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    }
    if (enabled) music?.retryOnInteraction();
    syncControl();
    syncMusic();
  });
  slider.addEventListener('input', () => {
    volume = Number(slider.value) / 100;
    if (!preview) {
      try { localStorage.setItem(volumeKey, slider.value); } catch {}
    }
    syncControl();
    syncMusic();
  });
  syncControl();
  syncMusic();
  document.addEventListener('visibilitychange', syncMusic);
  window.addEventListener('pageshow', () => {
    readPreferences();
    syncControl();
    syncMusic();
  });
  window.addEventListener('pagehide', () => music?.sync(false));
  document.addEventListener('click', event => {
    if (!event.isTrusted || control.contains(event.target)) return;
    music?.retryOnInteraction();
    syncMusic();
  }, true);

  let hoverTimer;
  let lastHoverAt = -Infinity;
  let pendingHover = false;

  function play(fromHover = false) {
    if (!enabled || volume === 0 || document.hidden) return;
    if (fromHover && !audio.paused) return;
    if (!fromHover && (performance.now() - lastHoverAt < 900 || (pendingHover && !audio.paused))) return;
    if (fromHover) pendingHover = true;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().then(() => {
      if (fromHover && enabled) lastHoverAt = performance.now();
    }).catch(() => {}).finally(() => {
      if (fromHover) pendingHover = false;
    });
  }

  const paper = document.getElementById('briefPaper');
  paper.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      if (!document.querySelector('dialog[open]')) play(true);
    }, 150);
  });
  paper.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
  paper.addEventListener('pointerdown', () => clearTimeout(hoverTimer));

  window.CommissionSound = {
    play,
    handoffOpening: music?.handoffOpening,
    turnPage() {
      if (!enabled || volume === 0 || document.hidden) return;
      pageTurn.volume = volume;
      pageTurn.currentTime = 0;
      pageTurn.play().catch(() => {});
    },
  };
})();
