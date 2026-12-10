(() => {
  const preference = 'liuhen-message-sound';
  const buttonSelector = '[data-message-sound]';
  const audio = new Audio(new URL('assets/audio/incoming-message.wav', document.currentScript.src));
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}

  audio.preload = enabled ? 'auto' : 'none';
  const editorSend = new Audio(new URL('assets/audio/editor-message-send.wav', document.currentScript.src));
  const deliverySent = new Audio(new URL('assets/audio/delivery-mail-sent.wav?v=electronic-confirm', document.currentScript.src));
  const choiceTick = new Audio(new URL('assets/audio/choice-countdown-tick.wav', document.currentScript.src));
  const choiceFinalTick = new Audio(new URL('assets/audio/choice-countdown-final.wav', document.currentScript.src));
  // Ring source: Universfield, https://pixabay.com/sound-effects/film-special-effects-incoming-phone-call-152490/
  const deadlineCall = new Audio(new URL('assets/audio/editor-deadline-call-v01.wav', document.currentScript.src));
  deadlineCall.preload = 'none';
  const polaroidWipe = new Audio(new URL('assets/audio/polaroid-wipe.wav?v=gentle-stroke', document.currentScript.src));
  editorSend.preload = deliverySent.preload = choiceTick.preload = choiceFinalTick.preload = polaroidWipe.preload = 'none';
  const blindOpen = new Audio(new URL('assets/audio/blind-open.wav', document.currentScript.src));
  const blindClose = new Audio(new URL('assets/audio/blind-close.wav', document.currentScript.src));
  blindOpen.preload = blindClose.preload = enabled ? 'auto' : 'none';
  const envelope = new Audio(new URL('assets/audio/envelope-open.wav', document.currentScript.src));
  envelope.preload = enabled ? 'auto' : 'none';
  const briefingPageTurn = new Audio(new URL('assets/audio/briefing-page-turn.wav', document.currentScript.src));
  briefingPageTurn.preload = enabled ? 'auto' : 'none';
  const notebookPageTurn = new Audio(new URL('assets/audio/notebook-page-turn.wav', document.currentScript.src));
  notebookPageTurn.preload = 'none';
  // Mixkit #2376, Short pencil writing. Keep the original; slow playback without lowering pitch.
  const notebookWriting = new Audio(new URL('assets/audio/notebook-pencil-writing-mixkit-2376.wav', document.currentScript.src));
  notebookWriting.preload = 'none';
  notebookWriting.playbackRate = 0.85;
  notebookWriting.preservesPitch = true;
  const music = window.createStoryMusic(new URL('assets/audio/window-theme-loop.wav', document.currentScript.src), syncButtons);
  const doorReconstruction = new Audio(new URL('assets/audio/door-sound-reconstruction.mp3?v=field-recordings', document.currentScript.src));
  const driverInterview = new Audio(new URL('assets/audio/driver-waiting-interview-v01.mp3', document.currentScript.src));
  const fieldClips = [
    {audio: doorReconstruction, selector: '[data-door-reconstruction]'},
    {audio: driverInterview, selector: '[data-driver-interview]'}
  ];
  fieldClips.forEach(({audio}) => { audio.preload = 'none'; });
  const volumeKey = 'liuhen-master-volume';
  const volumeSelector = '[data-master-volume]';
  let volume = 100;
  try {
    const saved = localStorage.getItem(volumeKey);
    if (saved !== null && /^\d{1,3}$/.test(saved)) volume = Math.min(100, Number(saved));
  } catch {}

  function applyVolume() {
    const listening = !doorReconstruction.paused && !doorReconstruction.ended;
    const voice = document.querySelector('.editor-reminder-voice');
    const speaking = (!driverInterview.paused && !driverInterview.ended) || (!deadlineCall.paused && !deadlineCall.ended) || (voice && !voice.paused && !voice.ended);
    music.setVolume((speaking ? 0.34 : listening ? 0.42 : 0.65) * volume / 100);
    doorReconstruction.volume = 0.75 * volume / 100;
    driverInterview.volume = 0.85 * volume / 100;
    audio.volume = editorSend.volume = deliverySent.volume = choiceTick.volume = choiceFinalTick.volume = volume / 100;
    deadlineCall.volume = volume / 100;
    polaroidWipe.volume = 0.36 * volume / 100;
    blindOpen.volume = blindClose.volume = 0.78 * volume / 100;
    envelope.volume = volume / 100;
    briefingPageTurn.volume = volume / 100;
    notebookPageTurn.volume = volume / 100;
    notebookWriting.volume = 0.65 * volume / 100;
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
    if (volume === 0) { stopFieldClips(); deadlineCall.pause(); }
    syncFieldControls();
    try { localStorage.setItem(volumeKey, String(volume)); } catch {}
  });

  document.addEventListener('keydown', (event) => {
    const panel = event.target.closest('[data-scene-volume][open]');
    if (event.key !== 'Escape' || !panel) return;
    panel.open = false;
    panel.querySelector('summary').focus();
  });
  let active = Boolean(document.querySelector(buttonSelector));

  function syncMusic() {
    music.sync(enabled && active && !document.hidden);
  }

  function syncFieldControls() {
    for (const {audio, selector} of fieldClips) {
      const playing = !audio.paused && !audio.ended;
      document.querySelectorAll(selector).forEach((button) => {
        button.setAttribute('aria-pressed', String(playing));
        const label = button.querySelector('[data-door-label]') || button;
        label.textContent = playing ? (label.dataset.stopLabel || '停止试听') : (label.dataset.playLabel || '试听');
        button.disabled = !enabled || volume === 0;
        button.title = button.disabled ? '请打开声音并调高音量' : '';
      });
    }
    applyVolume();
  }

  function stopFieldClips() {
    fieldClips.forEach(({audio}) => audio.pause());
  }

  function fieldPlaybackBlocked() {
    return document.hidden || (typeof state !== 'undefined' && (state.paused || state.blindTransitioning || state.planeClosing));
  }

  for (const event of ['play', 'pause', 'ended', 'error']) {
    fieldClips.forEach(({audio}) => audio.addEventListener(event, syncFieldControls));
    deadlineCall.addEventListener(event, applyVolume);
    document.addEventListener(event, (event) => {
      if (event.target.matches?.('.editor-reminder-voice')) applyVolume();
    }, true);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopFieldClips(); notebookWriting.pause(); deadlineCall.pause(); }
    syncMusic();
  });
  window.addEventListener('pagehide', () => { music.sync(false); notebookWriting.pause(); deadlineCall.pause(); });
  window.addEventListener('pageshow', syncMusic);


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
    if (event.isTrusted) music.retryOnInteraction();
    const clip = fieldClips.find(({selector}) => event.target.closest(selector));
    if (clip && enabled && volume > 0 && !fieldPlaybackBlocked()) {
      const start = clip.audio.paused || clip.audio.ended;
      stopFieldClips();
      if (start) {
        clip.audio.currentTime = 0;
        clip.audio.play().catch(syncFieldControls);
      }
      syncFieldControls();
    }
    if (!button) { syncMusic(); return; }
    if (enabled && music.waitingForInteraction() && active && music.paused()) {
      syncMusic();
      return;
    }
    enabled = !enabled;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    audio.preload = enabled ? 'auto' : 'none';
    if (!enabled) {
      music.clearWaiting();
      audio.pause();
      editorSend.pause();
      deliverySent.pause();
      choiceTick.pause();
      choiceFinalTick.pause();
      deadlineCall.pause();
      polaroidWipe.pause();
      blindOpen.pause();
      blindClose.pause();
      envelope.pause();
      briefingPageTurn.pause();
      notebookPageTurn.pause();
      notebookWriting.pause();
      stopFieldClips();
    }
    sync(button);
    syncFieldControls();
    syncMusic();
  });

  function playCue(cue) {
    if (!enabled || volume === 0 || document.hidden) return;
    if (cue.currentTime !== 0) cue.currentTime = 0;
    cue.play().catch(() => {});
  }

  window.MessageSound = {
    warmChat() {
      if (!enabled || editorSend.preload === 'auto') return;
      editorSend.preload = 'auto';
      editorSend.load();
    },
    enabled: () => enabled,
    volume: () => volume,
    setActive(value) { active = value; syncMusic(); },
    setMusicStage: music.setStage,
    handoffOpeningMusic: music.handoffOpening,
    stopFieldClips,
    syncFieldClips() {
      if (document.hidden || (typeof state !== 'undefined' && (state.paused || state.view !== 'text' || state.activeObject !== 'notebook'))) notebookWriting.pause();
      for (const {audio, selector} of fieldClips) {
        if (fieldPlaybackBlocked() || !document.querySelector(selector)) audio.pause();
      }
      syncFieldControls();
    },
    playNotebookPageTurn() {
      if (!enabled || volume === 0 || document.hidden || !notebookPageTurn.paused) return;
      notebookPageTurn.currentTime = 0;
      notebookPageTurn.play().catch(() => {});
    },
    playNotebookWriting() { playCue(notebookWriting); },
    playBriefingPageTurn() {
      if (!enabled || volume === 0 || document.hidden) return;
      briefingPageTurn.currentTime = 0;
      briefingPageTurn.play().catch(() => {});
    },
    playEnvelope() {
      if (!enabled || volume === 0 || document.hidden) return;
      envelope.currentTime = 0;
      envelope.play().catch(() => {});
    },
    playBlind(opening) {
      if (!enabled || volume === 0 || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const effect = opening ? blindOpen : blindClose;
      const previous = opening ? blindClose : blindOpen;
      previous.pause();
      effect.currentTime = 0;
      effect.play().catch(() => {});
    },
    playEditorSend() { playCue(editorSend); },
    playDeliverySent() { playCue(deliverySent); },
    playPolaroidWipe() { playCue(polaroidWipe); },
    stopPolaroidWipe() { polaroidWipe.pause(); },
    playChoiceReminder(seconds) { playCue(seconds === 1 ? choiceFinalTick : choiceTick); },
    playDeadlineCall() {
      choiceTick.pause();
      choiceFinalTick.pause();
      playCue(deadlineCall);
    },
    stopDeadlineCall() { deadlineCall.pause(); },
    play() { playCue(audio); },
  };
  syncMusic();
})();
