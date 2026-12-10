(() => {
  'use strict';
  const host = document.getElementById('scene');
  const source = document.currentScript.src;
  const root = '入口音效与天空修复20261202/audio/';
  const paper = new Audio(new URL(root + 'paper-single-up-v04.wav', source));
  const clapper = new Audio(new URL(root + 'entry-clapper-close-v01.wav', source));
  paper.preload = clapper.preload = 'auto';
  const levels = new Map([[paper, .62], [clapper, .58]]);
  let lastPaper = -Infinity;
  const allowed = () => host.classList.contains('opened') &&
    !host.classList.contains('paused') && !document.hidden &&
    window.MessageSound?.enabled() && window.MessageSound.volume() > 0;
  function stop() { for (const a of levels.keys()) { a.pause(); a.currentTime = 0; } }
  function sync() {
    for (const [a, level] of levels) a.volume = level * (window.MessageSound?.volume() ?? 100) / 100;
    if (!allowed()) stop();
  }
  function play(a, name) {
    if (!allowed()) return;
    sync();
    a.currentTime = 0;
    a.play().then(() => {
      host.dataset.lastEntrySound = name;
      host.dataset.entrySoundCount = String(Number(host.dataset.entrySoundCount || 0) + 1);
    }).catch(() => {});
  }
  const entry = host.querySelector('.entry.text');
  let paperArmed = false;
  function paperCue() {
    const now = performance.now();
    if (!paperArmed || !allowed() || !paper.paused || now - lastPaper < 300) return;
    paperArmed = false;
    lastPaper = now;
    play(paper, 'paper');
  }
  // Arm on user intent; the animation emits the cue on its first upward frame.
  entry.addEventListener('pointerenter', () => { paperArmed = true; });
  entry.addEventListener('pointerleave', () => { paperArmed = false; });
  entry.addEventListener('blur', () => { paperArmed = false; });
  let tabTime = -Infinity;
  document.addEventListener('keydown', e => { if (e.key === 'Tab') tabTime = performance.now(); });
  entry.addEventListener('focus', () => { if (performance.now() - tabTime < 200) paperArmed = true; });
  host.addEventListener('home-paper-pull', paperCue);
  host.addEventListener('home-clapper-close', () => play(clapper, 'clapper'));
  host.querySelector('.entry.video')?.addEventListener('click', event => {
    if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      window.MessageSound?.handoffOpeningMusic?.(event.currentTarget.href);
    }
  });
  document.addEventListener('input', e => { if (e.target.matches('[data-master-volume]')) sync(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-message-sound]')) queueMicrotask(sync);
  });
  new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', stop);
  sync();
})();
