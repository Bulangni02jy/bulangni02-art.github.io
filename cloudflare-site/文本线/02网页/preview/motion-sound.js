(() => {
  const version = new URLSearchParams(location.search).get('motionSound');
  if (!['original', 'sync'].includes(version)) return;
  const script = document.currentScript;
  const names = script.dataset.line === 'text'
    ? ['blind-open', 'blind-close']
    : ['folder-open', 'paper-extract'];
  const sounds = Object.fromEntries(names.map((name) => {
    const audio = new Audio(new URL('motion-sound/' + name + '-' + version + '.wav?v=2', script.src));
    audio.preload = 'auto';
    return [name, audio];
  }));

  function audioSettings() {
    if (window.MessageSound) return [MessageSound.enabled(), MessageSound.volume()];
    try {
      const volume = localStorage.getItem('liuhen-master-volume');
      return [localStorage.getItem('liuhen-message-sound') !== 'off',
        volume !== null && /^\d{1,3}$/.test(volume) ? Math.min(100, Number(volume)) : 100];
    } catch { return [true, 100]; }
  }

  window.MotionSoundPreview = {
    play(name) {
      const [enabled, volume] = audioSettings();
      if (!enabled || volume === 0 || document.hidden) return;
      const audio = sounds[name];
      if (!audio) return;
      audio.volume = (version === 'sync' ? 0.78 : 1) * volume / 100;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    },
  };
})();
