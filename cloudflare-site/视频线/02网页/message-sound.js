(() => {
  const preference = 'liuhen-message-sound';
  const buttonSelector = '[data-message-sound]';
  const audio = new Audio(new URL('assets/audio/incoming-message.wav', document.currentScript.src));
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}

  audio.preload = enabled ? 'auto' : 'none';
  const customerSend = new Audio(new URL('assets/audio/customer-message-send-soft-swish.wav', document.currentScript.src));
  const deliverySent = new Audio(new URL('assets/audio/delivery-mail-sent.wav?v=electronic-confirm', document.currentScript.src));
  customerSend.preload = deliverySent.preload = 'none';
  const blindOpen = new Audio(new URL('assets/audio/blind-open.wav', document.currentScript.src));
  const blindClose = new Audio(new URL('assets/audio/blind-close.wav', document.currentScript.src));
  blindOpen.preload = blindClose.preload = enabled ? 'auto' : 'none';
  const music = window.createStoryMusic(new URL('assets/audio/window-theme-loop.wav', document.currentScript.src), syncButtons);
  const oldHouse = new Audio(new URL('assets/audio/old-house-ambience.mp3?v=window-breeze-soft', document.currentScript.src));
  oldHouse.loop = true;
  oldHouse.preload = 'none';
  let oldHouseActive = false;
  let oldHouseAttempted = false;
  let ambienceGain = 0;
  let ambienceTarget = 0;
  let ambienceFrame = 0;
  const volumeKey = 'liuhen-master-volume';
  const volumeSelector = '[data-master-volume]';
  let volume = 100;
  try {
    const saved = localStorage.getItem(volumeKey);
    if (saved !== null && /^\d{1,3}$/.test(saved)) volume = Math.min(100, Number(saved));
  } catch {}

  function applyVolume() {
    const fieldVoice = window.VideoFieldVoice?.getPlayer();
    const customerVoice = document.querySelector('.n4-voice-player');
    for (const voice of [fieldVoice, customerVoice]) {
      if (voice) voice.volume = volume / 100;
    }
    const speaking = [fieldVoice, customerVoice].some(voice => voice && !voice.paused && !voice.ended);
    music.setVolume((speaking ? 0.34 : 0.65) * volume / 100);
    audio.volume = customerSend.volume = deliverySent.volume = volume / 100;
    blindOpen.volume = blindClose.volume = 0.78 * volume / 100;
    oldHouse.volume = 0.54 * ambienceGain * volume / 100;
  }

  function syncVolume(slider) {
    slider.value = String(volume);
    slider.closest('[data-scene-volume]').querySelector('[data-volume-value]').value = volume + '%';
  }

  applyVolume();
  document.querySelectorAll(volumeSelector).forEach(syncVolume);
  document.addEventListener('input', (event) => {
    const slider = event.target.closest(volumeSelector);
    if (!slider) return;
    volume = Number(slider.value);
    applyVolume();
    syncVolume(slider);
    try { localStorage.setItem(volumeKey, String(volume)); } catch {}
  });

  document.addEventListener('keydown', (event) => {
    const panel = event.target.closest('[data-scene-volume][open]');
    if (event.key !== 'Escape' || !panel) return;
    panel.open = false;
    panel.querySelector('summary').focus();
  });
  let active = false;

  function syncMusic() {
    music.sync(enabled && active && !document.hidden);
  }

  for (const event of ['play', 'pause', 'ended', 'error']) {
    document.addEventListener(event, (event) => {
      if (event.target.matches?.('.n4-voice-player')) applyVolume();
    }, true);
  }

  function stopOldHouse() {
    cancelAnimationFrame(ambienceFrame);
    ambienceTarget = 0;
    ambienceGain = 0;
    oldHouseAttempted = false;
    oldHouse.pause();
    applyVolume();
  }

  function fadeOldHouse(target, duration) {
    if (ambienceTarget === target) return;
    cancelAnimationFrame(ambienceFrame);
    ambienceTarget = target;
    const from = ambienceGain;
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      ambienceGain = from + (target - from) * (0.5 - 0.5 * Math.cos(Math.PI * progress));
      applyVolume();
      if (progress < 1) ambienceFrame = requestAnimationFrame(step);
      else if (target === 0) stopOldHouse();
    }
    ambienceFrame = requestAnimationFrame(step);
  }

  function syncOldHouse() {
    if (!enabled || document.hidden) { stopOldHouse(); return; }
    if (!oldHouseActive) {
      if (oldHouse.paused || ambienceGain === 0) stopOldHouse();
      else fadeOldHouse(0, 1700);
      return;
    }
    if (!oldHouse.paused) { fadeOldHouse(1, 850); return; }
    if (oldHouseAttempted) return;
    oldHouseAttempted = true;
    oldHouse.play().then(() => {
      if (oldHouseActive && enabled && !document.hidden && !oldHouse.paused) fadeOldHouse(1, 850);
    }).catch(() => {});
  }

  function syncPlayback() {
    syncMusic();
    syncOldHouse();
  }

  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pagehide', () => { music.sync(false); stopOldHouse(); });
  window.addEventListener('pageshow', syncPlayback);


  function sync(button) {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = !enabled ? '声音已关闭'
      : music.waitingForInteraction() ? '音乐等待页面互动，可点此开始'
      : '声音已开启';
  }

  function syncButtons() {
    document.querySelectorAll(buttonSelector).forEach(sync);
  }

  syncButtons();
  document.addEventListener('click', (event) => {
    const openVolume = document.querySelector('[data-scene-volume][open]');
    if (openVolume && !openVolume.contains(event.target)) openVolume.open = false;
    const button = event.target.closest(buttonSelector);
    if (event.isTrusted) {
      music.retryOnInteraction();
      if (oldHouse.paused) oldHouseAttempted = false;
    }
    if (!button) { syncPlayback(); return; }
    if (enabled && music.waitingForInteraction() && active && music.paused()) {
      syncPlayback();
      return;
    }
    enabled = !enabled;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    audio.preload = enabled ? 'auto' : 'none';
    if (!enabled) {
      music.clearWaiting();
      audio.pause();
      customerSend.pause();
      deliverySent.pause();
      blindOpen.pause();
      blindClose.pause();
    }
    sync(button);
    syncPlayback();
  });

  function playCue(cue) {
    if (!enabled || volume === 0 || document.hidden) return;
    cue.currentTime = 0;
    cue.play().catch(() => {});
  }

  function warmCue(cue) {
    if (!enabled || cue.preload === 'auto') return;
    cue.preload = 'auto';
    cue.load();
  }

  window.MessageSound = {
    enabled: () => enabled,
    volume: () => volume,
    setActive(value) { active = value; syncMusic(); },
    setMusicStage: music.setStage,
    warmChat() { warmCue(customerSend); },
    warmDelivery() { warmCue(deliverySent); },
    syncVoiceVolume: applyVolume,
    setOldHouse(value) {
      if (oldHouseActive === value) return;
      oldHouseActive = value;
      syncOldHouse();
    },
    playBlind(opening) {
      if (!enabled || volume === 0 || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const effect = opening ? blindOpen : blindClose;
      const previous = opening ? blindClose : blindOpen;
      previous.pause();
      effect.currentTime = 0;
      effect.play().catch(() => {});
    },
    playCustomerSend() { playCue(customerSend); },
    playDeliverySent() { playCue(deliverySent); },
    play() { playCue(audio); },
  };
  syncMusic();
})();

