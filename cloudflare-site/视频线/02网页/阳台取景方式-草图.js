(() => {
  const bridge = window.VIDEO_PERCEPTION_BRIDGE;
  const state = bridge.getState();
  const desk = document.getElementById('deskView');
  const cord = document.getElementById('deskCord');
  const hint = document.getElementById('storyboardResultHint');
  const finish = document.getElementById('finishStoryboard');
  const intro = '短片最后停在阳台。先决定由谁来选这一镜。';
  let menu;

  document.body.classList.add('balcony-method-draft');
  const styles = document.createElement('style');
  styles.textContent = `
    .balcony-method-draft #balconyShotPicker .balcony-choice-tools { display: none }
    .balcony-method-draft .shot-method-menu {
      overflow: auto; gap: 0;
      background: linear-gradient(135deg, #faf7f8, #eee8f3);
    }
    .shot-method-menu .balcony-picker-head {
      align-items: center; padding-bottom: 9px; border-bottom: 1px solid #d8cddf;
    }
    .shot-method-menu .shot-mode { display: flex; align-items: center; gap: 4px; flex-wrap: wrap }
    .shot-mode button {
      padding: 3px 8px; border: 1px solid transparent; border-radius: 4px;
      background: transparent; color: #665575; white-space: nowrap;
    }
    .shot-mode button[aria-pressed=true] { background: #eae4f1; border-color: #cbbbd8 }
    .shot-method-content {
      width: 100%; margin: auto 0; padding: 6px 0;
    }
    .shot-method-sequence {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(5px, .85vw, 14px);
      margin: 0; padding: 0; list-style: none;
    }
    .shot-method-sequence li {
      min-width: 0; border: 1px solid #ddd2e3; background: #fffaf5ba;
    }
    .shot-method-sequence svg, .shot-method-pending {
      width: 100%; height: clamp(60px, 10vw, 145px); display: block; background: #f9f7f2;
    }
    .shot-method-sequence li > span:last-child {
      display: flex; align-items: center; gap: 7px; min-height: 30px; padding: 4px 8px;
      color: #665475; font-size: clamp(10px, .9vw, 15px);
    }
    .shot-method-sequence small { color: #82728c; font-variant-numeric: tabular-nums }
    .shot-method-sequence li[aria-current=step] { position: relative; border-color: #ad92bf; background: #f5edf9 }
    .shot-method-pending {
      background: linear-gradient(135deg, #ece5f2, #e6e8f2);
      color: #69567c; font-size: clamp(11px, 1vw, 17px); letter-spacing: .06em;
    }
    .shot-method-pending span {
      position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
      white-space: nowrap;
      padding: .4em .7em; border: 1px dashed #a78bb8; border-radius: 3px;
    }
    .shot-method-choice {
      margin-top: clamp(12px, 1.7vw, 26px); padding-top: clamp(8px, 1.1vw, 18px);
      border-top: 1px solid #d8cddf;
    }
    .shot-method-content h2 {
      margin: 0 0 9px; font-size: clamp(15px, 1.35vw, 23px); font-weight: 500;
    }
    .shot-method-actions {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
    }
    .shot-method-action {
      display: grid; align-content: center; gap: 5px; width: 100%; min-height: clamp(52px, 5.25vw, 92px);
      padding: 12px; text-align: left; background: #fbf9fd;
      color: #5b4c6c; border: 1px solid #c9bbd5; border-radius: 8px;
    }
    .shot-method-action:hover { background: #eee7f4; border-color: #a98fbd }
    .shot-method-action strong { display: flex; justify-content: space-between; gap: 8px; font-size: clamp(13px, 1.2vw, 18px); font-weight: 600 }
    .shot-method-action small { color: #746781; font-size: clamp(11px, .95vw, 14px); line-height: 1.5 }
    .shot-method-menu button:focus-visible { outline: 2px solid #8d75a4; outline-offset: 2px }
    @media (min-width: 651px) and (max-width: 1150px) {
      .shot-method-sequence svg, .shot-method-pending { height: clamp(44px, 6.5vw, 74px) }
      .shot-method-sequence li > span:last-child { min-height: 23px }
      .shot-method-choice { margin-top: 9px; padding-top: 6px }
      .shot-method-content h2 { margin-bottom: 6px }
      .shot-method-action { padding: 6px 9px; gap: 3px }
    }
    @media (max-width: 650px) {
      .shot-method-menu .balcony-picker-head { flex-wrap: wrap; gap: 5px; scroll-margin-top: 12px }
      .shot-method-sequence { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px }
      .shot-method-sequence svg, .shot-method-pending { height: clamp(63px, 22vw, 103px) }
      .shot-method-sequence li > span:last-child { padding: 4px; gap: 3px; flex-wrap: wrap }
      .shot-method-actions { gap: 8px }
      .shot-method-action { min-height: 76px; gap: 3px; padding: 7px 8px }
    }
    @media (max-width: 370px) {
      .shot-method-actions { grid-template-columns: 1fr; grid-auto-rows: 1fr }
      .shot-method-action { min-height: 52px }
    }
  `;
  document.head.append(styles);

  function removeMenu() {
    menu?.parentElement?.classList.remove('balcony-host');
    menu?.remove();
    menu = null;
  }

  function reset(route) {
    removeMenu();
    VideoBalconyShots.close();
    Object.assign(state, {
      route, stage: 'storyboardResult', atNodeTwo: true, deskOpened: true,
      reviewReturnStage: null,
      perceptionJourney: PerceptionJourney.normalize(null),
      exploration: {
        completed: ['bottle', 'marks', 'wear'],
        details: {date: route === 'onsite', flowers: route === 'onsite'},
        active: null
      },
      nodeTwo: {
        choice: 'B', step: 2, activeFrame: 0, process: [], edits: [],
        finalShots: VideoNodeTwoContent.shots(route, false), compositionVersion: 1,
        complete: false
      },
      nodeThree: {phase: 'article'},
      nodeFour: VideoNodeFourContent.defaults()
    });
    delete state.mascotMotion;
    const two = state.nodeTwo;
    two.finalComposition = VideoNodeTwoContent.composition(route, two.finalShots, false);
    bridge.render();
    desk.querySelector('.sbw-segments button:last-child')?.click();
    showMenu();
  }

  function setStatus() {
    if (VideoBalconyShots.isOpen() || state.stage !== 'storyboardResult') return;
    const selection = state.nodeTwo.balconySelection;
    hint.textContent = selection
      ? (selection.method === 'delegated' ? 'AI 选中并采用了' : '你选中并采用了') + '「' + selection.title + '」。'
      : intro;
    finish.textContent = selection ? '重试这个选择 ›' : '选择取景方式 ›';
    finish.hidden = !!menu;
  }

  function fillSequence(sequence) {
    const frames = [...desk.querySelectorAll('#storyboardWorkbench .sbw-thumb svg')].slice(0, 3);
    const labels = ['进入空间', '空瓶', '门框刻线', '阳台'];
    labels.forEach((label, index) => {
      const item = document.createElement('li');
      if (index === 3) {
        item.setAttribute('aria-current', 'step');
        item.innerHTML = '<div class="shot-method-pending"><span>取景待定</span></div>';
      } else if (frames[index]) {
        const thumb = frames[index].cloneNode(true);
        const clip = thumb.querySelector('clipPath');
        clip.id = 'method-thumb-' + index;
        thumb.querySelector('[clip-path]').setAttribute('clip-path', 'url(#' + clip.id + ')');
        thumb.setAttribute('aria-hidden', 'true');
        thumb.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        item.append(thumb);
      }
      const caption = document.createElement('span');
      const number = document.createElement('small');
      number.textContent = String(index + 1).padStart(2, '0');
      caption.append(number, label);
      item.append(caption);
      sequence.append(item);
    });
  }

  function fitMobileMenu() {
    if (!menu || !matchMedia('(max-width: 650px)').matches) return;
    const currentMenu = menu;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (currentMenu !== menu) return;
      const header = menu.querySelector('.balcony-picker-head');
      const top = header.getBoundingClientRect().top;
      if (top < 12) window.scrollTo({top: Math.max(0, scrollY + top - 12), behavior: 'instant'});
    }));
  }

  function showMenu(focus = false) {
    if (menu) return;
    const host = desk.querySelector('.monitor-display');
    menu = document.createElement('section');
    menu.className = 'balcony-shot-picker shot-method-menu';
    menu.setAttribute('aria-labelledby', 'shotMethodTitle');
    menu.innerHTML = `
      <header class="balcony-picker-head">
        <div><small>第四天 · 分镜脚本设计</small><h2>分镜草案</h2></div>
        <div class="shot-mode" role="group" aria-label="切换试看的制作路线">
          <button type="button" data-route="ai">AI 制作</button>
          <button type="button" data-route="onsite">实拍</button>
        </div>
      </header>
      <div class="shot-method-content">
        <ol class="shot-method-sequence" aria-label="分镜顺序"></ol>
        <div class="shot-method-choice">
          <h2 id="shotMethodTitle">阳台这一镜，由谁来选？</h2>
          <div class="shot-method-actions">
            <button type="button" class="shot-method-action" data-method="self">
              <strong>自己选一版 <span aria-hidden="true">›</span></strong>
              <small>先比较几种画面，再确认用哪版。</small>
            </button>
            <button type="button" class="shot-method-action" data-method="ai">
              <strong>让 AI 选一版 <span aria-hidden="true">›</span></strong>
              <small>由 AI 从备选画面里选一版，直接写入分镜。</small>
            </button>
          </div>
        </div>
      </div>
    `;
    fillSequence(menu.querySelector('.shot-method-sequence'));
    for (const button of menu.querySelectorAll('[data-route]')) {
      button.setAttribute('aria-pressed', String(button.dataset.route === state.route));
      button.onclick = () => reset(button.dataset.route);
    }
    menu.querySelector('[data-method=self]').onclick = () => {
      removeMenu();
      VideoBalconyShots.open();
      const back = desk.querySelector('#balconyShotPicker .balcony-picker-head > button');
      if (back) {
        back.textContent = '返回选择方式';
        back.addEventListener('click', () => showMenu(true));
      }
      hint.textContent = '点选一个画面预览，再用「确认采用这一镜」写入分镜。';
    };
    menu.querySelector('[data-method=ai]').onclick = () => {
      removeMenu();
      VideoBalconyShots.delegate();
      setStatus();
    };
    host.append(menu);
    host.classList.add('balcony-host');
    setStatus();
    if (focus) menu.querySelector('[data-method=self]').focus({preventScroll: true});
    fitMobileMenu();
  }

  desk.addEventListener('click', event => {
    if (event.target.closest('[data-sbw=balcony-adjust], [data-sbw=balcony-choose], [data-sbw=balcony-delegate]')) {
      event.stopImmediatePropagation();
      showMenu(true);
    }
    if (event.target.closest('.balcony-adopt')) queueMicrotask(setStatus);
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !VideoBalconyShots.isOpen()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    VideoBalconyShots.close();
    bridge.render();
    showMenu(true);
  }, true);
  finish.onclick = () => reset(state.route);
  addEventListener('pageshow', fitMobileMenu);
  addEventListener('resize', fitMobileMenu);
  const renderNodeTwo = VideoNodeTwo.render;
  VideoNodeTwo.render = current => {
    renderNodeTwo(current);
    setStatus();
  };

  const route = new URLSearchParams(location.search).get('route') === 'onsite' ? 'onsite' : 'ai';
  if (cord.getAttribute('aria-label').includes('进入工作室')) {
    const opening = new MutationObserver(() => {
      if (cord.disabled) return;
      opening.disconnect();
      reset(route);
    });
    opening.observe(cord, {attributes: true, attributeFilter: ['disabled']});
    cord.click();
  } else {
    reset(route);
  }
})();
