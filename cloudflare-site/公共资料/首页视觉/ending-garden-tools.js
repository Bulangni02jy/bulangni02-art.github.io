window.EndingGardenTools = (frame, channel, { restart, home }) => {
  const overlay = document.createElement('div');
  overlay.className = 'centered-scene-frame garden-frame garden-overlay';
  const actorSlot = document.createElement('div');
  actorSlot.className = 'garden-actor-slot garden-inherited-mascot';
  const status = document.createElement('p');
  status.className = 'garden-opening-status';
  status.setAttribute('role','status');
  status.textContent = '正在打开建议…';
  const nav = document.createElement('nav');
  nav.className = 'home-functions garden-functions';
  nav.setAttribute('aria-label', '尾页功能');
  const sound = window.MessageSound;
  const volume = sound?.volume() ?? 100;
  nav.innerHTML = `
    <button type="button" data-message-sound aria-pressed="${Boolean(sound?.enabled())}" aria-label="背景音乐和提示音"></button>
    <details class="scene-volume" data-scene-volume><summary aria-label="调节音量">音量</summary><label class="scene-volume-panel"><span>总音量 <output data-volume-value>${volume}%</output></span><input type="range" min="0" max="100" step="1" value="${volume}" data-master-volume aria-label="总音量"></label></details>
    <button type="button" data-garden-action="pause" aria-pressed="false">暂停动效</button>
    <button type="button" data-garden-action="replay">重播</button>
    <button type="button" data-garden-action="back">返回回顾</button>
    <button type="button" data-garden-action="restart">重新开始</button>
    <button type="button" data-garden-action="home">返回入口</button>`;
  overlay.append(actorSlot, nav, status);

  const soundButton = nav.querySelector('[data-message-sound]');
  const setSoundLabel = () => {
    soundButton.textContent = soundButton.getAttribute('aria-pressed') === 'true' ? '声音开' : '声音关';
  };
  new MutationObserver(setSoundLabel).observe(soundButton, {attributeFilter: ['aria-pressed']});
  setSoundLabel();

  const pause = nav.querySelector('[data-garden-action="pause"]');
  function setPaused(paused) {
    overlay.dataset.paused = String(paused);
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? '继续动效' : '暂停动效';
  }
  nav.addEventListener('click', event => {
    const action = event.target.closest('[data-garden-action]')?.dataset.gardenAction;
    if (!action) return;
    if (action === 'restart') return restart();
    if (action === 'home') return home();
    if (action === 'back' && frame.parentElement.dataset.ready === 'false') return frame.parentElement.dispatchEvent(new Event('garden-cancel'));
    frame.contentWindow?.postMessage({channel, type: 'control', action}, location.protocol === 'file:' ? '*' : location.origin);
  });
  function setSpeech(amount) {
    actorSlot.style.setProperty('--garden-speech', String(amount));
  }
  function setCurtain(phase) {
    overlay.dataset.curtainPhase=phase;
    actorSlot.inert=phase!=='reading';
    if (phase === 'closing' || phase === 'closed') setSpeech(0);
  }
  function setReady(ready) {
    frame.parentElement.dataset.ready=String(ready);
    frame.setAttribute('aria-hidden',String(!ready));
  }
  return {overlay, actorSlot, setPaused, setSpeech, setCurtain, setReady, home};
};

{
  const warmed = new Map();
  window.EndingGardenTools.warm = source => {
    const root = new URL('assets/images/ui/ending-garden/', new URL(source, location.href));
    for (const name of ['background-web-v1.webp','actor-web-v1.webp']) {
      const url = new URL(name,root).href;
      if (warmed.has(url)) continue;
      const image = new Image();
      image.fetchPriority = 'low';
      image.onerror = () => warmed.delete(url);
      image.src = url;
      warmed.set(url,image);
    }
  };
}
