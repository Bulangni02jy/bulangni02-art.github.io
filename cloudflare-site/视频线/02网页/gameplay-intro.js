(() => {
  'use strict';
  const directory = 'assets/ui/gameplay-guide/';
  const panels = [
    ['rope-open', '百叶窗打开时的拉绳', '点右侧拉绳打开百叶窗。体验中点同一根拉绳，可暂停或恢复。', 'rope-closed', '百叶窗合上时的拉绳'],
    ['subtitle'],
    ['observation'],
    ['choices', '画面下方标有 A 和 B 的两个选项', '读完 A、B 两个选项，直接点你想选的那一项。']
  ];
  const asset = (name, alt) => '<img src="' + directory + name + '.webp" alt="' + alt + '">';
  function observationMarkup() {
    return '<figure class="gameplay-video-observation"><div class="gameplay-observation-examples">' +
      '<div><span>实拍</span>' + asset('onsite-listen', '字幕右下角的听老人讲述') + '</div>' +
      '<div><span>AI 制作</span>' + asset('ai-open', '相册下方的查看这张照片') +
      '<span aria-hidden="true">→</span>' + asset('ai-read', '字幕右下角的查阅说明与消息') + '</div>' +
      '</div><figcaption><span><b>实拍</b> 点物件与图中标记，再点字幕右下角听讲述。</span>' +
      '<span><b>AI 制作</b> 逐张打开物件照片，点图中标记，再点字幕右下角继续阅读。</span></figcaption></figure>';
  }
  function subtitleMarkup() {
    return '<figure class="gameplay-subtitle-guide"><div class="gameplay-comic-picture is-subtitle">' +
      asset('subtitle', '字幕区右下角的继续按钮') +
      '<div class="gameplay-rewind-example"><img src="' + directory + 'subtitle-rewind.png" alt="字幕区的横线，箭头指向前一条实线">' +
      '<span class="gameplay-rewind-arrow" aria-hidden="true"></span></div></div>' +
      '<figcaption><p>点字幕区右下角的「继续」推进。</p>' +
      '<p>点错或想重看？点前一条实线，回到本节点上一步。</p></figcaption></figure>';
  }

  function panelsMarkup() {
    return '<div class="gameplay-comic">' + panels.map(([name, alt, caption, detail, detailAlt]) =>
      name === 'observation' ? observationMarkup() : name === 'subtitle' ? subtitleMarkup() :
      '<figure><div class="gameplay-comic-picture is-' + name + '">' +
      asset(name, alt) + (detail ? asset(detail, detailAlt) : '') +
      '</div><figcaption>' + caption + '</figcaption></figure>'
    ).join('') + '</div><p class="gameplay-zoom-hint">点击示意图可放大</p>';
  }
  function headingMarkup(id) {
    return '<header class="gameplay-guide-heading">' +
      '<h2 id="' + id + '" tabindex="-1">玩法介绍</h2>' +
      '<p><span class="gameplay-headphones-icon" aria-hidden="true"></span>戴上耳机，体验效果更佳</p></header>';
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'gameplay-intro';
  dialog.setAttribute('aria-labelledby', 'gameplayIntroTitle');
  dialog.innerHTML = headingMarkup('gameplayIntroTitle') + panelsMarkup() +
    '<footer><button type="button">返回体验</button></footer>';
  document.body.append(dialog);
  window.GameplayImageViewer?.prepare(dialog);
  const button = dialog.querySelector('button');
  let previousFocus;
  let gate;

  function stopCountdown() {
    if (!gate) return;
    clearInterval(gate.interval);
    gate.button.disabled = false;
    gate.button.removeAttribute('data-gameplay-wait');
    gate = null;
  }
  function tick() {
    if (!gate) return;
    if (!gate.stack.isConnected) {
      stopCountdown();
      return;
    }
    const now = performance.now();
    if (gate.visible) gate.remaining -= now - gate.last;
    gate.last = now;
    gate.visible = !document.hidden && !window.GameplayImageViewer?.isOpen();
    const seconds = Math.max(0, Math.ceil(gate.remaining / 1000));
    if (seconds === 0) {
      const ready = gate.button;
      stopCountdown();
      ready.textContent = '继续 →';
    } else if (seconds !== gate.seconds) {
      gate.seconds = seconds;
      gate.button.textContent = '继续（' + seconds + '）';
    }
  }
  function setPage(stack, showIntro, continueButton) {
    stopCountdown();
    const briefing = stack.querySelector('[data-briefing-copy]');
    let intro = stack.querySelector('.gameplay-page');
    if (!intro && !showIntro) return;
    if (!intro) {
      intro = document.createElement('section');
      intro.className = 'gameplay-page';
      intro.innerHTML = headingMarkup('gameplayPageTitle') + panelsMarkup();
      stack.append(intro);
      window.GameplayImageViewer?.prepare(intro);
    }
    stack.classList.toggle('is-gameplay-page', showIntro);
    briefing.inert = showIntro;
    intro.inert = !showIntro;
    if (showIntro) {
      continueButton.disabled = true;
      continueButton.setAttribute('data-gameplay-wait', '');
      continueButton.textContent = '继续（10）';
      gate = { stack, button: continueButton, remaining: 10000, seconds: 10, last: performance.now(), visible: !document.hidden };
      gate.interval = setInterval(tick, 100);
      intro.querySelector('h2').focus({ preventScroll: true });
    }
  }
  document.addEventListener('visibilitychange', tick);
  function close() {
    dialog.close();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
  button.addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-gameplay-intro]') || dialog.open) return;
    previousFocus = document.activeElement;
    dialog.showModal();
    button.focus({ preventScroll: true });
  });
  window.GameplayIntro = { setPage };
})();
