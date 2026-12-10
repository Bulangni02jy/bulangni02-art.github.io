// app.js
const NODE_THREE_CHOICE_DURATION_MS = 8000;
const createInitialState = () => ({
  textEndingAdviceEvidenceVersion: 1,
  endingGarden: null,
  perceptionJourney: null, textPerceptionRule: null, textPerceptionEvents: [], textJudgments: [], textMascotMotion: null, legacyTextPerception: null, legacyTextComparison: null, perceptionFinalOrder: null, nodeTwoPerceptionParagraph: '', nodeTwoPerceptionVariant: null,
  view: 'home', currentEntry: 'NODE-1', currentResult: '', selections: {}, draftDecisions: {}, outlineOrderOpen: false, outlineOrderNotesOpen: false, detailLeadPick: null,
  resultPage: 0, introPage: 0, finalTab: 'trace', finalNode: 0, finalDialogueSteps: {}, timeLabel: '', timeIntroVisible: false,
  storyStep: 'story', activeObject: '', lastObject: '', visitedObjects: [],
  polaroidFocused: false, computerUiState: 'blank', computerSelectionStartedAt: null, notebookUiState: 'seed', nodeTwoAiStep: 0,
  nodeThreeSourcePopupOpen: false, nodeThreeSourceChecks: [], nodeThreeSourcesConfirmed: false, nodeThreeSocialOpen: false,
  nodeThreeSocialDraft: '', nodeThreeSocialComments: [], nodeThreeSocialCommentsOpen: false, nodeThreeSocialLiked: false,
  nodeThreeChatSessions: {}, nodeThreeChoiceRemaining: NODE_THREE_CHOICE_DURATION_MS, nodeThreeChoiceElapsed: 0, nodeThreeChoiceTiming: null,
  nodeThreeEditorOpen: false, nodeThreeDesktopRead: {},
  nodeTwoDesktopApp: 'document', nodeTwoDesktopRead: {},
  desktopViews: {}, desktopRead: {},
  activeSourceComment: -1, revisionLogOpen: false,
  reviewWorkspace: null, documentCommentClosed: {}, documentCommentSelection: {}, nodeThreeSourceDocumentSeen: false,
  nodeFourDecisions: {}, nodeFourSourceChecks: [], nodeFourFeedback: {},
  nodeFourReadConfirmed: false, nodeFourSent: false, nodeFourActiveIssue: 0,
  nodeFourSourceViewed: [], nodeFourActiveSource: -1, nodeFourReviewSourceViewed: false,
  notebookPage: 1, notebookTurnDirection: '', hotspotHintVisible: false, planeClosing: false,
  paused: false, openingComplete: false, briefingOpened: false, briefingDismissed: false, blindTransitioning: false,
  sceneTime: 'morning', previousSceneTime: '', backgroundTransitioning: false,
  fadeProgress: 1, fadeMode: '', fadeDuration: 0, pendingResultExit: false,
  nightHolding: false, nightHoldElapsed: 0, crossDayTransition: null
});

const state = createInitialState();
let pressureTimer = null;
let polaroidWipeTimer = null;
let pressureLastAt = 0;
let sceneImagesWaitStarted = null;
let lastDecodedTextScene = 'morning';
const sceneTimeOrder = ['morning', 'noon', 'afternoon', 'evening', 'night'];
const sceneBackgrounds = {
  morning: { label: '上午', visualTime: '08:45', cupLevel: 'current', light: 'assets/images/backgrounds/layered/desk-light-morning-0845-v01.webp', cup: '' },
  noon: { label: '中午', visualTime: '12:00', cupLevel: 'current', light: 'assets/images/backgrounds/layered/desk-light-noon-1200-v01.webp', cup: '' },
  afternoon: { label: '下午', visualTime: '15:30', cupLevel: 'lower', light: 'assets/images/backgrounds/layered/desk-light-afternoon-1530-v01.webp', cup: 'assets/images/interactions/cup/cup-lower-afternoon-v02.webp' },
  evening: { label: '黄昏', visualTime: '18:30', cupLevel: 'lower', light: 'assets/images/backgrounds/layered/desk-light-dusk-1830-v01.webp', cup: 'assets/images/interactions/cup/cup-lower-dusk-v02.webp' },
  night: { label: '夜晚', visualTime: '23:00', cupLevel: 'empty', light: 'assets/images/backgrounds/layered/desk-light-night-2300-v01.webp', cup: 'assets/images/interactions/cup/cup-empty-night-v06.webp', atmosphere: 'assets/images/backgrounds/layered/desk-night-atmosphere-v01.webp' }
};
const sceneBaseImage = 'assets/images/backgrounds/layered/desk-base-neutral-v01.webp';
let openingRoomWarmed = false;
const warmedTextImages = new Map();
function warmTextScene(time) {
  const scene = sceneBackgrounds[time];
  if (!scene) return;
  for (const source of [scene.light, scene.cup, scene.atmosphere].filter(Boolean)) {
    if (warmedTextImages.has(source)) continue;
    const image = new Image();
    image.fetchPriority = 'low';
    image.onerror = () => warmedTextImages.delete(source);
    image.src = source;
    warmedTextImages.set(source, image);
  }
}
function warmOpeningRoom() {
  if (openingRoomWarmed) return;
  openingRoomWarmed = true;
  const blinds = 'assets/images/ui/window-blinds/layers/';
  for (const image of [sceneBaseImage, sceneBackgrounds.morning.light,
    blinds + 'WB-02_closed-slats-body-web-v2.webp', blinds + 'WB-01_fixed-window-frame-web-v2.webp',
    blinds + 'WB-03_open-stacked-slats-web-v2.webp',
    blinds + 'WB-04_pull-cord-handle.webp']) {
    const preload = document.createElement('link');
    preload.rel = 'preload';
    preload.as = 'image';
    preload.fetchPriority = 'low';
    preload.href = image;
    document.head.append(preload);
  }
}
const homeModules = {
  audio: {
    kicker: 'AUDIO · 彩蛋实验', title: '人声与AI音频对比',
    desc: '录制同一段文字的人声版本，再与AI生成音频进行盲听比较。',
    plans: [
      { title: '两段同稿音频', desc: '真人与AI朗读同一段文本，隐藏来源后依次播放。' },
      { title: '听觉感知记录', desc: '比较停顿、呼吸、语速和情绪落点带来的差异。' }
    ]
  }
};
const objectData = {
  computer: { name: '电脑', feedback: '空白文档还在等待第一句话。闪烁的光标像是在催促你作出决定。' },
  notebook: { name: '笔记本', feedback: '录音时间、零散动作和几个没有整理完的词，还停留在纸页上。' },
  polaroid: { name: '拍立得', feedback: '深夜便利店门口，代驾司机蹲在台阶上，身后的自动门刚刚合上。' }
};

let timeIntroTimer = null;
let timeIntroRemaining = 4800;
let timeIntroDeadline = 0;
let hotspotHintTimer = null;
let blindTransitionTimer = null;
let briefingTransitionTimer = null;
let computerUiTimers = [];
let sceneAnimationFrame = null;
let sceneFrameAt = null;
let lastAdvanceAt = 0;
let lastObjectSurfaceKey = '';
let stableObjectRefresh = false;

function getEntry() { return STORY_CONTENT.entryStates[state.currentEntry]; }
function getResult() { return STORY_CONTENT.resultStates[state.currentResult]; }
function availableObjectKeys() {
  if ([2, 3, 4].includes(getEntry()?.node)) return ['computer', 'notebook'];
  return ['computer', 'notebook', 'polaroid'];
}
function pathThrough(nodeNumber = 4) {
  return [1, 2, 3, 4].filter((number) => number <= nodeNumber && state.selections[number])
    .map((number) => `${number}${state.selections[number]}`).join('-');
}
function entryIntroPages(entry) {
  const restrainedIntro = {
    1: ['第一天上午，你摊开采访材料，文章结构还未确定。'],
    2: ['睡醒后，你对文稿的方向渐渐有了更清晰的想法。', '开始写人物段落前，还有几处现场细节需要确认。'],
    3: [{ 'NODE-3P1': '午休时，AI写作的讨论登上热搜。编辑发来消息，询问一处人物描写的来源。', 'NODE-3P2': '午休时，你看到关于AI写作的讨论。编辑看过稿子，问起文章最后要落在哪里。', 'NODE-3P3': '午休时，编辑来电催稿，建议借助工具提速。你的结尾还没有写完。' }[state.currentEntry]],
    4: ['第五天上午，距离截稿只剩最后半天。', '发送之前，稿件还需要完成最后一次检查。']
  };
  return restrainedIntro[entry.node] || [entry.intro];
}
function entryScene(entryId) {
  return STORY_CONTENT.sceneTiming.entries[STORY_CONTENT.entryStates[entryId].node].time;
}
function resultTiming(resultId, selections = state.selections) {
  const timing = STORY_CONTENT.resultStates[resultId].timeState;
  const priorB = [1, 2, 3].filter((node) => selections[node] === 'B').length;
  const delayed = timing.priorBThreshold !== undefined && priorB >= timing.priorBThreshold;
  return { ...timing, endTime: delayed ? timing.delayedEndTime : timing.endTime };
}
function resultScene(resultId) {
  return resultTiming(resultId).endTime;
}
function isComputerResultOpen() {
  return state.storyStep === 'result' && state.activeObject === 'computer' &&
    (state.currentResult === 'R-N1A' || [2, 3, 4].includes(getResult()?.node));
}
function isNotebookResultOpen() {
  return state.storyStep === 'result' && state.activeObject === 'notebook' &&
    (state.currentResult === 'R-N1B' || [2, 3, 4].includes(getResult()?.node));
}
function isNodeTwoComputerResultOpen() {
  return isComputerResultOpen() && getResult()?.node === 2;
}
function isGuidedObjectResultOpen() {
  return isComputerResultOpen() || isNotebookResultOpen();
}
function readingBlocked() {
  return state.paused || (state.activeObject && !isGuidedObjectResultOpen()) || state.blindTransitioning ||
    (state.backgroundTransitioning && state.fadeMode === 'cross-day') ||
    state.pendingResultExit || state.nightHolding || !state.openingComplete;
}
function nodeTimeLabel(entry) { return `${entry.time} · 距离截稿${entry.deadline}`; }
function getMascotContext() {
  return {
    view: state.view,
    currentEntry: state.currentEntry,
    currentResult: state.currentResult,
    resultPage: state.resultPage,
    storyStep: state.storyStep,
    activeObject: state.activeObject,
    path: pathThrough(4),
    paused: state.paused || !state.openingComplete || state.blindTransitioning
  };
}

function renderSoundControls(includeGameplay = true) {
  return `${includeGameplay ? '<button class="scene-tool scene-tool--gameplay" type="button" data-gameplay-intro>玩法介绍</button>' : ''}<button class="scene-tool" type="button" aria-label="背景音乐和提示音" data-message-sound aria-pressed="${Boolean(window.MessageSound?.enabled())}" title="声音已${window.MessageSound?.enabled() ? '开启' : '关闭'}">音</button>
        <details class="scene-volume" data-scene-volume><summary class="scene-tool" aria-label="调节音量" title="调节音量">量</summary><label class="scene-volume-panel"><span>总音量 <output data-volume-value>${window.MessageSound?.volume() ?? 100}%</output></span><input type="range" min="0" max="100" step="1" value="${window.MessageSound?.volume() ?? 100}" data-master-volume aria-label="总音量"></label></details>`;
}

function renderHome() {
  return `
    <section class="home-view">
      <nav class="scene-tools home-sound-tools" aria-label="声音设置">${renderSoundControls()}</nav>
      <header class="masthead"><div class="masthead-inner">
        <p class="eyebrow">交互叙事原型</p><h1>AI依赖症下的感知消退</h1>
        <p class="intro-copy">当生成式工具进入表达过程，人的感知材料会被保留、重组，还是逐渐退到文字之外？</p>
      </div></header>
      <div class="module-grid">
        <button class="module-card" data-action="text" type="button">
          <span class="module-index">TEXT · 四节点已接入</span><h2>文本线</h2>
          <p>在五天截稿期内完成一篇深度特稿，经历大纲、细节、结尾与审校四次选择。</p>
          <span class="module-status">当前状态：完整流程可体验</span>
        </button>
        <a class="module-card" href="../../视频线/02网页/commission.html">
          <span class="module-index">VIDEO · 四节点已接入</span><h2>视频线</h2>
          <p>为一间老屋制作纪念短片，从 AI 制作或实拍开始，探索材料并完成分镜。</p>
          <span class="module-status">当前状态：完整流程可体验</span>
        </a>
        <button class="module-card module-card--easter-egg" data-action="audio" type="button">
          <span class="module-index">AUDIO · 彩蛋实验</span><h2>人声与AI音频</h2>
          <p>盲听同一段文字的真人与AI版本。</p><span class="module-status">当前状态：小游戏占位</span>
        </button>
      </div>
      <aside class="skeleton-note"><h2>当前体验范围</h2><ul>
        <li>文本线四个节点、全部分支与结局分析已经接入。</li>
        <li>每次选择后依次显示两段结果、获得内容与选择分析。</li>
        <li>视频线可体验材料探索、分镜设计、讨论与交付后的反馈。</li>
        <li>声音彩蛋待接入。</li>
      </ul></aside>
    </section>`;
}

function renderOpeningBriefing() {
  if (state.openingComplete || state.briefingDismissed) return '';
  return `<section class="opening-briefing ${state.briefingOpened ? 'is-open' : ''}" aria-labelledby="opening-title">
    <nav class="scene-tools home-sound-tools" aria-label="声音设置">${renderSoundControls()}</nav>
    <nav class="briefing-nav" aria-label="开场功能"><button type="button" data-action="home">← 返回入口</button></nav>
    <div class="briefing-layout">
      <aside class="briefing-identity">
        <p class="briefing-eyebrow">在落笔之前</p>
        <h1 id="opening-title" class="visually-hidden">在落笔之前</h1>
        <p>你是一名文字工作者，以文字构筑人生故事。</p>
        <p>你的作品如同空白底片，每一次选择，都为它显影出独一无二的生命纹路。</p>
        <span class="briefing-signature">接下来的五天，由你落笔。</span>
      </aside>
      <div class="briefing-mail-stage">
        <button class="envelope-trigger" type="button" data-action="open-briefing" aria-label="打开信封，查看写作任务" ${state.briefingOpened ? 'disabled aria-hidden="true"' : ''}>
          <span class="envelope-back" aria-hidden="true"></span>
          <span class="envelope-flap" aria-hidden="true"></span>
          <span class="envelope-front" aria-hidden="true"></span>
        </button>
        <p class="envelope-hint" ${state.briefingOpened ? 'hidden' : ''}>点击信封，读一读这次的写作任务 <span aria-hidden="true">↗</span></p>
      <article class="briefing-assignment" aria-labelledby="briefing-title" ${state.briefingOpened ? '' : 'hidden'} tabindex="-1">
        ${renderWritingTaskPages()}
        <footer>
          <button type="button" data-action="previous-briefing" hidden>← 上一页</button>
          <button type="button" data-action="dismiss-briefing">下一页：写作材料与方式 →</button>
        </footer>
      </article>
      </div>
    </div>
  </section>`;
}

function renderWritingTaskPages() {
  return `
        <div class="gameplay-page-stack" data-briefing-page="0"><div class="briefing-pages" data-briefing-copy>
        <section class="briefing-page is-current">
        <header><p class="briefing-eyebrow">写作任务</p><h2 id="briefing-title" tabindex="-1">《连接的距离》</h2>
          <div class="briefing-specs"><span>深度特稿 · 约 3000 字</span><span>截稿：五天后的晚上 10 点</span></div></header>
        <div class="briefing-copy">
          <p class="briefing-salutation">致即将落笔的你：</p>
          <p>记录深夜便利店里的夜班店员，以及来到这里的代驾司机和外卖骑手。</p>
          <p>他们为什么停留，又怎样继续各自的夜晚？你要从采访记录中写下这些短暂交汇的瞬间。</p>
        </div>
        </section>
        <section class="briefing-page" inert>
          <header><p class="briefing-eyebrow">写作任务</p><h2 id="briefing-process-title" tabindex="-1">写作材料与方式</h2></header>
          <div class="briefing-copy">
          <p>实地走访已经完成，录音与笔记中保存着丰富的一手资料。接下来的五天，你可以借助 AI，也可以依靠自己的感知完成写作。</p>
          <p>每一次决定，都会改变这篇稿子，也改变这五天的质地。</p>
          <p class="briefing-signoff">接下来的五天，由你落笔。</p>
        </div>
        </section>
        </div></div>`;
}

function openWritingTaskReview(opener) {
  const dialog = document.createElement('dialog');
  dialog.className = 'writing-task-review';
  dialog.innerHTML = `<article class="briefing-assignment">
    ${renderWritingTaskPages()}
    <footer>
      <button type="button" data-review-close>返回写作</button>
      <button type="button" data-review-turn>下一页：写作材料与方式 →</button>
    </footer>
  </article>`;
  const pages = [...dialog.querySelectorAll('.briefing-page')];
  const turn = dialog.querySelector('[data-review-turn]');
  let pageIndex = 0;
  dialog.setAttribute('aria-labelledby', 'briefing-title');
  turn.onclick = () => {
    pageIndex = 1 - pageIndex;
    pages.forEach((page, index) => {
      page.classList.toggle('is-current', index === pageIndex);
      page.inert = index !== pageIndex;
    });
    const title = pages[pageIndex].querySelector('h2');
    dialog.setAttribute('aria-labelledby', title.id);
    turn.textContent = pageIndex === 0 ? '下一页：写作材料与方式 →' : '← 上一页';
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
    window.MessageSound?.playBriefingPageTurn();
  };
  dialog.querySelector('[data-review-close]').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    dialog.remove();
    opener.focus({ preventScroll: true });
  });
  document.body.append(dialog);
  dialog.showModal();
}

function openOpeningBriefing() {
  if (state.view !== 'text' || state.openingComplete || state.briefingDismissed || state.briefingOpened) return;
  state.briefingOpened = true;
  window.MessageSound?.playEnvelope();
  const page = document.querySelector('.opening-briefing');
  if (!page) { render(); return; }
  const letter = page.querySelector('.briefing-assignment');
  letter.hidden = false;
  letter.classList.add('is-extracting');
  letter.addEventListener('animationend', () => letter.classList.remove('is-extracting'), { once: true });
  const envelope = page.querySelector('.envelope-trigger');
  envelope.disabled = true;
  envelope.setAttribute('aria-hidden', 'true');
  page.querySelector('.envelope-hint').hidden = true;
  page.classList.add('is-open');
  letter.focus({ preventScroll: true });
}

function showOpeningBriefingPage(step) {
  const letter = document.querySelector('.briefing-assignment');
  const pages = letter?.querySelector('.gameplay-page-stack');
  if (!pages) return false;
  const next = Number(pages.dataset.briefingPage) + step;
  if (next < 0 || next > 2) return false;
  if (next === 1) {
    warmOpeningRoom();
    window.warmOpeningScore?.();
  }
  pages.dataset.briefingPage = String(next);
  const isGameplay = next === 2;
  pages.querySelectorAll('.briefing-page').forEach((page, index) => {
    page.classList.toggle('is-current', index === next);
    page.inert = index !== next;
  });
  const continueButton = letter.querySelector('[data-action="dismiss-briefing"]');
  continueButton.textContent = [
    '下一页：写作材料与方式 →', '下一页：玩法介绍 →', '继续 →'
  ][next];
  window.GameplayIntro?.setPage(pages, isGameplay, continueButton);
  const title = ['briefing-title', 'briefing-process-title', 'gameplayPageTitle'][next];
  letter.setAttribute('aria-labelledby', title);
  letter.querySelector('[data-action="previous-briefing"]').hidden = next === 0;
  if (!isGameplay) letter.querySelector('#' + title).focus({ preventScroll: true });
  window.MessageSound?.playBriefingPageTurn();
  return true;
}

function dismissOpeningBriefing() {
  if (state.view !== 'text' || state.openingComplete || state.briefingDismissed || !state.briefingOpened) return;
  if (document.querySelector('[data-action="dismiss-briefing"]')?.disabled) return;
  if (showOpeningBriefingPage(1)) return;
  state.briefingDismissed = true;
  const page = document.querySelector('.opening-briefing');
  const enterRoom = () => {
    briefingTransitionTimer = null;
    if (state.view !== 'text' || !state.briefingDismissed) return;
    render();
    document.querySelector('[data-action="toggle-pause"]')?.focus({ preventScroll: true });
  };
  if (!page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { enterRoom(); return; }
  page.classList.add('is-dismissed');
  page.inert = true;
  briefingTransitionTimer = window.setTimeout(enterRoom, 300);
}

function renderText() {
  if (!state.openingComplete && !state.briefingDismissed) return renderOpeningBriefing();
  if (state.storyStep === 'final') return renderFinalAnalysis();
  const entry = getEntry();
  if (state.openingComplete) warmTextScene(sceneTimeOrder[sceneTimeOrder.indexOf(state.sceneTime) + 1]);
  const visuals = sceneVisuals();
  const sceneBackgroundHtml = sceneLayersForRender().map(key => {
    const scene = sceneBackgrounds[key];
    const visual = visuals[key] || { opacity: 0, zIndex: 0 };
    return `<div class="scene-background" data-scene-time="${key}" style="opacity:${visual.opacity};z-index:${visual.zIndex}" aria-hidden="true">
      <img src="${sceneBaseImage}" alt=""><img src="${scene.light}" alt="">${scene.cup ? `<img src="${scene.cup}" alt="">` : ''}${scene.atmosphere ? `<img class="night-atmosphere" src="${scene.atmosphere}" alt="">` : ''}
    </div>`;
  }).join('');
  const computerLightHtml = `<img class="computer-screen-effect computer-screen-glow" src="assets/images/interactions/computer/computer-screen-glow-v03.png?v=20260922b" alt="" aria-hidden="true"><img class="computer-screen-effect computer-screen-core" src="assets/images/interactions/computer/computer-screen-core-v03.png?v=20260922b" alt="" aria-hidden="true">`;
  const timeIntroHtml = state.timeIntroVisible ? `<div class="node-time-card" role="status"><span>${state.timeLabel}</span></div>` : '';
  const hotspotButtons = {
    computer: '<button class="object-hotspot object-hotspot--computer" data-action="open-object-computer" type="button" aria-label="进入电脑屏幕界面"><span>电脑</span></button>',
    notebook: '<button class="object-hotspot object-hotspot--notebook" data-action="open-object-notebook" type="button" aria-label="查看笔记本纸页"><span>笔记本</span></button>',
    polaroid: '<button class="object-hotspot object-hotspot--polaroid" data-action="open-object-polaroid" type="button" aria-label="查看拍立得照片"><span>拍立得</span></button>'
  };
  const hotspotsHtml = state.storyStep === 'explore' && !state.activeObject && !state.paused
    ? availableObjectKeys().map((key) => hotspotButtons[key]).join('') : '';
  return `
    <section class="module-view experience-page ${entry.node === 3 && state.storyStep === 'choice' ? 'is-node-three-choice' : ''}">
      <h1 class="visually-hidden">文本线 · ${entry.title}</h1>
      <div class="experience-shell"><div class="story-layout"><div class="story-canvas">
        <div class="scene-window is-${state.storyStep} ${!state.openingComplete ? 'is-opening' : ''} ${state.activeObject ? 'has-object-plane' : ''} ${state.hotspotHintVisible ? 'show-hotspot-hint' : ''} ${state.paused ? 'is-paused' : ''}" data-scene-time="${state.sceneTime}" data-cup-level="${sceneBackgrounds[state.sceneTime].cupLevel}" data-transition-mode="${state.fadeMode}" data-night-holding="${state.nightHolding}" role="group" aria-label="${state.backgroundTransitioning ? `${sceneBackgrounds[state.previousSceneTime].label}逐渐过渡至` : ''}${sceneBackgrounds[state.sceneTime].label}的写作空间">
          ${sceneBackgroundHtml}${computerLightHtml}${timeIntroHtml}${hotspotsHtml}${MASCOT_SYSTEM.render(getMascotContext())}${renderObjectPlane()}
          <img class="blind-layer blind-layer--open" src="assets/images/ui/window-blinds/layers/WB-03_open-stacked-slats-web-v2.webp" alt="" aria-hidden="true">
          <div class="pause-shutter ${!state.openingComplete || state.paused ? 'is-active' : ''} ${state.paused ? 'is-paused-state' : 'is-entry-state'}" aria-hidden="${!state.openingComplete || state.paused ? 'false' : 'true'}">
            <img src="assets/images/ui/window-blinds/layers/WB-02_closed-slats-body-web-v2.webp" alt="">
            ${state.paused ? `<div class="pause-message" role="status"><strong>已暂停</strong><span>再次拉动右侧拉绳继续</span></div>` : ''}
          </div>
          <img class="blind-layer blind-layer--frame" src="assets/images/ui/window-blinds/layers/WB-01_fixed-window-frame-web-v2.webp" alt="" aria-hidden="true">
          <button class="blind-cord-control" data-action="toggle-pause" type="button" aria-label="${!state.openingComplete ? '拉动百叶窗，打开书房' : state.paused ? '拉动百叶窗，继续体验' : '拉动百叶窗，暂停体验'}" aria-pressed="${state.paused}" ${state.blindTransitioning || (!state.openingComplete && !state.briefingDismissed) ? 'disabled' : ''}>
            <img class="blind-cord" src="assets/images/ui/window-blinds/layers/WB-04_pull-cord-handle.webp" alt="">
          </button>
        </div>
      </div>${renderInteractionPanel()}</div></div>
      <nav class="scene-tools" aria-label="体验功能">
        ${renderSoundControls()}
        <button class="scene-tool scene-tool--restart" data-action="reset" type="button" aria-label="重新开始" title="重新开始">↻</button>
        <button class="scene-tool scene-tool--home" data-action="home" type="button" aria-label="返回入口" title="返回入口">⌂</button>
      </nav>
    </section>`;
}

const DRAFT_DECISIONS = {
  structure: {
    suggestion: 'clerk',
    options: {clerk: '店员在外卖员之前', rider: '外卖员在店员之前'},
    notes: ['夜班店员在收银台压低声音交班。', '外卖员进店休息，先看了一眼手机电量。']
  },
  details: {
    suggestion: 'phone',
    sentences: {phone: '手机屏幕亮起，又很快暗下去。', water: '那瓶水一直握在手里，瓶盖始终没有打开。'},
    options: {phone: '先写手机屏幕', water: '先写水瓶'},
    sources: {phone: '现场笔记 · 手机观察', water: '笔记第 4 页'}
  }
};

function resultDraftScope() {
  if (!isComputerResultOpen() || state.resultPage < 2) return '';
  if (state.currentResult === 'R-N1A') return 'structure';
  return ['R-1A2A', 'R-1B2A'].includes(state.currentResult) ? 'details' : '';
}

function draftDecision(scope) {
  const choice = state.draftDecisions?.[scope];
  return choice && Object.hasOwn(DRAFT_DECISIONS[scope].options, choice.value) ? choice : null;
}

function draftDecisionSummary(scope) {
  const choice = draftDecision(scope);
  if (!choice) return '';
  const action = choice.method === 'delegated' ? '你直接采用了 AI 建议' : '你对照采访记录后决定';
  const outcome = DRAFT_DECISIONS[scope].options[choice.value];
  return `${action}，${outcome}。`;
}

function draftAdvanceBlocked() {
  if (usesThreeScreenDetailOrder() && isDetailLeadStage()) return true;
  const scope = resultDraftScope();
  return scope === 'structure' && state.resultPage === 2 && (!draftDecision(scope) || state.outlineOrderOpen);
}

function outlinePeopleOrder(value) {
  const following = value === 'rider' ? ['外卖骑手', '夜班店员'] : ['夜班店员', '外卖骑手'];
  return ['代驾司机', ...following].join(' → ');
}

function isDetailLeadStage() {
  return isComputerResultOpen() && state.resultPage === 1 && ['R-1A2A', 'R-1B2A'].includes(state.currentResult);
}

function usesThreeScreenDetailOrder() {
  return state.storyStep === 'result' && document.documentElement?.dataset.detailOrder !== 'legacy' &&
    ['R-1A2A', 'R-1B2A'].includes(state.currentResult);
}

function usesDriverSceneContext() {
  return state.currentResult === 'R-1B2A' && usesThreeScreenDetailOrder() &&
    document.documentElement?.dataset.driverScene !== 'baseline';
}

function usesThreeScreenListening() {
  return state.storyStep === 'result' && state.currentResult === 'R-1A2B' &&
    document.documentElement?.dataset.listeningFlow !== 'baseline';
}

function usesRevisionNotes() {
  return state.storyStep === 'result' && state.currentResult === 'R-1B2B' &&
    document.documentElement?.dataset.revisionFlow !== 'baseline';
}

function renderDetailEvidenceRows() {
  const {sentences, sources, suggestion} = DRAFT_DECISIONS.details;
  const explicit = usesThreeScreenDetailOrder();
  return ['phone', 'water'].map(key => {
    const selected = state.detailLeadPick === key;
    const material = key === 'phone' ? '手机' : '水瓶';
    const personalText = explicit ? '我选这条先写' : (selected ? '已选为先写' : '先写这条');
    const personalLabel = explicit ? `自己先写${material}` : `${material}细节，${selected ? '取消优先写入' : '优先写入'}`;
    const personal = `<button type="button" data-action="detail-lead-${key}" ${explicit ? '' : `aria-pressed="${selected}"`} aria-label="${personalLabel}">${personalText}</button>`;
    const actions = explicit && key === suggestion ? `<span class="detail-lead-actions"><button type="button" class="detail-lead-adopt" data-action="detail-lead-suggestion" aria-label="由 AI 决定先写这条，先写${material}">由 AI 决定先写这条</button>${personal}</span>` : personal;
    return `<p class="detail-lead-row"><span><b>${sentences[key]}</b><small class="result-source">${sources[key]}</small></span>${actions}</p>`;
  }).join('');
}

function pickDetailLead(key) {
  const direct = usesThreeScreenDetailOrder();
  const isSuggestion = direct && key === 'suggestion';
  if (!isDetailLeadStage() || readingBlocked() || (!isSuggestion && !Object.hasOwn(DRAFT_DECISIONS.details.options, key))) return;
  if (direct) { commitDetailLead(key); return; }
  state.detailLeadPick = state.detailLeadPick === key ? null : key;
  render();
  document.querySelector(`[data-action="detail-lead-${key}"]`)?.focus({preventScroll:true});
}

function commitDetailLead(key) {
  const method = Object.hasOwn(DRAFT_DECISIONS.details.options, key) ? 'personal' : 'delegated';
  const value = method === 'personal' ? key : DRAFT_DECISIONS.details.suggestion;
  state.detailLeadPick = null;
  state.resultPage = 2;
  state.computerUiState = 'node2-result-2';
  setDraftOrder('details', method, value);
  render();
  window.MascotInteraction?.confirm('wink');
  focusReading();
}

function renderOutlineOrderPanel() {
  const config = DRAFT_DECISIONS.structure;
  const saved = draftDecision('structure');
  return `<section class="computer-outline-document outline-order-panel" aria-labelledby="outline-order-title">
    <header class="outline-order-header">
      <h3 id="outline-order-title" tabindex="-1">三类夜行者 · 人物顺序</h3>
      <button class="outline-order-back" type="button" data-action="outline-order-back">← 返回大纲</button>
    </header>
    <div class="outline-order-columns">
      <section class="outline-order-recommendation">
        <h4>AI 建议</h4>
        <p>${outlinePeopleOrder(config.suggestion)}</p>
        <button type="button" data-action="draft-order-suggestion" aria-pressed="${saved?.method === 'delegated'}">采用 AI 建议</button>
      </section>
      <section class="outline-order-personal">
        <h4>对照采访笔记，自己选顺序</h4>
        <div class="outline-order-notes">${config.notes.map(note => `<p>${note}</p>`).join('')}</div>
        <div class="outline-order-choices" role="group" aria-label="选择人物出场顺序">
          ${Object.keys(config.options).map(value => `<button type="button" data-action="draft-order-${value}" aria-pressed="${saved?.method === 'personal' && saved.value === value}">${outlinePeopleOrder(value)}</button>`).join('')}
        </div>
      </section>
    </div>
  </section>`;
}

function showOutlineOrder(open) {
  if (resultDraftScope() !== 'structure' || state.resultPage !== 2 || readingBlocked()) return;
  state.outlineOrderOpen = open;
  state.outlineOrderNotesOpen = open;
  render();
  if (open) {
    const panel = document.querySelector('.outline-order-panel');
    if (panel) panel.scrollTop = 0;
  }
  document.querySelector(open ? '#outline-order-title' : '[data-action="outline-order-open"]')?.focus({preventScroll:true});
}

function chooseDraftOrder(action, button) {
  if (resultDraftScope() !== 'structure' || state.resultPage !== 2 || readingBlocked() || !state.outlineOrderOpen || !button.closest('.outline-order-panel')) return;
  const config = DRAFT_DECISIONS.structure;
  const method = action === 'suggestion' ? 'delegated' : 'personal';
  const value = method === 'delegated' ? config.suggestion : action;
  if (!Object.hasOwn(config.options, value)) return;
  const previous = draftDecision('structure');
  if (previous?.method !== method || previous.value !== value) {
    setDraftOrder('structure', method, value);
  }
  showOutlineOrder(false);
  window.MascotInteraction?.confirm('smile');
}

function clearDraftOrder(scope) {
  delete state.draftDecisions[scope];
  state.textJudgments = (state.textJudgments || []).filter(event => event.scope !== scope || event.source !== 'draft-order');
}

function setDraftOrder(scope, method, value) {
  if (document.documentElement.hasAttribute('data-reading-backtrack')) clearDraftOrder(scope);
  state.draftDecisions[scope] = {method, value};
  TextPerception.recordJudgment(scope, method, 'draft-order', value);
}

function orderedDriverDetails(phone, water) {
  return draftDecision('details')?.value === 'water' ? [water, phone] : [phone, water];
}

function resultReadingPages() {
  if (usesThreeScreenDetailOrder() || usesThreeScreenListening()) return [0, 1, 2];
  if (getResult()?.node === 4 && nodeFourIsAi()) return [0, 2, 3];
  return [0, 1, 2, 3];
}

function canRewindResult() {
  return document.documentElement.hasAttribute('data-reading-backtrack')
    && state.storyStep === 'result' && !readingBlocked()
    && !(getResult()?.node === 4 && state.nodeFourSent);
}

function renderInteractionPanel() {
  const entry = getEntry();
  const threeScreenDetails = usesThreeScreenDetailOrder();
  const threeScreenListening = usesThreeScreenListening();
  const revisionNotes = usesRevisionNotes();
  let content = '';
  let readingKind = '';
  const nodeThreeAdvanceLabels = {
    'R-N3P1A': ['查看收尾方向', '写入结尾', '重读修改后的段落', '发送前再检查'],
    'R-N3P1B': ['回到文稿', '完成改写', '重读修改后的段落', '发送前再检查'],
    'R-N3P2A': ['选择主题', '写入结尾', '重读修改后的段落', '发送前再检查'],
    'R-N3P2B': ['检查衔接', '完成局部调整', '重读修改后的段落', '发送前再检查'],
    'R-N3P3A': ['比较方向', '写入结尾', '重读修改后的段落', '发送前再检查'],
    'R-N3P3B': ['删改尝试', '写入正文', '重读修改后的段落', '发送前再检查']
  };
  const computerAdvanceLabels = getResult()?.node === 4
    ? [nodeFourIsAi() ? '确认最终版本' : state.reviewWorkspace?.friendSent ? '回到朋友的反馈' : '发给朋友看看', '确认最终版本', '确认通读并发送', '回顾这次写作']
    : getResult()?.node === 3
    ? nodeThreeAdvanceLabels[state.currentResult]
    : isNodeTwoComputerResultOpen()
    ? {
        'R-1A2A': ['开始核对', '安排细节顺序', '查看写入结果', '确认并继续'],
        'R-1A2B': threeScreenListening ? ['标记依据', '查看改写后的段落', '确认并继续', '确认并继续'] : ['标记依据', '调整段落', '重读修改后的段落', '确认并继续'],
        'R-1B2A': [usesDriverSceneContext() ? '查看司机这段的材料' : '核对分类', '安排细节顺序', '查看写入结果', '确认并继续'],
        'R-1B2B': revisionNotes ? ['回到初稿核对', '查看删改痕迹', '读修订后的稿件', '确认并继续'] : ['对照笔记', '修正初稿', '重读修改后的段落', '确认并继续']
      }[state.currentResult]
    : ['筛选方案', '生成大纲', '查看已定大纲', '确认并继续'];
  const notebookAdvanceLabels = getResult()?.node === 2 ? [threeScreenListening ? '回听采访片段' : revisionNotes ? '回到初稿核对' : '对照笔记', '调整段落', '重读修改后的段落', '确认并继续'] : getResult()?.node === 4 ? computerAdvanceLabels : getResult()?.node === 3
    ? nodeThreeAdvanceLabels[state.currentResult]
    : ['整理笔记', '重新翻看', '保留这些记录', '确认并继续'];
  if (state.storyStep === 'result') {
    const result = getResult();
    readingKind = STORY_CONTENT.resultStages[state.resultPage];
    const visiblePages = resultReadingPages();
    const visiblePage = Math.min(state.resultPage, visiblePages.at(-1));
    const canRewind = canRewindResult();
    content = `<p class="subtitle-text">${currentSurfaceSubtitle(result.node === 4 ? nodeFourReadingCopy() : result.node === 3 ? nodeThreeResultReadingCopy(result, readingKind) : result[readingKind])}</p>
      <div class="reading-progress" aria-label="结果内容第${visiblePages.indexOf(visiblePage) + 1}段，共${visiblePages.length}段">
        ${visiblePages.map((page, index) => {
          const mark = `<i class="${page <= visiblePage ? 'is-active' : ''}" aria-hidden="true"></i>`;
          if (!canRewind || page >= visiblePage) return mark;
          const label = `返回本节点第${index + 1}步`;
          return `<button class="reading-step-back" type="button" data-action="rewind-result-${page}" aria-label="${label}" title="${label}">${mark}</button>`;
        }).join('')}
      </div>`;
  } else if (state.storyStep === 'node-intro') {
    readingKind = 'node-intro';
    content = `<p class="subtitle-kicker">节点${entry.node} · ${entry.title}</p><p class="subtitle-text">${entryIntroPages(entry)[state.introPage]}</p>`;
  } else if (state.storyStep === 'send') {
    readingKind = 'send';
    content = `<p class="subtitle-kicker">任务完成</p><p class="subtitle-text">点右下角「查看分析」，回顾这次写作中的工具使用、材料处理和修改记录。</p>`;
  } else if (state.storyStep === 'story') {
    if (state.openingComplete) readingKind = 'story';
    content = !state.openingComplete
      ? state.briefingDismissed
        ? `<p class="subtitle-kicker">进入故事</p><p class="subtitle-text">晨光落进书房，故事正等着你写下第一笔。</p><p class="opening-instruction">拉动右侧拉绳，开始这五天的写作</p>`
        : `<p class="subtitle-kicker">在落笔之前</p><p class="subtitle-text">先读一读这次的写作任务。准备好后，收起纸页，再打开窗户。</p>`
      : `<p class="subtitle-kicker">节点1 · ${entry.title}</p><p class="subtitle-text">${entry.intro}</p>`;
  } else if (state.storyStep === 'explore') {
    const available = availableObjectKeys();
    const visited = state.visitedObjects.filter((key) => available.includes(key));
    const sourcesReady = state.currentEntry !== 'NODE-3P1' || (nodeThreeSourceAvailable() && state.nodeThreeSourceChecks.length === 3);
    const readyForChoice = !state.activeObject && available.every((key) => visited.includes(key)) && sourcesReady;
    const exploreCopy = entry.node === 2
      ? '查看采访笔记和已经写好的段落。'
      : entry.node === 3
        ? '书房里有两处内容可以查看。'
        : entry.node === 4 ? '先查看桌上的材料，再决定接下来怎么做。' : '点击书房中的电脑、笔记本或墙上的拍立得，查看与写作有关的线索。';
    const openingClue = state.activeObject === 'polaroid' && state.polaroidFocused ? 'polaroidCloseup' : state.activeObject;
    const exploreSubtitle = polaroidWipeTimer !== null && state.activeObject === 'polaroid'
      ? '你用指腹轻轻拭去白边上的浮灰。'
      : entry.explorationSubtitles?.[openingClue] || exploreCopy;
    content = `<p class="subtitle-kicker">自由探索</p><p class="subtitle-text">${exploreSubtitle}</p>
      ${currentSurfaceSubtitle('') ? `<p class="subtitle-context">${currentSurfaceSubtitle('')}</p>` : ''}
      <p class="object-visit-status">${visited.length ? `已查看：${visited.map((key) => objectData[key].name).join('、')}` : `场景中有${available.length === 2 ? '两个' : '三个'}物品可以查看`}</p>
      ${nodeThreeSourceAvailable() ? `<p class="source-check-status">句子来源：已核对 ${state.nodeThreeSourceChecks.length} / 3</p>` : ''}
      ${readyForChoice ? '<button class="explore-choice-button" data-action="finish-explore" type="button">进入选择 <span aria-hidden="true">›</span></button>' : ''}`;
  } else {
    content = `<p class="subtitle-kicker">节点${entry.node} · ${entry.title}</p><p class="prompt">${entry.prompt}</p><div class="choice-list">
      ${Object.entries(entry.options).map(([id, label]) => `<button class="choice-button" data-action="choose-${id}" type="button" ${state.paused ? 'disabled' : ''}>
        <span class="choice-key">${id}</span><span class="choice-label">${entry.optionTitles?.[id] ? `<small>${entry.optionTitles[id]}</small>` : ''}${label}</span><span class="choice-arrow" aria-hidden="true">›</span>
      </button>`).join('')}</div>`;
  }
  const choosingDetailOrder = isDetailLeadStage();
  const computerAdvanceLabel = choosingDetailOrder && !threeScreenDetails
    ? state.detailLeadPick ? '按所选顺序写入正文' : '沿用 AI 顺序写入正文'
    : threeScreenDetails && state.resultPage >= 2 ? '确认并继续' : isComputerResultOpen() ? computerAdvanceLabels[state.resultPage] : '';
  const notebookAdvanceLabel = isNotebookResultOpen() ? notebookAdvanceLabels[state.resultPage] : '';
  const reviewReceipt = entry.node === 4 && state.storyStep === 'result' && state.resultPage === 3 && state.nodeFourSent;
  const advanceLabel = state.nightHolding ? '夜色渐深…' : state.pendingResultExit ? '时间慢慢过去…' : reviewReceipt ? '前往回顾' : computerAdvanceLabel || notebookAdvanceLabel || (state.storyStep === 'send' ? '查看分析' : '继续');
  const closedEntry = state.storyStep === 'story' && state.briefingDismissed && !state.openingComplete;
  return `<section class="interaction-panel ${readingKind || closedEntry ? 'is-reading' : ''} ${state.paused ? 'is-paused' : ''}" data-node="${entry.node}" data-reading-kind="${readingKind}" aria-live="polite">
    ${entry.node === 3 && state.storyStep === 'choice' ? renderChoicePressure() : ''}${content}${closedEntry ? '<span class="task-reread" aria-hidden="true">&nbsp;</span>' : ''}${entry.node===1&&state.openingComplete&&['story','node-intro'].includes(state.storyStep)?'<button type="button" class="task-reread" data-action="reread-writing-task">重读写作任务 ↗</button>':''}${readingKind && !(choosingDetailOrder && threeScreenDetails) && !(getResult()?.node === 4 && state.storyStep === 'result' && state.resultPage === 2) ? `<button class="subtitle-advance-zone" type="button" data-action="advance-reading" aria-label="${advanceLabel}" ${readingBlocked() || draftAdvanceBlocked() || (getResult()?.node === 4 && state.storyStep === 'result' && !nodeFourStageReady()) ? 'disabled' : ''}><span>${advanceLabel} <span aria-hidden="true">›</span></span></button>` : ''}
  </section>`;
}

function renderObjectPlane() {
  if (!state.activeObject || state.storyStep === 'node-intro') return '';
  const object = objectData[state.activeObject];
  let inner = '';
  if (state.activeObject === 'computer') {
    inner = `<div class="object-plane-art-wrap object-plane-art-wrap--computer"><img class="object-plane-art object-plane-art--computer" src="assets/images/ui/object-planes/final/OP-01_computer-panel_v05.webp" alt="完整显示屏与部分键盘的正视电脑界面">${renderComputerScreenUi()}</div>
      `;
  } else if (state.activeObject === 'notebook') {
    inner = `<div class="object-plane-art-wrap object-plane-art-wrap--notebook" aria-label="写有零散采访记录的打开笔记本"><img class="object-plane-art object-plane-art--notebook" src="assets/images/ui/object-planes/final/OP-02_notebook-panel_v05.webp" alt="以平面图形式完整展开的笔记本">${renderNotebookPaperUi()}</div>
      `;
  } else {
    const isOpeningPhoto = getEntry().node === 1 && state.storyStep === 'explore';
    const nodeThreeFocus = getEntry().node === 3 ? `is-node-three-focus route-${nodeThreeRouteKey()}` : '';
    const photoLabel = isOpeningPhoto
      ? (state.polaroidFocused ? '正在近看拍立得' : '擦去浮灰，凑近看拍立得')
      : (state.polaroidFocused ? '拍立得中的现场细节已聚焦' : '点击模糊的拍立得，聚焦现场细节');
    inner = `<button class="object-plane-art-wrap object-plane-art-wrap--polaroid ${isOpeningPhoto ? 'is-opening-photo' : nodeThreeFocus} ${state.polaroidFocused ? 'is-focused' : ''}" data-action="focus-polaroid" type="button" aria-label="${photoLabel}" aria-busy="${isOpeningPhoto && polaroidWipeTimer !== null}"><img class="object-plane-art object-plane-art--polaroid" src="assets/images/ui/object-planes/final/OP-03_polaroid-panel_v04.webp" alt="以背景画风重绘的深夜便利店拍立得"><span class="polaroid-focus-mask" aria-hidden="true"></span>${isOpeningPhoto && !state.polaroidFocused ? '<span class="polaroid-click-hint" aria-hidden="true">点击照片，擦去浮尘</span>' : ''}</button>`;
  }
  const closeButton = isGuidedObjectResultOpen() ? '' : '<button class="object-plane-close" data-action="close-plane" type="button" aria-label="返回书房"><span aria-hidden="true">←</span><span>返回</span></button>';
  return `<div class="object-overlay object-overlay--${state.activeObject} ${stableObjectRefresh ? 'is-stable-refresh' : ''}" data-action="dismiss-plane"><section class="object-plane object-plane--${state.activeObject}" role="dialog" aria-modal="${isGuidedObjectResultOpen() ? 'false' : 'true'}" aria-label="${object.name}交互界面">
    ${closeButton}${inner}
  </section></div>`;
}

function renderComputerScreenUi() {
  return decorateComputerDesktop(renderComputerScreenContent());
}
function renderComputerScreenContent() {
  if (getEntry()?.node === 4) return renderNodeFourComputerUi();
  if (getResult()?.node === 3 && state.storyStep === 'result') return renderNodeThreeResultComputerUi();
  if (isNodeTwoComputerResultOpen()) return renderNodeTwoResultComputerUi();
  if (getEntry()?.node === 2) return renderNodeTwoComputerScreenUi();
  if (getEntry()?.node === 3 && state.storyStep === 'explore') return renderNodeThreeComputerScreenUi();
  const uiState = state.computerUiState || 'blank';
  const outlineChoice = draftDecision('structure');
  const canConfirmOutline = resultDraftScope() === 'structure' && state.resultPage === 2;
  const peopleOrder = outlinePeopleOrder(outlineChoice?.value);
  const orderLabel = canConfirmOutline ? outlineChoice ? '当前顺序' : 'AI 建议顺序' : '';
  const orderTag = canConfirmOutline ? `<button class="outline-order-tag${outlineChoice ? ' is-confirmed' : ''}" type="button" data-action="outline-order-open" aria-label="${outlineChoice ? '已确认，查看人物顺序' : '选择人物出场顺序'}">${outlineChoice ? '已确认' : '选择顺序'}</button>` : '';
  const outlineHtml = uiState === 'outline' ? `<div class="computer-outline-document" aria-label="四章文章大纲">
    <div class="computer-outline-heading"><span>文章结构草案</span><i></i></div>
    <ol>
      <li><b>01</b><span><strong>深夜来客</strong><small>从夜间营业情况切入</small></span></li>
      <li><b>02</b><span><strong>便利店</strong><small>城市中的夜间停靠空间</small></span></li>
      <li class="is-reordered${orderTag ? ' has-order-tag' : ''}"><b>03</b><span><strong>三类夜行者</strong><small data-draft-people-order>${orderLabel ? `<b class="outline-order-label">${orderLabel}</b>` : ''}${peopleOrder}</small></span>${orderTag}</li>
      <li class="is-ending"><b>04</b><span><strong>连接与距离</strong><small>结尾回到具体人物</small></span></li>
    </ol>
  </div>` : `<div class="computer-empty-document ${uiState !== 'blank' ? 'is-obscured' : ''}" aria-label="尚未开始的空白文档">
    <span class="computer-empty-title"></span><i class="computer-empty-cursor"></i>
  </div>`;
  const selectionElapsed = state.computerSelectionStartedAt == null ? 1850 : performance.now() - state.computerSelectionStartedAt;
  const selectionSettled = selectionElapsed >= 1850 || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aiWindow = ['drafts', 'selected'].includes(uiState) ? `<section class="computer-ai-window is-${uiState} ${uiState === 'selected' && selectionSettled ? 'is-selection-settled' : ''}" style="--proposal-dismiss-delay: ${350 - selectionElapsed}ms" aria-label="AI提供的三个文章结构方向">
    <header><span class="computer-ai-mark" aria-hidden="true"></span><strong>结构方向</strong></header>
    <div class="computer-proposal-list">
      <article class="computer-proposal is-side proposal-people"><span>人物线</span><h3>从人物展开</h3><p>夜班店员<br>代驾司机<br>外卖骑手</p></article>
      <article class="computer-proposal is-primary proposal-data"><span>营业线</span><h3>从营业切入</h3><p>夜间营业<br>与来客变化</p><i${uiState === 'drafts' ? ' hidden' : ''}>保留</i></article>
      <article class="computer-proposal is-side proposal-place"><span>空间线</span><h3>从空间展开</h3><p>便利店作为<br>夜间停靠空间</p></article>
    </div>
  </section>` : '';
  const screenDocument = uiState === 'outline' && canConfirmOutline && state.outlineOrderOpen ? renderOutlineOrderPanel() : outlineHtml;
  return `<div class="computer-screen-ui is-${uiState}" data-computer-ui-state="${uiState}">${screenDocument}${aiWindow}</div>`;
}

function nodeThreeResultReadingCopy(result, stage) {
  const path = pathThrough(3);
  const mixed = {
    '1A-2B-3A': {
      narrative1: 'AI从人物段落中归纳四个主题方向，供你与现有文字对照。',
      narrative2: '你选择“城市夜间的临时连接”，以司机在自动门旁停留的画面完成结尾。',
      achievement: '结尾由你写成，自动门、手机和水瓶旁列出对应的录音与笔记依据。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。'
    },
    '1B-2A-3A': {
      narrative1: 'AI从整理后的材料中归纳四个主题方向，供你与现有文字对照。',
      narrative2: '你选择“短暂连接”，依据自动门反复开合的记录写完结尾。',
      achievement: '结尾由你写成，文旁标明自动门、手机和水瓶的采访来源。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。'
    },
    '1A-2B-3B': {
      narrative1: '你翻看现场笔记，选出自动门合上后司机仍蹲在门口台阶上的结尾画面。',
      narrative2: 'AI整理前文与这段描写的连接，保留你选定的结尾。',
      achievement: '局部衔接已调整，司机、手机和水瓶的现场依据保留在文旁。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。'
    },
    '1B-2A-3B': {
      narrative1: '你翻看手写笔记，选出司机在门外看手机的结尾画面。',
      narrative2: 'AI整理前文与这段描写的连接，保留司机看手机的画面。',
      achievement: '前文与结尾的连接已整理，文旁保留自动门、手机和水瓶的来源。',
      reflection: '结尾已经写完，接下来进行发送前的最后检查。'
    }
  };
  return mixed[path]?.[stage] || result[stage];
}

function renderNodeThreeResultComputerUi() {
  const page = Math.max(0, Math.min(state.resultPage, 3));
  const resultId = state.currentResult;
  const documentHeader = () => `<header class="node-three-result-header"><strong>《连接的距离》</strong></header>`;
  const article = (paragraphs, aside = '') => `<div class="node-three-result-workspace"><article class="node-three-result-copy">${paragraphs.map((text) => `<p>${text}</p>`).join('')}</article>${aside}</div>`;
  const panel = (title, items, className = '') => `<aside class="node-three-result-panel ${className}" aria-label="${title}"><header>${title}</header>${items.map((item) => `<p>${item}</p>`).join('')}</aside>`;
  const aiPanel = (title, items, selected) => panel(title, items.map((item) => `<span class="${item === selected ? 'is-selected' : ''}">${item}</span>`), 'is-ai-result');
  const ending = storyEnding();
  const finalEnding = ending.text;
  const finalEndingWithSources = () => ending.order.map(partIndex => {
    const part = ending.parts[partIndex];
    const sourceIndex = part.includes('手机') ? 1 : part.includes('水瓶') ? 2 : 0;
    return renderSourceAnchor(sourceIndex, part);
  }).join('');
  const finalSourceComments = [
    { title: '录音 03 · 02:47', detail: '自动门开合的环境声' },
    { title: '现场笔记 · 手机观察', detail: '手机亮起后很快暗下' },
    { title: '笔记第 4 页', detail: '水瓶始终没有打开' }
  ];
  const completion = (records) => `${documentHeader()}<div class="node-three-result-workspace is-clean-completion"><article class="node-three-result-copy"><p>${finalEnding}</p>${state.activeObject === 'notebook' ? '<button class="revision-log-trigger" data-action="open-revision-log" type="button">查看修改记录 ›</button>' : ''}</article></div>${state.activeObject === 'notebook' ? renderRevisionLog([...records, `结尾落点：${ending.theme}`]) : ''}`;
  let body = '';

  if (resultId === 'R-N3P1A') {
    if (page === 0) body = `${documentHeader()}${article([`自动门合上以后，他仍蹲在门口台阶上。${renderSourceAnchor(0, '手机屏幕亮起，又很快暗下去。')}`, renderSourceAnchor(1, '那瓶水一直握在手里，瓶盖始终没有拧开。')], renderSourceCommentPanel('来源批注', finalSourceComments.slice(1)))}`;
    else if (page === 1) body = `${documentHeader()}${article(['自动门合上以后，他仍蹲在门口台阶上。手机屏幕亮起，又很快暗下去。', '那瓶水一直握在手里，瓶盖始终没有拧开。'], aiPanel('AI 收尾方向', ['回到自动门', '回到城市灯光', '停在未拧开的水瓶'], '停在未拧开的水瓶'))}`;
    else if (page === 2) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('采用依据', finalSourceComments))}`;
    else body = completion(['2 项采访材料已回到具体句子', '1 项支撑不足的概括已移出正文', '最终结尾由作者确认']);
  } else if (resultId === 'R-N3P1B') {
    if (page <= 1) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('重写依据', finalSourceComments))}`;
    else if (page === 2) body = `${documentHeader()}${article([finalEnding], panel('改写结果', ['<b>人物顺序</b><span>回到代驾司机</span>', '<b>段落动作</b><span>核对后安排描写顺序</span>']))}`;
    else body = completion(['结尾人物回到代驾司机', '自动门、手机与水瓶均有现场记录', '核对材料后重排描写顺序']);
  } else if (resultId === 'R-N3P2A') {
    if (page === 0) body = `${documentHeader()}${article([finalEnding], aiPanel('AI 归纳主题', ['城市夜间的临时连接', '被效率挤压的停留', '短暂连接', '夜间劳动'], ending.theme))}`;
    else if (page === 1) body = `${documentHeader()}${article([`主题方向：${ending.theme}`, finalEnding], panel('写作处理', ['<b>主题</b><span>由全文材料归纳</span>', '<b>现场画面</b><span>由作者从笔记中选择</span>']))}`;
    else if (page === 2) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('结尾依据', finalSourceComments))}`;
    else body = completion([`AI仅用于归纳“${ending.theme}”的主题方向`, '现场画面来自录音与笔记', '最终文字由作者完成']);
  } else if (resultId === 'R-N3P2B') {
    if (page <= 1) body = `<section class="continuity-console continuity-simple stage-${page}" aria-label="AI助手检查段落衔接"><header><div><small>AI助手</small><strong>检查前文与结尾</strong></div></header><article class="continuity-ending"><small>你选定的结尾</small><p>${finalEnding}</p></article><p class="continuity-advice"><b>AI助手：</b>${page === 0 ? '检查前文能否接上这段描写，保留你选定的结尾。' : '让前文直接接到司机的动作，结尾不再重复解释主题。'}</p></section>`;
    else if (page === 2) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('现场依据', finalSourceComments))}`;
    else body = completion(['前文与结尾的连接已整理', '保留你选定的人物动作', '未新增生成内容']);
  } else if (resultId === 'R-N3P3A') {
    if (page === 0) body = `${documentHeader()}${article(['自动门合上以后，他仍蹲在门口台阶上。手机屏幕暗了下去，手里的水瓶依旧没有打开。'], aiPanel('AI 收尾方向', ['回到门口的灯', '回到反复开合的门', '回到未打开的水瓶', '回到夜班结束前的安静'], '回到未打开的水瓶'))}`;
    else if (page === 1) body = `${documentHeader()}${article([finalEnding], panel('采用方式', ['<b>结构参考</b><span>水瓶与安静两个方向</span>', '<b>文字来源</b><span>作者根据笔记重新写成</span>']))}`;
    else if (page === 2) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('结尾来源', finalSourceComments))}`;
    else body = completion(['AI提供收尾方向，没有直接写入正文', '动作、声音与人物来自采访材料', '作者筛选并完成最终文字']);
  } else {
    if (page < 2) body = `${documentHeader()}${article([finalEnding], panel('独立完成', ['<b>保留画面</b><span>自动门合上后的短暂安静</span>', '<b>写作方式</b><span>作者自行完成结尾</span>']))}`;
    else if (page === 2) body = `${documentHeader()}${article([finalEndingWithSources()], renderSourceCommentPanel('使用材料', finalSourceComments))}`;
    else body = completion(['动作与声音来自此前采访记录', '结尾由作者独立完成', '未使用 AI 生成文字']);
  }

  return `<div class="computer-screen-ui is-node-three-result route-${resultId.toLowerCase()} stage-${page}" data-computer-ui-state="node3-result-${page}"><section class="node-three-result-document ${state.revisionLogOpen ? 'has-revision-log' : ''}">${body}</section><div class="result-stage-dots" aria-hidden="true">${[0, 1, 2, 3].map((index) => `<i class="${index <= page ? 'is-active' : ''}"></i>`).join('')}</div></div>`;
}

function renderRevisionLog(records) {
  if (!state.revisionLogOpen) return '';
  return `<section class="revision-log-window draggable-window" role="dialog" aria-modal="false" aria-label="修改记录"><header class="window-drag-handle" data-drag-window="revision-log"><div><small>《连接的距离》</small><strong>修改记录</strong></div><button data-action="close-revision-log" type="button" aria-label="关闭修改记录">×</button></header><ol>${records.map((record) => `<li>${record}</li>`).join('')}</ol><footer>文稿正文保持整洁，记录只在此窗口中查看。</footer></section>`;
}

function nodeThreeRouteKey() {
  if (getEntry()?.node === 4) return state.selections[1] === 'A' && state.selections[2] === 'A' ? 'p1' : state.selections[1] === 'B' && state.selections[2] === 'B' ? 'p3' : 'p2';
  if (state.currentEntry === 'NODE-3P1') return 'p1';
  if (state.currentEntry === 'NODE-3P2') return 'p2';
  return 'p3';
}

function renderAudioWaveform(compact = false) {
  const levels = [22, 38, 58, 32, 72, 46, 25, 64, 84, 52, 30, 68, 42, 76, 36, 24, 56, 88, 49, 30, 72, 55, 28, 63, 40, 79, 46, 26, 59, 35, 20];
  return `<div class="audio-waveform ${compact ? 'is-compact' : ''}" aria-hidden="true">${levels.map((level) => `<i style="--wave:${level}%"></i>`).join('')}</div>`;
}

function renderNodeThreeTrendPanel(route) {
  const icons = {
    document: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    editor: '<path d="M20 11a8 7 0 0 1-8 7H8l-5 3 1-6a7 7 0 0 1-1-4 8 7 0 0 1 17 0Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',
    social: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  };
  const active = state.nodeThreeEditorOpen ? 'editor' : state.nodeThreeSocialOpen ? 'social' : 'document';
  return `<nav class="story-desktop-taskbar" aria-label="电脑应用">${[['document','文档'],['editor','编辑聊天'],['social','社交热点']].map(([key,label]) => {
    const unread = key !== 'document' && !state.nodeThreeDesktopRead[`${state.currentEntry}-${key}`];
    return `<button class="desktop-app ${key === 'social' ? 'social-topic-notice' : ''} ${key === active ? 'is-active' : ''}" data-action="${key === 'social' ? 'open-node3-social' : `desktop-${key}`}" type="button" aria-label="${label}${unread ? '，有未读消息' : ''}" title="${label}" aria-pressed="${key === active}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>${unread ? '<i class="desktop-unread" aria-hidden="true"></i>' : ''}</button>`;
  }).join('')}</nav>`;
}

function nodeThreeEditorThread() {
  return STORY_CONTENT.nodeThreeEditorThreads[`1${state.selections[1]}-2${state.selections[2]}`];
}

function renderNodeThreeEditorWindow(route) {
  if (!state.nodeThreeEditorOpen) return '';
  const {messages, sent} = nodeThreeEditorThread();
  const session = editorChatSession();
  const replies = messages.slice(0, session.count).map((message, index) => renderTimedEditorReply(message, index, route)).join('');
  const draft = `<footer class="editor-send-draft"><p>${sent}</p><button data-action="send-node3-editor" type="button">发送</button></footer>`;
  return `<section class="editor-chat-window draggable-window timed-editor-chat" role="dialog" aria-label="与责任编辑的对话" aria-modal="false"><header class="window-drag-handle" data-drag-window="editor-chat"><div><small>聊天</small><strong>责任编辑</strong></div><button type="button" data-action="close-desktop-editor" aria-label="关闭编辑聊天">×</button></header><div class="editor-chat-body">${session.sent ? `<div class="editor-chat-row is-self"><span class="editor-chat-avatar is-self" role="img" aria-label="我的头像"></span><div class="editor-chat-message is-self"><p>${sent}</p></div></div>` : '<p class="editor-chat-empty">把目前的稿件发给编辑看看。</p>'}<div class="editor-timed-replies">${replies}</div><p class="editor-typing" role="status">${session.sent && session.count < messages.length ? '对方正在输入…' : ''}</p></div>${session.sent ? '' : draft}</section>`;
}

function editorChatSession() {
  const key = `1${state.selections[1]}-2${state.selections[2]}`;
  return state.nodeThreeChatSessions[key] ||= {sent: false, elapsed: 0, count: 0, autoScroll: true, scrollTop: 0};
}
function renderTimedEditorReply(message, index, route) {
  const voice = route === 'p3' && index === 0;
  return `<div class="editor-chat-row"><span class="editor-chat-avatar" role="img" aria-label="责任编辑的头像"></span><div class="editor-chat-message">${voice ? '<small>语音 00:08</small>' : ''}${voice ? '<audio class="editor-reminder-voice" controls preload="metadata" src="assets/audio/editor-deadline-reminder-v01.mp3" aria-label="播放责任编辑的催稿语音" style="display:block;width:300px;max-width:100%;margin:10px 0" onplay="if(state.paused){this.pause()}else{this.volume=(window.MessageSound?.volume()??100)/100}"></audio>' : ''}<p>${message}</p></div></div>`;
}
function sendNodeThreeEditor() {
  if (getEntry()?.node !== 3 || state.storyStep !== 'explore' || !state.nodeThreeEditorOpen || state.paused) return;
  const session = editorChatSession();
  if (session.sent) return;
  session.sent = true;
  render();
  window.MessageSound?.playEditorSend();
  ensurePressureTimer();
}
function renderChoicePressure() {
  const expired = state.nodeThreeChoiceRemaining <= 0;
  const seconds = Math.ceil(state.nodeThreeChoiceRemaining / 1000);
  return `<div class="choice-pressure ${expired ? 'is-expired' : ''}"><div class="choice-pressure-countdown" aria-live="off"><span aria-hidden="true">选择倒计时</span><div class="choice-pressure-track" role="progressbar" aria-label="选择提醒剩余时间，到时仍可继续选择" aria-valuemin="0" aria-valuemax="${NODE_THREE_CHOICE_DURATION_MS / 1000}" aria-valuenow="${seconds}"><span class="choice-pressure-fill" style="transform:scaleX(${state.nodeThreeChoiceRemaining / NODE_THREE_CHOICE_DURATION_MS})"></span></div><span class="choice-pressure-seconds" aria-hidden="true">${seconds} 秒</span></div><p class="choice-pressure-reminder" role="status">${expired ? '编辑：结尾定了吗？留点时间做最后检查。' : ''}</p></div>`;
}
function stopPressureTimer() {
  window.clearTimeout(pressureTimer); pressureTimer = null; pressureLastAt = 0;
}
function ensurePressureTimer() {
  if (pressureTimer !== null || state.view !== 'text' || getEntry()?.node !== 3) return;
  const chatPending = state.storyStep === 'explore' && editorChatSession().sent && editorChatSession().count < nodeThreeEditorThread().messages.length;
  if (!chatPending && state.storyStep !== 'choice') return;
  pressureLastAt = performance.now();
  pressureTimer = window.setTimeout(tickPressureTimer, 100);
}
function tickPressureTimer() {
  pressureTimer = null;
  const now = performance.now();
  const elapsed = Math.max(0, now - pressureLastAt);
  pressureLastAt = now;
  if (state.view !== 'text' || getEntry()?.node !== 3) return;
  if (!state.paused && !state.blindTransitioning && !document.hidden) {
    if (state.storyStep === 'choice') state.nodeThreeChoiceElapsed += elapsed;
    if (state.storyStep === 'choice' && state.nodeThreeChoiceRemaining > 0) {
      const previous = state.nodeThreeChoiceRemaining;
      state.nodeThreeChoiceRemaining = Math.max(0, previous - elapsed);
      const seconds = Math.ceil(state.nodeThreeChoiceRemaining / 1000);
      if ((seconds === 2 || seconds === 1) && seconds < Math.ceil(previous / 1000)) {
        window.MessageSound?.playChoiceReminder(seconds);
        TextPerception.save();
      }
      const clock = document.querySelector('.choice-pressure-seconds');
      if (clock && clock.textContent !== `${seconds} 秒`) clock.textContent = `${seconds} 秒`;
      document.querySelector('.choice-pressure-track')?.setAttribute('aria-valuenow', String(seconds));
      const fill = document.querySelector('.choice-pressure-fill');
      if (fill) fill.style.transform = `scaleX(${state.nodeThreeChoiceRemaining / NODE_THREE_CHOICE_DURATION_MS})`;
      if (state.nodeThreeChoiceRemaining === 0) {
        const reminder = document.querySelector('.choice-pressure-reminder');
        if (reminder) reminder.textContent = '编辑：结尾定了吗？留点时间做最后检查。';
        document.querySelector('.choice-pressure')?.classList.add('is-expired');
        window.MessageSound?.playDeadlineCall();
        TextPerception.save();
      }
    }
    if (state.storyStep === 'explore' && state.nodeThreeEditorOpen && state.activeObject === 'computer') {
      const session = editorChatSession();
      const messages = nodeThreeEditorThread().messages;
      if (session.sent && session.count < messages.length) {
        const nextReplyAt = 1500 + 900 * session.count;
        session.elapsed += elapsed;
        const list = document.querySelector('.editor-timed-replies');
        if (list && session.elapsed >= nextReplyAt) {
          const body = document.querySelector('.timed-editor-chat .editor-chat-body');
          const follow = session.autoScroll;
          list.insertAdjacentHTML('beforeend', renderTimedEditorReply(messages[session.count], session.count, nodeThreeRouteKey()));
          session.count += 1;
          session.elapsed = nextReplyAt;
          window.MessageSound?.play();
          TextPerception.save();
          const count = session.count;
          const typing = document.querySelector('.editor-typing');
          if (typing) typing.textContent = count < messages.length ? '对方正在输入…' : '';
          if (body && follow) { body.scrollTop = body.scrollHeight; session.scrollTop = body.scrollTop; }
          updateInteractionPanelUi();
        }
      }
    }
  }
  ensurePressureTimer();
}

const nodeThreeHotTopic = {
  title: 'AI参与了写作，哪些决定还是作者自己做的？',
  tags: ['AI写作', '原创表达'],
  summary: '一位科幻作家谈到，AI在她的新书创作流程中承担了约一半的工作，引发了讨论。她随后解释，AI参与了查资料、找灵感和调整大纲，最后的文字由她自己写定。',
  excerpts: [
    '商业逻辑下AI辅助写作是肯定是大趋势了，像短视频、网文、短剧这类快餐化的消费品对于AI的接受度很高，质量粗糙也可以量大取胜，所以体感上创作类的职业AI涉及度加速明显。',
    '文学艺术创作这块确实不太好说，AI说到底还是工具，就算使用了AI也不能把作者对于作品倾注的心血全盘否定掉。如果AI真的能帮助创作者把自己内心的想法更好的输出给世界的话，使用AI也不是什么问题。'
  ]
};

function renderNodeThreeSocialLayer() {
  if (!state.nodeThreeSocialOpen) return '';
  const topic = nodeThreeHotTopic;
  const comments = state.nodeThreeSocialComments;
  const escapeText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const icons = {
    comment: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-5l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><path d="M8 11h2m4 0h2"/>',
    like: '<path d="M8 10l4-7a2 2 0 0 1 2 2l-.5 4H19a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H8m0-10v10H4V10z"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const publicComment = (text, index) => `<article><span class="social-avatar avatar-${index + 1}" aria-hidden="true">${index + 1}</span><div><b>用户${String(index + 1).padStart(2, '0')}</b><p>${text}</p></div></article>`;
  return `<section class="social-topic-window draggable-window" role="dialog" aria-modal="false" aria-label="AI写作热点讨论">
    <header class="window-drag-handle" data-drag-window="social-topic"><strong>写作热议</strong><button data-action="close-node3-social" type="button" aria-label="关闭讨论窗口">×</button></header>
    <div class="hot-topic-thread">
      <article class="hot-topic-post">
        <span class="social-avatar social-avatar--post" aria-hidden="true">话</span>
        <div>
          <header><strong>匿名用户</strong></header>
          <h2>${topic.title}</h2>
          <p class="hot-topic-report"><span class="hot-topic-tags">${topic.tags.map(tag => `<span>#${tag}#</span>`).join(' ')}</span> ${topic.summary}</p>
        </div>
      </article>
      <div class="hot-topic-actions">
        <button data-action="toggle-node3-social-comments" type="button" aria-controls="nodeThreeSocialComments" aria-expanded="${state.nodeThreeSocialCommentsOpen}">${icon('comment')} 评论</button>
        <button data-action="like-node3-social" type="button" aria-pressed="${state.nodeThreeSocialLiked}">${icon('like')} ${state.nodeThreeSocialLiked ? '已赞' : '赞'}</button>
      </div>
      <section class="hot-topic-comments hot-topic-comment-preview" aria-label="评论预览" ${state.nodeThreeSocialCommentsOpen ? 'hidden' : ''}>
        <div class="social-topic-feed">${publicComment(topic.excerpts[0], 0)}</div>
      </section>
      <section id="nodeThreeSocialComments" class="hot-topic-comments" aria-labelledby="nodeThreeCommentTitle" ${state.nodeThreeSocialCommentsOpen ? '' : 'hidden'}>
        <form class="hot-topic-compose" aria-label="我方评论">
          <span class="social-avatar social-avatar--self" aria-hidden="true">我</span>
          <textarea id="nodeThreeSocialDraft" aria-label="写下我的评论，按回车发送" placeholder="写下你的评论，按回车发送" rows="1" enterkeyhint="send" required>
${escapeText(state.nodeThreeSocialDraft)}</textarea>
        </form>
        <header><h3 id="nodeThreeCommentTitle">评论</h3></header>
        <div class="social-topic-feed">
          ${comments.map(comment => `<article class="is-own" tabindex="-1"><span class="social-avatar social-avatar--self" aria-hidden="true">我</span><div><b>我</b><p>${escapeText(comment)}</p></div></article>`).join('')}
          ${topic.excerpts.map(publicComment).join('')}
        </div>
        <p class="hot-topic-fold-note">部分评论已折叠</p>
      </section>
    </div>
  </section>`;
}

function nodeThreeSourceAvailable() {
  if (state.currentEntry !== 'NODE-3P1' || state.storyStep !== 'explore') return false;
  const session = state.nodeThreeChatSessions['1A-2A'];
  return session?.sent === true && session.count >= STORY_CONTENT.nodeThreeEditorThreads['1A-2A'].messages.length;
}

function renderNodeThreeSourcePopup() {
  if (!nodeThreeSourceAvailable() || !state.nodeThreeSourcePopupOpen) return '';
  const sources = [
    { title: '手机亮起又暗下', detail: '现场笔记 · 手机观察：手机屏幕亮起，又很快暗下去', status: '可确认' },
    { title: '水瓶没有打开', detail: '笔记第 4 页：水瓶一直握在手里，瓶盖没有拧开', status: '可确认' },
    { title: '“城市仍未停下的呼吸”', detail: '作者概括，现有材料支撑不足', status: '需调整' }
  ];
  const checked = state.nodeThreeSourceChecks;
  return `<section class="node-three-source-popover" role="dialog" aria-modal="false" aria-label="逐项核验句子来源">
    <header><strong>核对这句话的来源</strong><span>${checked.length} / ${sources.length}</span></header>
    <div class="node-three-source-list">
      ${sources.map((source, index) => {
        const isChecked = checked.includes(index);
        return `<button class="node-three-source-item ${isChecked ? 'is-checked' : ''} ${index === 2 ? 'is-unverified' : ''}" data-action="check-node3-source-${index}" type="button">
          <span><b>${source.title}</b>${isChecked ? `<small>${source.detail}</small>` : ''}</span><em>${isChecked ? source.status : '点击核对'}</em>
        </button>`;
      }).join('')}
    </div>
    <button class="node-three-source-close" data-action="close-node3-source-popup" type="button" ${checked.length < sources.length ? 'disabled' : ''}>${checked.length < sources.length ? '请完成来源核验' : '完成核验'}</button>
  </section>`;
}

function renderNodeThreeComputerScreenUi() {
  const route = nodeThreeRouteKey();
  let documentBody = '';
  if (route === 'p1') {
    const sourcesAvailable = nodeThreeSourceAvailable();
    const sentence = '等待被夜色拉长，像城市仍未停下的呼吸。';
    documentBody = `<section class="node-three-document" aria-label="${sourcesAvailable ? '带有编辑批注的人物段落' : '人物段落'}">
      <header><strong>《连接的距离》</strong></header>
      <article>
        <p>自动门合上以后，他仍蹲在门口台阶上。${orderedDriverDetails('手机屏幕亮起，又很快暗下去。', '那瓶水一直握在手里，瓶盖始终没有拧开。')[0]}</p>
        <p>${orderedDriverDetails('手机屏幕亮起，又很快暗下去。', '那瓶水一直握在手里，瓶盖始终没有拧开。')[1]}${sourcesAvailable ? `<mark>${sentence}</mark>` : sentence}</p>
      </article>
      ${sourcesAvailable && !state.nodeThreeEditorOpen && !state.nodeThreeSocialOpen ? '<button class="document-comment-pin" data-action="open-node3-source-popup" type="button">核对句子来源 ›</button>' : ''}
      ${renderNodeThreeSourcePopup()}
    </section>`;
  } else if (route === 'p2') {
    documentBody = `<section class="node-three-document route-p2" aria-label="正在寻找结尾落点的文稿">
      <header><strong>《连接的距离》</strong></header>
      <article>
        <p class="theme-line">城市的灯光把彼此遥远的人短暂地连接起来。</p>
        ${draftDecision('details') ? `<p class="scene-line">自动门合上后，他仍蹲在门口台阶上。${orderedDriverDetails('手机屏幕亮起，又很快暗下去。', '手里的水瓶没有打开。').join('')}</p>` : '<p class="scene-line">自动门合上后，他仍蹲在门口台阶上，手里的水瓶没有打开。</p>'}
      </article>
    </section>`;
  } else {
    documentBody = `<section class="node-three-document route-p3" aria-label="等待完成结尾的人工修订稿">
      <header><strong>《连接的距离》</strong></header>
      <article>
        <p>自动门开合时，他的手机屏幕<del>一直亮着</del><ins>亮了一下，又很快暗下去</ins>。</p>
        <p>水瓶一直握在手里，瓶盖没有打开。</p>
      </article>
    </section>`;
  }
  return `<div class="computer-screen-ui is-node-three-conflict route-${route}" data-computer-ui-state="node3-${route}">
    <div class="node-three-workspace">${documentBody}</div>
    ${renderNodeThreeTrendPanel(route)}${renderNodeThreeEditorWindow(route)}${renderNodeThreeSocialLayer()}
  </div>`;
}

function renderNodeTwoComputerScreenUi() {
  const fromOutline = state.currentEntry === 'NODE-2A';
  if (fromOutline) return `<div class="computer-screen-ui is-node-two-document is-from-outline ${state.nodeTwoDesktopApp === 'ai' ? 'has-ai-dialogue' : ''}" data-computer-ui-state="node2-outline">
    <section class="node-two-document" aria-label="结构完整但缺少现场依据的人物段落">
      <header><strong>《连接的距离》</strong></header>
      <article>
        <p>凌晨的便利店门口，代驾司机暂时停下，等待下一笔订单。</p>
        <p>自动门反复开合。他蹲在台阶上，手机屏幕亮起，又很快暗下去。</p>
        <p class="is-ai-flavored"><span class="text-highlight">在城市的夜间流动中，便利店成为一处短暂的停靠点。人与人在这里相遇，又各自离开。</span></p>
      </article>
    </section>
    <aside class="node-two-inline-reminder" aria-label="修改提示"><strong>修改提示</strong><p>用已经记录的动作补足人物，不添加未经采访确认的解释。</p></aside>
    ${renderNodeTwoDesktopDock()}${renderNodeTwoDesktopWindow()}
  </div>`;
  return `<div class="computer-screen-ui is-node-two-document is-from-notes" data-computer-ui-state="node2-notes">
    <section class="node-two-document" aria-label="由现场碎片开始形成但顺序未定的人物场景">
      <header><strong>《连接的距离》</strong></header>
      <article class="manual-draft-page">
        <p>自动门合上以后，代驾司机仍蹲在门口台阶上。水瓶一直握在手里，瓶盖没有打开。</p>
        <p>手机屏幕亮起，又很快暗下去。店员交班时压低声音，外卖员推门后先看了手机电量。</p>
        <p class="manual-incomplete-line">他还在等下一笔订单。自动门再次合上时<span class="text-caret" aria-hidden="true"></span></p>
      </article>
      <aside class="manual-margin-notes" aria-label="我的批注"><i>这里属于谁？</i><i>先写司机，再写店员？</i><i>核对停顿位置</i></aside>
    </section>
  </div>`;
}

function renderNodeTwoDesktopDock() {
  const icons = {
    document: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    editor: '<path d="M20 11a8 7 0 0 1-8 7H8l-5 3 1-6a7 7 0 0 1-1-4 8 7 0 0 1 17 0Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',
    revision: '<path d="M5 4h10v5M5 4v16h14v-8M10 14l1-4 7-7 3 3-7 7-4 1Z"/>',
    ai: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>'
  };
  return `<nav class="story-desktop-taskbar node-two-desktop-taskbar" aria-label="电脑应用">${[['document','文档'],['editor','编辑聊天'],['ai','AI对话记录']].map(([key,label]) => `<button class="desktop-app ${key === 'ai' ? 'assistant-history-trigger' : ''} ${state.nodeTwoDesktopApp === key ? 'is-active' : ''}" type="button" data-action="n2-desktop-${key}" aria-label="${label}" title="${label}" aria-pressed="${state.nodeTwoDesktopApp === key}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>${(key === 'editor' && !state.nodeTwoDesktopRead.editor)||(key === 'ai' && !state.nodeTwoDesktopRead.ai) ? '<i class="desktop-unread" aria-hidden="true"></i>' : ''}${key==='ai'&&!state.nodeTwoDesktopRead.ai?'<span class="desktop-app-label">AI对话记录</span>':''}</button>`).join('')}</nav>`;
}
function renderNodeTwoDesktopWindow() {
  if (state.nodeTwoDesktopApp === 'ai') return renderNodeTwoAiDialogue();
  if (state.nodeTwoDesktopApp === 'editor') return `<section class="editor-chat-window draggable-window editor-feedback-card" role="dialog" aria-label="与责任编辑的对话" aria-modal="false"><header class="window-drag-handle" data-drag-window="node-two-editor"><div><small>聊天</small><strong>责任编辑</strong></div><button type="button" data-action="n2-desktop-document" aria-label="关闭编辑聊天">×</button></header><div class="editor-chat-body"><div class="editor-chat-row is-self"><span class="editor-chat-avatar is-self" role="img" aria-label="我的头像"></span><div class="editor-chat-message is-self"><p>我按大纲写了一段人物描写，你帮我看看，哪些地方还需要补充？</p></div></div><div class="editor-chat-row"><span class="editor-chat-avatar" role="img" aria-label="责任编辑的头像"></span><div class="editor-chat-message"><p>人物的动作能否回到具体的录音或笔记？先把这些细节核对一下。</p></div></div></div></section>`;
  if (state.nodeTwoDesktopApp === 'revision') return `<section class="revision-task-window editor-chat-window" role="dialog" aria-label="修改提示" aria-modal="false"><header><div><small>写作备忘</small><strong>修改提示</strong></div><button type="button" data-action="n2-desktop-document" aria-label="关闭修改提示">×</button></header><div class="revision-task-card"><p>用已经记录的动作补足人物，不添加未经采访确认的解释。</p></div></section>`;
  return '';
}
function switchNodeTwoDesktop(app) {
  if (state.currentEntry !== 'NODE-2A' || state.storyStep !== 'explore' || state.activeObject !== 'computer' || !['document','editor','revision','ai'].includes(app)) return;
  state.nodeTwoDesktopApp = app;
  state.nodeTwoDesktopRead[app] = true;
  if (app === 'ai' && !state.nodeTwoAiStep) state.nodeTwoAiStep = 1;
  render();
  window.requestAnimationFrame(() => {
    if (app === 'ai') {
      const body = document.querySelector('.assistant-dialogue-body');
      if (body && state.nodeTwoAiStep > 1) body.scrollTop = body.scrollHeight;
    }
    document.querySelector(app === 'document' ? '[data-action="n2-desktop-document"]' : app === 'ai' ? '.assistant-dialogue button' : '.editor-chat-window header button')?.focus({preventScroll:true});
  });
}

function renderNodeTwoAiDialogue() {
  const step = state.nodeTwoAiStep;
  if (!step) return '';
  const openingExchange = `<div class="assistant-message is-user" role="group" aria-label="我的消息"><p>这篇稿子叫《连接的距离》，写的是深夜便利店里的几个人。我把录音转写和笔记发给你了。帮我试写一个开头。</p></div><div class="assistant-message" role="group" aria-label="AI 的回复"><p>便利店，是城市夜色中的一座微光岛屿——承接匆匆而来的脚步，也照见擦肩而过的距离。自动门的开合，如同夜晚绵延的呼吸——每一次相遇，都让流动的城市有了片刻停顿。</p><p>从灯光到人群，从相遇到离开，这里是夜行者的临时驿站。</p></div>`;
  const outlineExchange = step >= 2 ? `<div class="assistant-message is-user" role="group" aria-label="我的消息"><p>这个开头我不喜欢，和我的材料对不上。你先不要再继续生成了，帮我整理一下这些材料并给我列几个大纲方向，不要再生成试写的句子，也不要加上材料里没有的信息。</p></div><div class="assistant-message" role="group" aria-label="AI 的回复"><p>可以从三个方向组织：按人物展开，依次呈现夜班店员、代驾司机与外卖骑手；按空间展开，以便利店串联各次停留；或从便利店的夜间营业情况切入，再回到具体人物。</p><p>第三种方向可以兼顾背景与现场，让人物、空间与主题形成层层递进的关系。营业情况以走访记录为准，人物动作与原话分别核对笔记和录音。</p></div>` : '';
  const selectedOutlineExchange = step >= 3 ? `<div class="assistant-message is-user" role="group" aria-label="我的消息"><p>我选择从夜间营业切入的方向，帮我直接列一下章节顺序，人物部分我想先写代驾司机，具体段落我自己写。</p></div><div class="assistant-message" role="group" aria-label="AI 的回复"><p>一、深夜来客：从已记录的夜间营业情况切入。<br>二、便利店：交代夜间停靠的空间。<br>三、三类夜行者：代驾司机、夜班店员、外卖骑手。<br>四、连接与距离：回到一个有现场记录的具体画面。</p><p>人物章节可以对照“等待接单、临时休息、夜间工作”等线索整理材料，不补写未经采访确认的经历。</p></div>` : '';
  return `<section class="assistant-dialogue step-${step}" aria-label="AI写作助手">
    <header><span class="assistant-dot" aria-hidden="true"></span><strong>AI写作助手</strong></header>
    <div class="assistant-dialogue-body">
    ${openingExchange}${outlineExchange}${selectedOutlineExchange}
    </div>
    <button data-action="advance-ai-dialogue" type="button">${step < 3 ? '继续' : '收起记录'}</button>
  </section>`;
}

function renderSourceAnchor(index, text) {
  const active = state.activeSourceComment === index;
  return `<button class="source-anchor ${active ? 'is-active' : ''}" data-action="show-source-comment-${index}" type="button" aria-label="查看“${text}”的批注">${text}</button>`;
}

function renderDoorReconstruction() {
  return `<button class="source-comment" type="button" data-door-reconstruction aria-pressed="false"><b><span data-door-label>试听</span> · 声音重现</b><span>自动门开合与冰柜低鸣 · 约 12 秒</span></button>`;
}

function renderSourceCommentPanel(title, items) {
  return `<aside class="source-drawer is-document-comments" aria-label="${title}"><header>${title}</header>${items.map((item, index) => `<button class="source-comment ${state.activeSourceComment === index ? 'is-active' : ''}" data-action="show-source-comment-${index}" type="button"><b>${item.title}</b><span>${item.detail}</span></button>`).join('')}${items.some((item) => item.title === '录音 03 · 02:47') ? renderDoorReconstruction() : ''}</aside>`;
}

function renderNodeTwoResultComputerUi() {
  const page = Math.max(0, Math.min(state.resultPage, 3));
  const resultId = state.currentResult;
  const toolHeader = (title) => `<header class="node-two-result-header is-tool"><span>${title}</span></header>`;
  const documentHeader = () => `<header class="node-two-result-header is-document"><span>《连接的距离》</span></header>`;
  const source = (label) => `<small class="result-source">${label}</small>`;
  let body = '';

  if (resultId === 'R-1A2A') {
    if (page === 0) body = `${toolHeader('采访材料整理')}
      <div class="result-category-grid four"><section><b>等待接单</b><i>录音 03 · 02:47</i><i>笔记 p.4</i></section><section><b>临时休息</b><i>录音 03 · 05:12</i></section><section><b>与家人通话</b><i>录音 02 · 08:31</i></section><section><b>夜间饮食</b><i>笔记 p.6</i></section></div>`;
    else if (page === 1) body = `${toolHeader('来源核验')}
      <div class="result-evidence-list">${renderDetailEvidenceRows()}<p class="is-kept"><b>蹲在自动门旁等单</b>${source('现场笔记')}</p><p class="is-removed"><b>习惯在深夜喝咖啡</b>${source('人物来源无法确认')}</p></div>`;
    else if (page === 2) body = `${documentHeader()}
      <div class="document-source-workspace"><article class="result-article"><p>自动门合上以后，他仍蹲在门口台阶上。${renderSourceAnchor(0, '手机屏幕亮起，又很快暗下去。')}</p><p>${renderSourceAnchor(1, '那瓶水一直握在手里，瓶盖始终没有拧开。')}</p></article>${renderSourceCommentPanel('来源批注', [{ title: '现场笔记 · 手机观察', detail: '只支持“手机亮起又暗下”' }, { title: '笔记 p.4', detail: '对应“水瓶始终没有打开”' }])}</div>`;
    else body = `${documentHeader()}
      <div class="document-source-workspace is-complete"><article class="result-article"><p>自动门合上以后，他仍蹲在门口台阶上。${renderSourceAnchor(0, '手机屏幕亮起，又很快暗下去。')}</p><p>${renderSourceAnchor(1, '那瓶水一直握在手里，瓶盖始终没有拧开。')}</p></article>${renderSourceCommentPanel('来源批注', [{ title: '现场笔记', detail: '手机屏幕状态已核对' }, { title: '笔记 p.4', detail: '水瓶细节已核对' }])}</div>`;
  } else if (resultId === 'R-1B2A') {
    const useScene = usesDriverSceneContext();
    const highlight = useScene ? ' class="result-category-current"' : '';
    if (page === 0) body = `${toolHeader('现场笔记分类')}
      <div class="result-category-grid three"><section><b>人物</b><i${highlight}>代驾司机</i><i>夜班店员</i><i>外卖员</i></section><section><b>时间</b><i>凌晨一点</i><i${highlight}>凌晨三点</i><i>接近天亮</i></section><section><b>地点</b><i${highlight}>门口台阶</i><i>冰柜旁</i><i>收银台</i></section></div>`;
    else if (page === 1) body = `<section class="detail-order-simple">${toolHeader(useScene ? '司机的动作细节' : '确定描写顺序')}<div class="detail-order-intro">${useScene ? '' : '<small>代驾司机 · 凌晨三点 · 门口台阶</small>'}<p>这两个动作，先写哪一个？</p>${usesThreeScreenDetailOrder() ? '' : '<span>AI建议先写手机，再写水瓶。你也可以自己选。</span>'}</div><div class="result-evidence-list detail-lead-list">${renderDetailEvidenceRows()}</div></section>`;
    else if (page === 2) body = `${documentHeader()}
      <article class="result-article"><p>凌晨三点，自动门在他身后开合。他蹲在台阶上等单，水瓶一直握在手里。</p><p>说到等单时，他停了一下，低头看向刚刚暗下去的手机屏幕。</p></article>`;
    else body = `${documentHeader()}
      <div class="document-source-workspace is-complete"><article class="result-article"><p>${renderSourceAnchor(1, '凌晨三点，')}自动门在他身后开合。${renderSourceAnchor(0, '他蹲在台阶上等单，')}水瓶一直握在手里。</p><p>说到等单时，他停了一下，低头看向刚刚暗下去的手机屏幕。</p></article>${renderSourceCommentPanel('整理批注', [{ title: '人物', detail: '代驾司机' }, { title: '时间与地点', detail: '凌晨三点 · 门口台阶' }])}</div>`;
  } else if (resultId === 'R-1A2B') {
    if (page === 0) body = `${toolHeader('采访录音核对')}
      <div class="result-audio-review">${renderAudioWaveform()}<div class="audio-time-row"><span>02:47</span><span>03:18</span><span>06:21</span></div><p><mark>冰柜低鸣</mark><span>自动门开合</span><mark>短暂停顿</mark></p><small>“水还没开……等接到单再说。”</small></div>`;
    else if (page === 1) body = `<section class="evidence-console" aria-label="录音标记整理台"><header><span>录音与笔记</span><strong>已整理 3 项现场材料</strong><time>总时长 06:21</time></header><div class="evidence-timeline" aria-label="录音时间轴，总时长六分二十一秒"><i class="is-above" style="--at:43.8%"><span>02:47</span></i><i class="is-below" style="--at:52%"><span>03:18</span></i><i class="is-end" style="--at:100%"><span>06:21</span></i></div><div class="evidence-clips"><button type="button" data-door-reconstruction aria-pressed="false"><time>02:47</time><b>自动门与冰柜低鸣</b><small data-door-label data-play-label="播放模拟片段" data-stop-label="停止播放">播放模拟片段</small></button><section class="evidence-text-clip evidence-photo-clip"><header><time>现场笔记</time><b>手机与水瓶</b></header><img src="assets/images/notebook-photos/hand-water-bottle-night-v05.png" alt="司机蹲着，手靠近膝盖握着盖子未打开的水瓶"><p>手机屏幕亮起，又很快暗下去。<br>水瓶一直握在手里，瓶盖没有打开。</p></section><section class="evidence-text-clip evidence-pause-clip"><header><time>06:21</time><b>说话时的停顿</b></header><blockquote aria-label="原话：水还没开，短暂停顿，等接到单再说。"><span>“水还没开……</span><span>等接到单再说。”</span></blockquote><button type="button" data-driver-interview aria-pressed="false" data-play-label="试听采访片段" data-stop-label="停止试听">试听采访片段</button></section></div></section>`;
    else if (page === 2) body = `${documentHeader()}
      <div class="document-source-workspace"><article class="result-article"><p class="deleted-line">夜晚让城市中的每个人都显得格外孤独。</p><p>${renderSourceAnchor(0, '自动门开合的气声响起。')}${renderSourceAnchor(1, '他说话时停了一下。')}${renderSourceAnchor(2, '水瓶仍握在手里，瓶盖没有打开。')}</p></article>${renderSourceCommentPanel('调整批注', [{ title: '录音 03 · 02:47', detail: '对应自动门开合的环境声' }, { title: '录音 03 · 06:21', detail: '对应说话时的短暂停顿' }, { title: '笔记第 4 页', detail: '对应没有打开的水瓶' }])}</div>`;
    else body = `${documentHeader()}
      <div class="document-source-workspace is-complete"><article class="result-article"><p>${renderSourceAnchor(0, '自动门开合的气声响起。')}${renderSourceAnchor(1, '他说话时停了一下。')}${renderSourceAnchor(2, '水瓶仍握在手里，瓶盖没有打开。')}</p></article>${renderSourceCommentPanel('依据批注', [{ title: '录音 03 · 02:47', detail: '只对应自动门与冰柜的环境声' }, { title: '录音 03 · 06:21', detail: '只对应说话时的短暂停顿' }, { title: '笔记第 4 页', detail: '只对应水瓶始终没有打开' }])}</div>`;
  } else {
    const revisionNotes = usesRevisionNotes();
    const note = (index, text) => revisionNotes
      ? `<button type="button" class="revision-note-anchor" data-dc-action="revision-note" data-revision-note="${index}" aria-controls="revision-check-annotations">${text}</button>`
      : index === 2 ? text : `<mark class="review-target">${text}</mark>`;
    if (page === 0) body = `${documentHeader()}
      <article class="result-article manual-result-draft"><p>自动门的气声响起，他把手里的东西反复拿起又放下。关东煮的白汽散到门口，手机屏幕一直亮着。</p><p>店员交班时说了半句话，他没有听清<span class="text-caret" aria-hidden="true"></span></p></article>`;
    else if (page === 1) body = `${documentHeader()}
      <div class="manual-review-workspace"><article class="result-article"><p>自动门的气声响起，他把手里的东西反复拿起又放下。关东煮的白汽散到门口，${note(0, '手机屏幕一直亮着。')}</p><p>${note(1, '他反复拿起薄荷糖，')}${note(2, '店员交班时说了半句话。')}</p></article><aside class="review-comments" aria-label="文稿核对批注"${revisionNotes ? ' data-revision-notes' : ''}><header>核对批注</header><p><b>手机状态</b><span>笔记中写的是“亮了又暗”。</span></p><p><b>人物归属</b><span>薄荷糖属于另一位司机。</span></p><p class="is-missing"><b>内容遗漏</b><span>${revisionNotes ? '笔记里写到，店员交班时压低了声音。' : '补回笔记中记录的店员交班动作。'}</span></p></aside></div>`;
    else if (page === 2) body = `${documentHeader()}
      <article class="result-article tracked-manual-edit${revisionNotes ? ' revision-tracked-draft' : ''}"><p>自动门开合时，他的手机屏幕<del>一直亮着</del><ins>亮了一下，又很快暗下去</ins>。水瓶一直握在手里，瓶盖没有打开。</p><p><del>他反复拿起薄荷糖。</del>${revisionNotes ? '</p><p>' : ''}<ins>店员交班时压低了声音。</ins></p><aside class="review-comments" aria-label="本轮修改记录"><header>本轮修改记录</header><p>薄荷糖是另一位司机。</p><p>补回已记录的店员动作。</p></aside></article>`;
    else body = `${documentHeader()}
      <section class="verification-complete-view" aria-label="修改后的文稿"><article class="result-article manual-final-copy"><p>自动门开合时，他的手机屏幕亮了一下，又很快暗下去。水瓶一直握在手里，瓶盖没有打开。</p><p>店员交班时压低了声音。</p></article><section class="completed-edit-trail" aria-label="本轮修改记录"><article><b>01 修正手机状态</b><p><del>一直亮着</del><span aria-hidden="true"> → </span><ins>亮了一下，又很快暗下去</ins></p></article>${revisionNotes ? '<article><b>02 删去薄荷糖</b><p>薄荷糖是另一位司机的细节。</p></article>' : ''}<article><b>${revisionNotes ? '03' : '02'} 补回店员动作</b><p>店员交班时压低了声音。</p></article></section></section>`;
  }

  if (page >= 2 && resultDraftScope() === 'details') {
    const {phone, water} = DRAFT_DECISIONS.details.sentences;
    const opening = usesDriverSceneContext() ? '凌晨三点，自动门合上后，他仍蹲在便利店门口的台阶上等单。' : '自动门合上以后，他仍蹲在门口台阶上等单。';
    body = `${documentHeader()}<article class="result-article draft-driver-text" aria-label="司机段落"><p>${opening}</p><div class="detail-written-lines">${orderedDriverDetails(phone, water).map(sentence => `<p>${sentence}</p>`).join('')}</div></article>`;
  }
  return `<div class="computer-screen-ui is-node-two-result route-${resultId.toLowerCase()} stage-${page}" data-computer-ui-state="node2-result-${page}"><section class="node-two-result-document${isDetailLeadStage() ? ' is-detail-lead-stage' : ''}">${body}</section><div class="result-stage-dots" aria-hidden="true">${[0, 1, 2, 3].map((index) => `<i class="${index <= page ? 'is-active' : ''}"></i>`).join('')}</div></div>`;
}

function renderNotebookPaperUi() {
  if (getEntry()?.node === 2 && state.storyStep === 'result' && state.selections[2] === 'B') {
    if (state.notebookPage === 3) return renderPhotoNotebookUi();
    const content = state.selections[1] === 'A' ? renderNodeTwoOutlineNotebookContent() : renderBaseNotebookContent();
    return `<div class="notebook-paper-ui ${state.selections[1] === 'A' ? 'node-two-outline-notes' : 'is-settled'}">${content}${photoNotebookPagination()}</div>`;
  }
  if (getEntry()?.node === 4) return renderNodeFourNotebookUi();
  if (getResult()?.node === 3 && state.storyStep === 'result') return renderNodeThreeResultNotebookUi();
  if (getEntry()?.node === 3 && state.storyStep === 'explore') return renderNodeThreeNotebookUi();
  if (state.currentEntry === 'NODE-2A') return renderNodeTwoOutlineNotebookUi();
  const uiState = state.notebookUiState || 'seed';
  const interactive = state.storyStep === 'explore' && uiState === 'seed';
  return `<div class="notebook-paper-ui is-${uiState}" data-notebook-ui-state="${uiState}">${renderBaseNotebookContent()}
    ${interactive ? `<button class="notebook-paper-trigger" data-action="reveal-notebook" type="button" aria-label="点击纸页，让零散的现场记录浮现"></button>` : ''}
  </div>`;
}

function renderNodeThreeResultNotebookUi() {
  // 节点选择不会改写已经记录的纸页；结果阶段沿用同一组内容与翻页状态。
  return renderNodeThreeNotebookUi(true);
}

function renderBaseNotebookContent() {
  return `
    <span class="notebook-note note-place">便利店门口</span>
    <span class="notebook-note note-break">说话前停了一下……</span>
    <span class="notebook-note note-cap">瓶盖拧了又松</span>
    <span class="notebook-note note-core">凌晨三点</span>
    <span class="notebook-note note-steam">关东煮的热气</span>
    <span class="notebook-note note-water">后视镜上的水珠</span>
    <span class="notebook-note note-receipt">揉皱的小票</span>
    <span class="notebook-note note-door">自动门开合的气声</span>
    <span class="notebook-note note-question">先写谁？</span>
    <span class="notebook-note note-return">声音 / 动作？</span>
    <span class="notebook-note note-late note-driver"><b>代驾司机</b><small>门口台阶 · 一直等单</small></span>
    <span class="notebook-note note-late note-clerk"><b>夜班店员</b><small>交班时把声音压低</small></span>
    <span class="notebook-note note-late note-rider"><b>外卖员进门</b><small>先看手机电量</small></span>
    <span class="notebook-note note-late note-fridge">冰柜的低鸣一直没停</span>
    <span class="notebook-note note-late note-bag">塑料袋摩擦的声音</span>
    <span class="notebook-note note-late note-mint">薄荷糖被捏扁了</span>
    <span class="notebook-symbol symbol-question" aria-hidden="true">?</span>
    <span class="notebook-symbol symbol-star" aria-hidden="true">☆</span>
    <svg class="notebook-doodles" viewBox="0 0 1474 874" preserveAspectRatio="none" aria-hidden="true">
      <g class="doodle-group doodle-links">
        <path pathLength="1" d="M351 450 C391 459 459 457 520 447" />
        <path pathLength="1" d="M360 458 C405 466 468 464 514 455" />
        <path class="doodle-wave" pathLength="1" d="M139 358 C157 346 170 371 189 357 C207 344 222 368 242 354" />
        <path pathLength="1" d="M501 270 C526 252 601 251 637 268 C658 278 655 296 634 306 C596 323 522 315 500 293 C489 283 490 276 501 270" />
        <path pathLength="1" d="M857 342 C896 349 939 348 974 337" />
        <path class="doodle-broken" pathLength="1" d="M549 433 C610 414 668 409 716 424 C743 433 759 449 784 453" />
        <path class="doodle-wave" pathLength="1" d="M985 549 C1011 536 1033 561 1058 546 C1080 533 1103 554 1128 540" />
      </g>
      <g class="doodle-group doodle-review">
        <path pathLength="1" d="M807 622 C848 631 916 629 964 618" />
        <path pathLength="1" d="M816 632 C856 640 918 638 957 628" />
        <path pathLength="1" d="M195 279 C236 288 280 286 318 276" />
        <path pathLength="1" d="M1035 397 C1070 405 1113 402 1150 390" />
        <path class="doodle-wave" pathLength="1" d="M285 596 C301 584 314 607 330 594 C347 581 359 604 376 591" />
      </g>
    </svg>`;
}

function renderNodeThreeNotebookUi(isResult = false) {
  if (state.selections[2] === 'B' && state.notebookPage === 3) return renderPhotoNotebookUi();
  const route = nodeThreeRouteKey();
  const page = state.notebookPage === 0 ? 0 : 1;
  if (page === 0) return renderNodeThreePreviousNotebookUi(route);
  const notes = route === 'p1'
    ? [
        ['n3-a', '现场笔记 / 手机观察'], ['n3-b', '屏幕亮起又暗下'], ['n3-c', '笔记 p.4'],
        ['n3-d', '水瓶没有打开'], ['n3-e', '“城市的呼吸”'], ['n3-f', '概括的依据不足'],
        ['n3-g', '能确认的留下'], ['n3-h', '结尾回到水瓶？'],
        ['n3-i', '自动门 / 02:47'], ['n3-j', '低鸣声可以确认'],
        ['n3-k', '只写记录里有的'], ['n3-l', '画面先于判断']
      ]
    : route === 'p2'
      ? [
          ['n3-a', '最后要留下什么？'], ['n3-b', '城市 / 人'], ['n3-c', '自动门合上以后'],
          ['n3-d', '他还是没有起身'], ['n3-e', '水瓶一直没开'], ['n3-f', '不要先写结论'],
        ['n3-g', '从一个动作收住'], ['n3-h', '再核对一遍录音'],
        ['n3-i', '录音 03 / 02:47'], ['n3-j', '门口仍在等单'],
        ['n3-k', '屏幕亮起又暗下'], ['n3-l', '动作比概括具体']
        ]
      : [
          ['n3-a', '灯还亮着（结尾1）'], ['n3-b', '写得太满'], ['n3-c', '城市没有睡去（结尾2）'],
          ['n3-d', '还是太像结论'], ['n3-e', '删掉重来'], ['n3-f', '只留动作'],
          ['n3-g', '自动门合上以后'], ['n3-h', '冰柜低鸣还在'],
          ['n3-i', '人物先出现'], ['n3-j', '少写一句判断'],
          ['n3-k', '水瓶始终未开'], ['n3-l', '结尾停在现场']
        ];
  return `<div class="notebook-paper-ui node-three-notes ${isResult ? 'node-three-result-notes' : ''} route-${route} page-current ${state.notebookTurnDirection ? `turn-${state.notebookTurnDirection}` : ''}" data-notebook-ui-state="node3-${route}" data-notebook-page="1">
    ${notes.map(([className, text], index) => `<span class="notebook-note ${className} ${route === 'p3' && [0, 2].includes(index) ? 'is-crossed' : ''}">${text}</span>`).join('')}
    ${state.selections[2] === 'B' ? photoNotebookPagination() : '<nav class="notebook-pagination" aria-label="笔记本翻页"><button data-action="notebook-prev" type="button"><span aria-hidden="true">‹</span> 此前记录</button><span>2 / 2</span><button type="button" disabled>结尾记录 <span aria-hidden="true">›</span></button></nav>'}
  </div>`;
}

function renderNodeThreePreviousNotebookUi(route) {
  const cameFromOutlineRoute = state.selections[1] === 'A';
  const inheritedContent = cameFromOutlineRoute ? renderNodeTwoOutlineNotebookContent() : renderBaseNotebookContent();
  const inheritedStateClass = cameFromOutlineRoute ? 'node-two-outline-notes' : `is-${state.notebookUiState || 'fragments'}`;
  return `<div class="notebook-paper-ui node-three-notes inherited-notebook-page ${inheritedStateClass} route-${route} page-previous ${state.notebookTurnDirection ? `turn-${state.notebookTurnDirection}` : ''}" data-notebook-ui-state="node3-${route}-previous" data-notebook-page="0">
    ${inheritedContent}
    ${state.selections[2] === 'B' ? photoNotebookPagination() : '<nav class="notebook-pagination" aria-label="笔记本翻页"><button type="button" disabled><span aria-hidden="true">‹</span> 此前记录</button><span>1 / 2</span><button data-action="notebook-next" type="button">结尾记录 <span aria-hidden="true">›</span></button></nav>'}
  </div>`;
}

function renderNodeTwoOutlineNotebookUi() {
  return `<div class="notebook-paper-ui node-two-outline-notes" data-notebook-ui-state="node2-source-notes">${renderNodeTwoOutlineNotebookContent()}
  </div>`;
}

// 内部页号 3 是新增照片页，保留此前 0/1/2 页号及其记录含义。
function photoNotebookPageOrder() {
  return getEntry()?.node === 2 ? [0, 3] : getEntry()?.node === 3 ? [0, 3, 1] : [0, 3, 1, 2];
}
function photoNotebookPagination() {
  const order = photoNotebookPageOrder();
  const index = order.indexOf(state.notebookPage);
  const labels = {0: '采访记录', 3: '照片随笔', 1: '结尾记录', 2: '审校记录'};
  const button = (target, previous) => `<button type="button" ${target === undefined ? 'disabled' : `data-action="photo-notebook-${target}"`}>${previous ? '‹ ' : ''}${target === undefined ? (previous ? '采访记录' : labels[state.notebookPage]) : labels[target]}${previous ? '' : ' ›'}</button>`;
  return `<nav class="notebook-pagination" aria-label="笔记本翻页">${button(order[index - 1], true)}<span>${index + 1} / ${order.length}</span>${button(order[index + 1], false)}${getEntry()?.node === 4 && state.storyStep === 'result' ? '<button data-action="n4-object-computer" type="button">返回文稿</button>' : ''}</nav>`;
}
function renderPhotoNotebookUi() {
  const notes = [
    ['p01', '从门里写，还是门外？'], ['p02', '店里的人 / 门外的人'],
    ['p03', '照片看位置，<br>声音要回听。'], ['p04', '同一个地方，不同的停留。'],
    ['p05', '先写现场，再接人物。'], ['p06', '开头先放一放。'],
    ['p07', '这个细节放在哪里？'], ['p08', '动作写到哪一步，<br>就停在哪里。'],
    ['p09', '停顿前后，再听一次。'], ['p10', '这里接采访原话？'],
    ['p11', '不要每段都作解释。'], ['p12', '初稿顺序还可以换。']
  ];
  return `<div class="notebook-paper-ui photo-notebook-page" data-notebook-page="3" aria-label="照片与写作随笔">
    <figure class="notebook-photo photo-scene"><img src="assets/images/notebook-photos/convenience-store-night-v03.png" alt="便利店内向外看，即将合拢的自动门外，司机蹲在台阶上"></figure>
    <figure class="notebook-photo photo-bottle"><img src="assets/images/notebook-photos/hand-water-bottle-night-v05.png" alt="同一蹲姿的司机，手靠近膝盖握着未打开的水瓶，前方是夜间街道"></figure>
    ${notes.map(([cls, text]) => `<span class="photo-scribble ${cls}">${text}</span>`).join('')}
    <span class="photo-scribble discarded-phrase"><s>他很疲惫</s>　有依据吗？</span>
    ${photoNotebookPagination()}
  </div>`;
}
function turnPhotoNotebook(page) {
  if (state.activeObject !== 'notebook' || state.selections[2] !== 'B' || !['explore', 'result'].includes(state.storyStep) || !photoNotebookPageOrder().includes(page)) return;
  if (page === state.notebookPage) return;
  state.notebookPage = page;
  render();
  window.MessageSound?.playNotebookPageTurn();
}

function renderNodeTwoOutlineNotebookContent() {
  return `
    <span class="notebook-note source-note source-time">凌晨两点四十七分</span>
    <span class="notebook-note source-note source-bottle"><b>水瓶一直握在手里</b><small>瓶盖没有拧开</small></span>
    <span class="notebook-note source-note source-phone">手机屏幕亮了又暗</span>
    <span class="notebook-note source-note source-door">自动门开合的气声</span>
    <span class="notebook-note source-note source-fridge">冰柜低鸣</span>
    <span class="notebook-note source-note source-pause">说到等单时停了一下</span>
    <span class="notebook-note source-note source-wind">门口风很大，背心一直鼓起来</span>
    <span class="notebook-note source-note source-counter">店员交班时把声音压低</span>
    <span class="notebook-note source-note source-bag">塑料袋摩擦声盖过了半句话</span>
    <span class="notebook-note source-note source-page">录音第三段，回去再听</span>
    <svg class="notebook-doodles source-note-doodles" viewBox="0 0 1474 874" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M251 292 C301 301 361 299 414 287" />
      <path pathLength="1" d="M829 397 C866 379 946 381 984 403 C1002 414 995 432 976 442 C935 462 854 452 824 429 C810 418 813 405 829 397" />
      <path class="doodle-wave" pathLength="1" d="M973 562 C994 548 1011 574 1032 559 C1053 544 1071 571 1094 555" />
    </svg>`;
}

function selectedTraceItems() {
  const items = [1, 2, 3, 4].map((number) => ({ ...STORY_CONTENT.finalAnalysis.trace[`${number}${state.selections[number]}`] }));
  if (state.selections[1] === 'B') items[0].text = '面对尚未成形的文章，你重新翻看已经带回书房的走访记录，从时间、动作和声音的碎片中寻找结构。';
  const mixed = state.selections[1] !== state.selections[2];
  if (state.selections[3] === 'B' && mixed) items[2].text = `在外界热议与催稿压力下，你先从现场材料中确定“${storyEnding().theme}”这一结尾画面，再让AI检查前后段落是否连贯。结尾内容由你决定，工具只参与局部衔接。`;
  else if (state.selections[3] === 'B') items[2].text = `在外界热议与催稿压力下，你从现场材料中确定“${storyEnding().theme}”这一落点，并独立完成结尾，没有新增工具生成的文字。`;
  items[3].text = nodeFourIsAi()
    ? `最后检查阶段，AI提出改写建议，由你决定采用还是保留原句。${nodeFourChangeSummary()}`
    : `最后检查阶段，你在电脑文档中通读和修改，并听取朋友的阅读感受。${nodeFourChangeSummary()}`;
  return items;
}
function selectedToolRoles() {
  const roles = [];
  if (state.selections[1] === 'A') roles.push('节点一：AI提供结构方向，你筛选并重排大纲');
  else roles.push('节点一：由你从既有走访记录中搭建结构');
  if (state.selections[2] === 'A') roles.push('节点二：AI只分类材料，你核对来源并写成人物段落');
  else roles.push('节点二：由你组织细节，再回到录音与笔记校正');
  if (state.selections[3] === 'A') roles.push('节点三：AI提供主题或收尾方向，你选择现场画面并完成文字');
  else if (state.selections[1] !== state.selections[2]) roles.push('节点三：你先写定结尾，AI只检查局部衔接');
  else roles.push('节点三：由你从现场材料中确定并写成结尾');
  roles.push(state.selections[4] === 'A' ? '节点四：AI标记审校问题，是否修改由你决定' : '节点四：纸面通读、材料核对与朋友阅读反馈');
  return roles;
}
function selectedTips() {
  return TextEndingAdvice.resolve(state).messages;
}
function renderFinalReadingDetails() {
  const analysis = STORY_CONTENT.finalAnalysis;
  const coreKey = analysis.coreRoute[pathThrough(3)];
  const tips = selectedTips();
  const roles = selectedToolRoles();
  if (state.finalTab === 'trace') {
    const item = selectedTraceItems()[state.finalNode];
    return `<article class="final-reading-copy final-trace-copy"><header class="final-trace-heading"><span class="final-page-number" aria-hidden="true">0${state.finalNode + 1}</span><div><p class="final-reading-kicker">${['第一天', '第二天', '第四天', '第五天'][state.finalNode]} · 选择回看</p><h2>${['文章结构', '人物细节', '结尾选择', '最后检查'][state.finalNode]}</h2></div></header><div class="final-annotation-layout"><section class="final-main-paragraph"><h3>当时的选择</h3><p>${item.text}</p></section><section class="final-margin-note"><h3>工具与个人判断</h3><p>${roles[state.finalNode].replace(/^节点[一二三四]：/, '')}</p></section></div>${state.finalNode === 3 ? `<section class="final-trace-closing"><h3>最后的取舍</h3><p>${analysis.review[state.selections[4]]}</p></section>` : `<section class="final-trace-closing"><h3>从这一刻，到最后留下的画面</h3><blockquote>${nodeFourEnding().text}</blockquote></section>`}</article>`;
  }
  if (state.finalTab === 'tips' && tips.length) {
    return `<article class="final-reading-copy final-tips-copy"><p class="final-reading-kicker">留给下一次写作</p><h2>下一次，<br>也可以这样尝试。</h2>${tips.map((tip, i) => `<section class="final-suggestion"><span class="final-suggestion-number" aria-hidden="true">0${i + 1}</span><div><h3>${i === 0 ? '寻找另一种处理方式' : '把注意力留给现场'}</h3><p>${tip}</p></div></section>`).join('')}</article>`;
  }
  const focus = analysis.layoutFocus[coreKey];
  const core = analysis.core[coreKey];
  const sentenceEnd = core.indexOf('。') + 1;
  const marks = [state.selections[1] === 'A' ? '比较结构' : '翻看记录', state.selections[2] === 'A' ? '分类材料' : '组织细节', state.selections[3] === 'A' ? '参考方向' : '选定画面'];
  return `<article class="final-reading-copy final-overview-copy"><header class="final-editorial-heading"><div><p class="final-reading-kicker">这一次，你怎样完成了写作？</p><h2>${focus[0]}<br><em>${focus[1]}</em></h2></div><ol class="final-writing-thread" aria-label="前三个阶段的写作线索">${marks.map((mark, i) => `<li><small>${['起笔', '展开', '收尾'][i]}</small><span>${mark}</span></li>`).join('')}</ol></header><div class="final-annotation-layout"><section class="final-main-paragraph"><h3>从最初的构想到结尾</h3><p class="final-core-lead">${core.slice(0, sentenceEnd)}</p><p>${core.slice(sentenceEnd)}</p></section><section class="final-margin-note"><span class="final-note-label">交稿之前</span><h3>最后一遍，<br>你如何取舍？</h3><p>${analysis.review[state.selections[4]]}</p></section></div><section class="final-ending" aria-label="最后留下的文字"><div class="final-ending-label"><h3>留在稿子里的画面</h3><span aria-hidden="true">↙</span></div><blockquote>${nodeFourEnding().text}</blockquote><p class="final-ending-theme">${nodeFourEnding().theme}</p></section><details class="final-analysis-note"><summary>关于这份回望</summary><p>${analysis.notice}</p></details></article>`;
}
// 旧预览仍可独立打开；正式页由 final-dialogue.js 接入逐条回望。
function renderFinalReading() { return renderFinalReadingDetails(); }
function renderTextJudgmentHistory() {
  const actions = [];
  for (const event of state.textJudgments || []) {
    if (event.source === 'draft-order') {
      const step = event.scope === 'structure' ? '第一天' : '第二天';
      const outcome = DRAFT_DECISIONS[event.scope]?.options[event.action];
      if (outcome) actions.push(`${step}，${event.method === 'delegated' ? '你直接采用 AI 建议' : '你查阅采访记录后决定'}，${outcome}。`);
    }
    if (event.source === 'result-confirmation') {
      const subject = event.scope === 'structure' ? '第一天的大纲' : '第二天的人物细节';
      actions.push(event.method === 'delegated' ? `你将${subject}交给 AI 确认。` : `你改为亲自确认${subject}。`);
    }
    if (event.source === 'node-three-source-check') actions.push('第四天，你逐项核对了人物段落的来源。');
    if (event.source === 'node-four-order') actions.push('第五天，你亲自确认了文章中的人物顺序。');
  }
  return actions.length ? `<p>${actions.join('')}</p>` : '';
}

function renderFinalAnalysis() {
  const labels = ['文章结构', '人物细节', '结尾选择', '最后检查'];
  const tracing = state.finalTab === 'trace';
  return `<section class="final-view final-review">
    <div class="final-space-floor" aria-hidden="true"></div>
    <div class="final-review-stage">
      <aside class="final-left-column">
        <section class="final-bookmark" aria-label="创作回望"><span class="bookmark-clip" aria-hidden="true"></span><h2>创作回望</h2><p>回到落笔的那一刻</p>
          <nav class="final-node-path" aria-label="回看四个写作节点">${labels.map((label, index) => `<button type="button" data-action="final-node-${index}" aria-pressed="false"><span>0${index + 1}</span><strong>${label}</strong><small>${['第一天', '第二天', '第四天', '第五天'][index]}</small></button>`).join('')}</nav>
        </section>
        <div class="final-presence" aria-label="五天后的感知化身">${MASCOT_SYSTEM.render(getMascotContext())}<span class="final-character-shadow" aria-hidden="true"></span></div>
      </aside>
      <section class="final-reading-window" aria-label="写作回望">
        <div class="final-window-bar"><span>《连接的距离》</span></div>
        <nav class="final-reading-tabs" aria-label="回望内容">
          ${[['trace', '选择轨迹'], ['overview', '创作回望']].map(([id, label]) => `<button type="button" data-action="final-tab-${id}" aria-pressed="${state.finalTab === id}">${label}</button>`).join('')}
        </nav>
        <aside class="final-review-notice" aria-labelledby="final-review-notice-title"><h2 id="final-review-notice-title">关于这份回望</h2><p>${STORY_CONTENT.finalAnalysis.notice.replace('它不代表对你的性格或AI依赖程度作出判断', '<strong>它不代表对你的性格或AI依赖程度作出判断</strong>')}</p></aside>
        <div class="final-reading-scroll" tabindex="0" role="region" aria-label="分析正文">${renderFinalReading()}</div>
        <div class="final-page-turn">
          <button class="final-turn-button" data-action="final-tab-overview-next" type="button" ${tracing ? '' : 'hidden'}><span>继续看创作回望</span><span class="turn-arrow" aria-hidden="true">↗</span></button>
          <button class="final-turn-button final-garden-entry" data-action="final-tab-tips" type="button" aria-label="翻到尾页，听吉祥物的建议" ${tracing ? 'hidden' : ''}><span>听它再说几句</span><span class="turn-arrow" aria-hidden="true">↗</span></button>
        </div>
      </section>
    </div>
    <footer class="final-review-footer"><p>选择的痕迹，留在文字之间。</p><div><button type="button" data-action="final-dialogue-open-records">查看完整修改记录 ↗</button><button data-action="reset" type="button">重新走过这五天 <span aria-hidden="true">↗</span></button><button data-action="home" type="button">返回入口</button></div></footer>
    <dialog class="final-material-dialog final-choice-record-dialog" aria-labelledby="final-choice-record-title"><header><h2 id="final-choice-record-title">本次实际修改记录</h2><button type="button" data-action="final-dialogue-close-records" aria-label="关闭修改记录">关闭 ×</button></header><p>${nodeFourChangeSummary()}</p>${renderTextJudgmentHistory()}</dialog>
  </section>`;
}
function switchFinalReading(action) {
  if (action === 'final-tab-tips' && window.TextGarden) { TextGarden.open(); return; }
  if (state.storyStep !== 'final') return;
  const forward = action === 'final-tab-overview-next';
  if (action.startsWith('final-node-')) {
    const node = Number(action.slice('final-node-'.length));
    if (!Number.isInteger(node) || node < 0 || node > 3) return;
    state.finalNode = node; state.finalTab = 'trace';
  } else {
    const tab = forward ? 'overview' : action.slice('final-tab-'.length);
    if (!['overview', 'trace', 'tips'].includes(tab) || (tab === 'tips' && !selectedTips().length)) return;
    state.finalTab = tab;
  }
  const reading = document.querySelector('.final-reading-scroll');
  if (!reading) { render(); return; }
  reading.innerHTML = renderFinalReading(action.startsWith('final-node-') ? state.finalNode : null); reading.scrollTop = 0;
  if(action.startsWith('final-node-')){const target=reading.querySelector(`#final-trace-${state.finalNode}`);if(target)reading.scrollTop=target.offsetTop-reading.querySelector('.final-reading-copy').offsetTop;}
  document.querySelectorAll('.final-reading-tabs button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.action === `final-tab-${state.finalTab}`)));
  document.querySelectorAll('.final-node-path button').forEach((button, index) => button.setAttribute('aria-pressed', String(action.startsWith('final-node-') && state.finalTab === 'trace' && state.finalNode === index)));
  document.querySelector('[data-action="final-tab-overview-next"]').hidden = state.finalTab !== 'trace';
  document.querySelector('.final-page-turn [data-action="final-tab-tips"]').hidden = state.finalTab === 'trace';
  if (forward) document.querySelector('.final-reading-tabs [data-action="final-tab-overview"]')?.focus({preventScroll:true});
  TextPerception.save();
}

function renderPlaceholder(view) {
  const module = homeModules[view];
  return `<section class="module-view placeholder-view"><header class="module-topbar"><button class="back-button" data-action="home" type="button">返回入口</button><span class="module-title">${module.kicker}</span></header>
    <div class="placeholder-panel"><p class="eyebrow">${module.kicker}</p><h2>${module.title}</h2><p>${module.desc}</p><div class="plan-grid">${module.plans.map((item) => `<div class="plan-item"><h3>${item.title}</h3><p>${item.desc}</p></div>`).join('')}</div></div>
  </section>`;
}
// 局部功能只更新屏幕内容，保留书房、电脑外壳和化身，不重播入场。
function refreshObjectContents() {
  if (state.view !== 'text' || state.storyStep === 'final' || !document.createElement) return false;
  const overlay = document.querySelector('.object-overlay');
  const existing = document.querySelector(state.activeObject === 'computer' ? '.computer-screen-ui' : '.notebook-paper-ui');
  if (!overlay || !existing || !['computer', 'notebook'].includes(state.activeObject)) return false;
  const scene = document.querySelector('.scene-window');
  if (scene?.dataset.sceneTime !== state.sceneTime) return false;
  const template = document.createElement('template');
  template.innerHTML = renderObjectPlane();
  const next = template.content.querySelector(state.activeObject === 'computer' ? '.computer-screen-ui' : '.notebook-paper-ui');
  if (!next) return false;
  const scrollablePanes = [
    '.computer-outline-document', '.desktop-draft-preview', '.node-two-document',
    '.node-three-document', '.node-two-result-document', '.node-three-result-document',
    '.source-drawer', '.dc-comment-body', '[data-comment-manuscript]', '.n4-manuscript', '.n4-issue-detail', '.n4-verification',
    '.n4-manual-entries', '.editor-chat-body', '.social-topic-window'
  ];
  const scrolls = [...existing.querySelectorAll(scrollablePanes.join(', '))].map(el => ({
    selector: el.hasAttribute('data-comment-manuscript') ? '[data-comment-manuscript]' : '.' + el.classList[0],
    top: el.scrollTop
  }));
  for (const el of existing.querySelectorAll('[data-desktop-app] .desktop-app-body')) scrolls.push({ selector: `[data-desktop-app="${el.closest('[data-desktop-app]').dataset.desktopApp}"] .desktop-app-body`, top: el.scrollTop });
  const positions = [...existing.querySelectorAll('.draggable-window')].map(el => ({
    selector: el.dataset.desktopApp ? `[data-desktop-app="${el.dataset.desktopApp}"]` : '.' + el.classList[0],
    left: el.style.left,
    top: el.style.top,
    bottom: el.style.bottom
  }));
  existing.replaceWith(next);
  for (const pos of scrolls) { const el = next.querySelector(pos.selector); if (el) el.scrollTop = pos.top; }
  for (const pos of positions) {
    const el = next.querySelector(pos.selector);
    if (el && pos.left) {
      Object.assign(el.style, { left: pos.left, top: pos.top, right: 'auto', bottom: pos.bottom });
    }
  }
  overlay.classList.add('is-stable-refresh');
  const close = overlay.querySelector('.object-plane-close');
  const newClose = template.content.querySelector('.object-plane-close');
  if (close && !newClose) close.remove();
  else if (!close && newClose) overlay.querySelector('.object-plane')?.prepend(newClose);
  const panel = document.querySelector('.interaction-panel');
  if (panel) panel.outerHTML = renderInteractionPanel();
  window.requestAnimationFrame(syncSourceConnector);
  return true;
}

let lastReadingViewportKey = '';
function render() {
  if (state.view !== 'text' || state.storyStep !== 'choice' || getEntry()?.node !== 3 || state.paused || state.blindTransitioning) {
    window.MessageSound?.stopDeadlineCall();
  }
  if (state.paused) document.querySelectorAll('.editor-reminder-voice').forEach(player => player.pause());
  const musicStage = state.view === 'text'
    ? [4, 3, 2, 1].find(node => ['A', 'B'].includes(state.selections[node])) || 0
    : 0;
  window.MessageSound?.setMusicStage?.(musicStage);
  if(state.view==='text'&&state.openingComplete&&getEntry()?.node>=2)window.MessageSound?.warmChat();
  window.MessageSound?.setActive(state.view === 'home' || state.view === 'text');
  TextPerception.save();
  ensurePressureTimer();
  const app = document.getElementById('app');
  const objectSurfaceKey = state.activeObject ? [state.view, state.currentEntry, state.activeObject].join('|') : '';
  stableObjectRefresh = Boolean(objectSurfaceKey && objectSurfaceKey === lastObjectSurfaceKey);
  if (stableObjectRefresh && refreshObjectContents()) { lastObjectSurfaceKey = objectSurfaceKey; TextPerception.sync(); window.MessageSound?.syncFieldClips(); return; }
  MASCOT_SYSTEM.unmount();
  if (state.view === 'home') app.innerHTML = renderHome();
  else if (state.view === 'text') app.innerHTML = renderText();
  else app.innerHTML = renderPlaceholder(state.view);
  if (state.view === 'text') {
    MASCOT_SYSTEM.mount(getMascotContext());
    TextPerception.sync();
    updateBackgroundOpacity();
    for (const background of app.querySelectorAll('.scene-background')) {
      Promise.allSettled([...background.querySelectorAll('img')].map(image => image.decode())).then(() => {
        if (background.isConnected) updateBackgroundOpacity();
      });
    }
    window.requestAnimationFrame(syncSourceConnector);
  }
  lastObjectSurfaceKey = objectSurfaceKey;
  window.MessageSound?.syncFieldClips();
  window.requestAnimationFrame(fitNodeThreeChoicePanel);
  window.TextGarden?.sync();
  const readingViewportKey = [state.view,state.currentEntry,state.storyStep,state.briefingDismissed,state.openingComplete,state.resultPage,state.introPage].join('|');
  if (readingViewportKey !== lastReadingViewportKey) {
    lastReadingViewportKey = readingViewportKey;
    window.GameplayViewport?.align();
  }
}

function fitNodeThreeChoicePanel() {
  const page = document.querySelector('.experience-page.is-node-three-choice');
  if (!page) return;
  const shell = page.querySelector('.experience-shell');
  const panel = page.querySelector('.interaction-panel');
  const scene = page.querySelector('.scene-window');
  if (!shell || !panel || !scene) return;
  const shellRect = shell.getBoundingClientRect();
  page.style.setProperty('--choice-panel-left', `${shellRect.left}px`);
  page.style.setProperty('--choice-panel-width', `${shellRect.width}px`);
  // 始终保留场景自然尺寸，仅判断下方操作区是否需要浮在视口底部。
  const naturalBottom = scene.getBoundingClientRect().bottom + window.scrollY + 10 + panel.getBoundingClientRect().height;
  page.classList.toggle('is-choice-docked', naturalBottom > window.innerHeight - 10);
}

function syncSourceConnector() {
  document.querySelectorAll('.source-connector-layer').forEach((layer) => layer.remove());
  if (state.activeSourceComment < 0) return;
  const selector = `[data-action="show-source-comment-${state.activeSourceComment}"]`;
  const anchor = document.querySelector(`.source-anchor${selector}`);
  const comment = document.querySelector(`.source-comment${selector}`);
  if (!anchor || !comment) return;
  const workspace = anchor.closest('.dc-rail-host') || anchor.closest('.document-source-workspace, .node-three-result-workspace');
  if (!workspace || !workspace.contains(comment)) return;
  const workspaceRect = workspace.getBoundingClientRect();
  const anchorRects = Array.from(anchor.getClientRects());
  const anchorRect = anchorRects.at(-1) || anchor.getBoundingClientRect();
  const commentRect = comment.getBoundingClientRect();
  const articleRect = anchor.closest('article')?.getBoundingClientRect();
  const startX = anchorRect.right - workspaceRect.left;
  // 从文字下缘进入段间空白，再沿正文与批注之间的沟槽转向，避免横穿字形。
  const startY = anchorRect.bottom - workspaceRect.top + 2;
  const endX = commentRect.left - workspaceRect.left;
  const endY = commentRect.top + commentRect.height / 2 - workspaceRect.top;
  const articleEdge = articleRect ? articleRect.right - workspaceRect.left + 8 : endX - 18;
  const elbowX = Math.max(startX + 8, Math.min(endX - 12, articleEdge));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'source-connector-layer');
  svg.setAttribute('viewBox', `0 0 ${workspaceRect.width} ${workspaceRect.height}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  line.setAttribute('points', `${startX},${startY} ${elbowX},${startY} ${elbowX},${endY} ${endX},${endY}`);
  svg.appendChild(line);
  workspace.appendChild(svg);
}

function choose(option) {
  if (state.storyStep !== 'choice' || state.paused || state.backgroundTransitioning) return;
  const entry = getEntry();
  const resultId = entry.results[option];
  if (!resultId || !STORY_CONTENT.resultStates[resultId]) return;
  if (entry.node === 3) {
    window.MessageSound?.stopDeadlineCall();
    state.nodeThreeChoiceTiming = {elapsedMs: state.nodeThreeChoiceElapsed, timedOut: state.nodeThreeChoiceRemaining <= 0, choice: option};
  }
  state.selections[entry.node] = option;
  state.currentResult = resultId;
  state.resultPage = 0;
  state.activeSourceComment = -1;
  state.revisionLogOpen = false;
  state.nodeThreeSocialOpen = false;
  state.storyStep = 'result';
  state.timeIntroVisible = false;
  state.hotspotHintVisible = false;
  window.clearTimeout(hotspotHintTimer);
  lastAdvanceAt = performance.now();
  state.pendingResultExit = false;
  state.nightHolding = false;
  state.crossDayTransition = null;
  const showNodeOneComputerResult = entry.node === 1 && option === 'A';
  const showNodeOneNotebookResult = entry.node === 1 && option === 'B';
  const showNodeTwoComputerResult = entry.node === 2;
  const showNodeThreeResult = entry.node === 3;
  if (entry.node === 4) {
    state.reviewWorkspace = null;
    state.nodeFourDecisions = {}; state.nodeFourSourceChecks = []; state.nodeFourFeedback = {};
    state.nodeFourReadConfirmed = false; state.nodeFourSent = false; state.nodeFourActiveIssue = 0;
    state.nodeFourSourceViewed = []; state.nodeFourActiveSource = -1; state.nodeFourReviewSourceViewed = false;
  }
  if (showNodeOneComputerResult || showNodeTwoComputerResult || entry.node === 4 || (showNodeThreeResult && option === 'A')) {
    state.activeObject = 'computer';
    state.lastObject = 'computer';
    state.computerUiState = showNodeTwoComputerResult ? 'node2-result-0' : showNodeThreeResult ? 'node3-result-0' : 'drafts';
  } else if (showNodeOneNotebookResult || showNodeThreeResult) {
    state.activeObject = 'notebook';
    state.lastObject = 'notebook';
    state.notebookUiState = showNodeThreeResult ? 'node3-result-0' : 'fragments';
  }
  if (entry.node === 2 && option === 'B') {
    state.activeObject = 'notebook'; state.lastObject = 'notebook'; state.notebookPage = 3;
  }
  changeSceneTime(resultScene(resultId), '', false, 'result');
  window.MascotInteraction?.confirm(entry.node % 2 === 1 ? 'smile' : 'wink');
  if (showNodeOneComputerResult) clearComputerUiTimers();
  focusReading();
}

function clearComputerUiTimers() {
  computerUiTimers.forEach((timer) => window.clearTimeout(timer));
  computerUiTimers = [];
}

function updateComputerScreenUi(nextState) {
  state.computerUiState = nextState;
  if (nextState === 'selected') state.computerSelectionStartedAt = performance.now();
  const screen = document.querySelector('.computer-screen-ui');
  if (!screen) return;
  if (nextState === 'selected') {
    screen.dataset.computerUiState = nextState;
    screen.classList.remove('is-drafts');
    screen.classList.add('is-selected');
    const aiWindow = screen.querySelector('.computer-ai-window');
    aiWindow?.classList.remove('is-drafts');
    aiWindow?.classList.remove('is-selection-settled');
    aiWindow?.classList.add('is-selected');
    aiWindow?.style.setProperty('--proposal-dismiss-delay', '350ms');
    const retainedLabel = aiWindow?.querySelector('.proposal-data i');
    if (retainedLabel) retainedLabel.hidden = false;
    computerUiTimers.push(window.setTimeout(() => {
      if (state.computerUiState === 'selected') document.querySelector('.computer-ai-window.is-selected')?.classList.add('is-selection-settled');
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1850));
    return;
  }
  screen.outerHTML = renderComputerScreenUi();
  window.MessageSound?.syncFieldClips();
}
function advanceNodeTwoAiDialogue() {
  if (state.currentEntry !== 'NODE-2A' || state.storyStep !== 'explore' || state.activeObject !== 'computer') return;
  state.nodeTwoAiStep = state.nodeTwoAiStep >= 3 ? 0 : state.nodeTwoAiStep + 1;
  state.nodeTwoDesktopApp = state.nodeTwoAiStep ? 'ai' : 'document';
  const screen = document.querySelector('.computer-screen-ui');
  const dialogue = screen?.querySelector('.assistant-dialogue');
  if (!screen) return;
  if (!state.nodeTwoAiStep) {
    dialogue?.remove();
    screen.classList.remove('has-ai-dialogue');
  } else if (!dialogue) {
    screen.classList.add('has-ai-dialogue');
    screen.insertAdjacentHTML('beforeend', renderNodeTwoAiDialogue());
  } else {
    const template = document.createElement('template');
    template.innerHTML = renderNodeTwoAiDialogue();
    const body = dialogue.querySelector('.assistant-dialogue-body');
    const oldCount = body.children.length;
    const additions = [...template.content.querySelector('.assistant-dialogue-body').children].slice(oldCount);
    body.append(...additions);
    dialogue.className = `assistant-dialogue step-${state.nodeTwoAiStep}`;
    dialogue.querySelector('button').textContent = state.nodeTwoAiStep < 3 ? '继续' : '收起记录';
    if (additions[0]) body.scrollTop += additions[0].getBoundingClientRect().top - body.getBoundingClientRect().top;
  }
  const dock = screen.querySelector('.node-two-desktop-taskbar');
  if (dock) dock.outerHTML = renderNodeTwoDesktopDock();
  updateInteractionPanelUi();
  window.requestAnimationFrame(() => {
    const selector = state.nodeTwoAiStep
      ? '.assistant-dialogue [data-action="advance-ai-dialogue"]'
      : '.assistant-history-trigger';
    document.querySelector(selector)?.focus({ preventScroll: true });
  });
}
function updateInteractionPanelUi() {
  const panel = document.querySelector('.interaction-panel');
  if (panel) panel.outerHTML = renderInteractionPanel();
}
function advanceComputerResult() {
  if (getResult()?.node === 4) { advanceNodeFourResult(); return; }
  if (getResult()?.node === 3) { advanceNodeThreeResult(); return; }
  const lastPage = usesThreeScreenDetailOrder() || usesThreeScreenListening() ? 2 : STORY_CONTENT.resultStages.length - 1;
  // 人物顺序确认后的大纲就是本轮结果，不再重复呈现同一张大纲。
  if (getResult()?.node === 1 && state.resultPage === 2 && draftDecision('structure') && !state.outlineOrderOpen) state.resultPage = lastPage;
  if (state.resultPage >= lastPage) {
    clearComputerUiTimers();
    state.computerUiState = isNodeTwoComputerResultOpen() ? 'node2-complete' : 'outline';
    state.activeObject = '';
    state.pendingResultExit = true;
    render();
    if (!state.backgroundTransitioning) completeResult();
    return;
  }

  if (isDetailLeadStage()) {
    if (draftAdvanceBlocked()) return;
    commitDetailLead(state.detailLeadPick);
    return;
  }
  state.resultPage += 1;
  if (getResult()?.node === 2) {
    state.computerUiState = `node2-result-${state.resultPage}`;
    updateComputerScreenUi(state.computerUiState);
    updateInteractionPanelUi();
    focusReading();
    return;
  }
  if (state.resultPage === 1) {
    updateComputerScreenUi('selected');
  } else if (state.resultPage === 2) {
    clearComputerUiTimers();
    const aiWindow = document.querySelector('.computer-ai-window');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (aiWindow && !reducedMotion) {
      aiWindow.classList.add('is-folding');
      computerUiTimers.push(window.setTimeout(() => {
        if (!isComputerResultOpen()) return;
        updateComputerScreenUi('outline');
      }, 760));
    } else updateComputerScreenUi('outline');
  }
  updateInteractionPanelUi();
  focusReading();
}
function updateNotebookPaperUi(nextState) {
  const previousState = state.notebookUiState;
  state.notebookUiState = nextState;
  const paper = document.querySelector('.notebook-paper-ui');
  if (paper) paper.outerHTML = renderNotebookPaperUi();
  if (paper && previousState !== nextState && state.currentResult === 'R-N1B' && ['links', 'review'].includes(nextState) && !state.paused) window.MessageSound?.playNotebookWriting();
}
function advanceNotebookResult() {
  if (getResult()?.node === 2) {
    state.resultPage += 1; state.activeObject = 'computer'; state.lastObject = 'computer';
    state.computerUiState = `node2-result-${state.resultPage}`;
    render(); focusReading(); return;
  }
  if (getResult()?.node === 4) { advanceNodeFourResult(); return; }
  if (getResult()?.node === 3) { advanceNodeThreeResult(); return; }
  const lastPage = STORY_CONTENT.resultStages.length - 1;
  if (state.resultPage >= lastPage) {
    state.notebookUiState = 'settled';
    state.activeObject = '';
    state.pendingResultExit = true;
    render();
    if (!state.backgroundTransitioning) completeResult();
    return;
  }
  state.resultPage += 1;
  updateNotebookPaperUi(['fragments', 'links', 'review', 'settled'][state.resultPage]);
  updateInteractionPanelUi();
  focusReading();
}

function nodeThreeResultObject(page) {
  if (getResult()?.choice === 'A') return 'computer';
  if (state.currentResult === 'R-N3P3B' && page <= 1) return 'notebook';
  return page === 0 ? 'notebook' : 'computer';
}

function advanceNodeThreeResult() {
  const lastPage = STORY_CONTENT.resultStages.length - 1;
  if (state.resultPage >= lastPage) {
    state.activeObject = '';
    state.pendingResultExit = true;
    render();
    if (!state.backgroundTransitioning) completeResult();
    return;
  }
  state.resultPage += 1;
  state.activeSourceComment = -1;
  state.revisionLogOpen = false;
  state.activeObject = nodeThreeResultObject(state.resultPage);
  state.lastObject = state.activeObject;
  state.computerUiState = `node3-result-${state.resultPage}`;
  state.notebookUiState = `node3-result-${state.resultPage}`;
  render();
  focusReading();
}
function focusReading() {
  window.requestAnimationFrame(() => {
    const target = document.querySelector('.subtitle-advance-zone:not(:disabled)') || document.querySelector('.rw-review-panel h3');
    target?.focus({ preventScroll: true });
  });
}

function rewindResult(page) {
  if (!canRewindResult() || page >= state.resultPage || !resultReadingPages().includes(page)) return;
  const {node, choice} = getResult();
  const draftScope = resultDraftScope();
  if (draftScope && page < 2) clearDraftOrder(draftScope);
  state.detailLeadPick = null;
  state.outlineOrderOpen = false;
  state.outlineOrderNotesOpen = false;
  state.activeSourceComment = -1;
  state.revisionLogOpen = false;
  state.resultPage = page;
  clearComputerUiTimers();
  window.MessageSound?.stopFieldClips();

  switch (node) {
    case 1:
      state.activeObject = choice === 'A' ? 'computer' : 'notebook';
      if (choice === 'A') {
        state.computerUiState = ['drafts', 'selected', 'outline'][Math.min(page, 2)];
        state.computerSelectionStartedAt = null;
      } else state.notebookUiState = ['fragments', 'links', 'review', 'settled'][page];
      break;
    case 2:
      state.activeObject = choice === 'B' && page === 0 ? 'notebook' : 'computer';
      state.computerUiState = `node2-result-${page}`;
      if (state.activeObject === 'notebook') state.notebookPage = 3;
      break;
    case 3:
      state.activeObject = nodeThreeResultObject(page);
      state.computerUiState = state.notebookUiState = `node3-result-${page}`;
      break;
    case 4:
      state.activeObject = 'computer';
      state.nodeFourReadConfirmed = false;
      if (page === 0) state.desktopViews[desktopViewKey()] = 'document';
      break;
  }
  state.lastObject = state.activeObject;
  render();

  const focus = isDetailLeadStage() ? '[data-action="detail-lead-phone"]' : '';
  if (focus) requestAnimationFrame(() => document.querySelector(focus)?.focus({preventScroll: true}));
  else focusReading();
}

function advanceReading() {
  if (readingBlocked() || draftAdvanceBlocked()) return;
  const now = performance.now();
  if (now - lastAdvanceAt < 240 && !(state.storyStep === 'result' && getResult()?.node === 4)) return;
  lastAdvanceAt = now;
  window.MessageSound?.stopFieldClips();
  if (state.storyStep === 'story') { continueToExplore(); return; }
  if (state.storyStep === 'result') {
    if (getResult()?.node === 4) { advanceNodeFourResult(); return; }
    if (isComputerResultOpen()) { advanceComputerResult(); return; }
    if (isNotebookResultOpen()) { advanceNotebookResult(); return; }
    if (state.resultPage < STORY_CONTENT.resultStages.length - 1) {
      state.resultPage += 1; render(); focusReading(); return;
    }
    state.pendingResultExit = true;
    if (state.backgroundTransitioning) { render(); return; }
    completeResult();
    return;
  }
  if (state.storyStep === 'node-intro') {
    const pages = entryIntroPages(getEntry());
    if (state.introPage < pages.length - 1) state.introPage += 1;
    else state.storyStep = [2, 3, 4].includes(getEntry().node) ? 'explore' : 'choice';
    render();
    if (state.storyStep === 'choice') document.querySelector('.choice-button')?.focus({ preventScroll: true });
    else focusReading();
    return;
  }
  if (state.storyStep === 'send') {
    state.storyStep = 'final'; state.finalTab = 'trace'; render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function resetText() {
  lastDecodedTextScene = 'morning';
  cancelPolaroidWipe();
  TextPerception.reset();
  stopPressureTimer();
  window.clearTimeout(briefingTransitionTimer); briefingTransitionTimer = null;
  window.clearTimeout(timeIntroTimer); window.clearTimeout(hotspotHintTimer);
  window.clearTimeout(blindTransitionTimer); clearComputerUiTimers(); cancelSceneTimeline();
  const view = state.view;
  Object.assign(state, createInitialState(), { view });
  timeIntroRemaining = 4800;
  state.timeLabel = nodeTimeLabel(STORY_CONTENT.entryStates['NODE-1']);
  lastAdvanceAt = 0;
  render();
}
function scheduleTimeIntro(duration = 4800) {
  window.clearTimeout(timeIntroTimer);
  timeIntroRemaining = duration;
  timeIntroDeadline = performance.now() + duration;
  timeIntroTimer = window.setTimeout(() => {
    timeIntroTimer = null;
    if (state.view !== 'text' || !state.timeIntroVisible) return;
    state.timeIntroVisible = false;
    document.querySelector('.node-time-card')?.remove();
  }, duration);
}
function openText() { state.view = 'text'; resetText(); }
function cancelSceneTimeline() {
  if (sceneAnimationFrame !== null) window.cancelAnimationFrame(sceneAnimationFrame);
  sceneAnimationFrame = null;
  sceneFrameAt = null;
}
function sceneVisuals() {
  const visuals = Object.fromEntries(sceneTimeOrder.map((key) => [key, { opacity: 0, zIndex: 0 }]));
  if (!state.backgroundTransitioning) {
    visuals[state.sceneTime] = { opacity: 1, zIndex: 1 };
    return visuals;
  }
  const smooth = (value) => value * value * (3 - 2 * value);
  const start = sceneTimeOrder.indexOf(state.previousSceneTime);
  const end = sceneTimeOrder.indexOf(state.sceneTime);
  if (state.fadeMode === 'result' && start >= 0 && end > start) {
    const segmentCount = end - start;
    const scaled = Math.min(state.fadeProgress * segmentCount, segmentCount - 1e-9);
    const segment = Math.floor(scaled);
    const local = smooth(scaled - segment);
    const from = sceneTimeOrder[start + segment];
    const to = sceneTimeOrder[start + segment + 1];
    visuals[from] = { opacity: 1, zIndex: 0 };
    visuals[to] = { opacity: local, zIndex: 1 };
    return visuals;
  }
  visuals[state.previousSceneTime] = { opacity: 1, zIndex: 0 };
  visuals[state.sceneTime] = { opacity: smooth(state.fadeProgress), zIndex: 1 };
  return visuals;
}
function sceneLayersForRender() {
  if (!state.backgroundTransitioning) return [...new Set([lastDecodedTextScene, state.sceneTime])];
  const start = sceneTimeOrder.indexOf(state.previousSceneTime);
  const end = sceneTimeOrder.indexOf(state.sceneTime);
  if (state.fadeMode === 'result' && start >= 0 && end > start) {
    return sceneTimeOrder.slice(start, end + 1);
  }
  return [...new Set([state.previousSceneTime, state.sceneTime])].filter(key => sceneBackgrounds[key]);
}
function updateBackgroundOpacity() {
  const visuals = sceneVisuals();
  const backgrounds = [...document.querySelectorAll('.scene-background[data-scene-time]')];
  const available = backgrounds.filter(background => [...background.querySelectorAll('img')].every(image => image.complete && image.naturalWidth > 0));
  const fallback = available.find(background => background.dataset.sceneTime === state.previousSceneTime) || available[0];
  const visible = available.some(background => visuals[background.dataset.sceneTime].opacity > 0);
  if (available.some(background => background.dataset.sceneTime === state.sceneTime)) lastDecodedTextScene = state.sceneTime;
  backgrounds.forEach((background) => {
    const visual = visuals[background.dataset.sceneTime];
    background.style.opacity = String(available.includes(background) ? (!visible && background === fallback ? 1 : visual.opacity) : 0);
    background.style.zIndex = String(visual.zIndex);
  });
}
function ensureSceneTimeline() {
  if (sceneAnimationFrame === null) {
    sceneFrameAt = null;
    sceneAnimationFrame = window.requestAnimationFrame(tickSceneTimeline);
  }
}
function tickSceneTimeline(now) {
  sceneAnimationFrame = null;
  // Limit the first frame after a hidden tab; never skip an entire transition.
  const elapsed = sceneFrameAt === null ? 0 : Math.max(0, Math.min(now - sceneFrameAt, 100));
  sceneFrameAt = now;
  if (state.view !== 'text') { sceneFrameAt = null; return; }
  if (!state.paused && !state.blindTransitioning) {
    if (state.backgroundTransitioning && sceneImagesReady(now)) {
      state.fadeProgress = Math.min(1, state.fadeProgress + elapsed / state.fadeDuration);
      updateBackgroundOpacity();
      if (state.fadeProgress === 1) {
        state.backgroundTransitioning = false;
        state.previousSceneTime = '';
        const finishedMode = state.fadeMode;
        state.fadeMode = '';
        if (state.activeObject) {
          const sceneWindow = document.querySelector('.scene-window');
          if (sceneWindow) {
            sceneWindow.dataset.transitionMode = '';
            sceneWindow.setAttribute('aria-label', `${sceneBackgrounds[state.sceneTime].label}的写作空间`);
          }
        } else {
          render();
          if (finishedMode === 'cross-day' && state.timeIntroVisible) scheduleTimeIntro();
          if (finishedMode === 'result' && state.pendingResultExit) completeResult();
          else focusReading();
        }
      }
    } else if (state.nightHolding) {
      state.nightHoldElapsed += elapsed;
      if (state.nightHoldElapsed >= STORY_CONTENT.sceneTiming.nightHoldMs) {
        state.nightHolding = false;
        leaveResult();
      }
    }
  }
  if (state.backgroundTransitioning || state.nightHolding) {
    // Do not reset the timestamp each frame; retain progress across render/pause.
    if (sceneAnimationFrame === null) sceneAnimationFrame = window.requestAnimationFrame(tickSceneTimeline);
  } else sceneFrameAt = null;
}
function sceneImagesReady(now) {
  sceneImagesWaitStarted ??= now;
  // A stalled decorative image must not block story progression.
  return now - sceneImagesWaitStarted >= 1150 ||
    [...document.querySelectorAll('.scene-background img')].every(image => image.complete && image.naturalWidth > 0);
}
function completeResult() {
  if (resultTiming(state.currentResult).holdNight) {
    state.nightHolding = true;
    state.nightHoldElapsed = 0;
    render();
    ensureSceneTimeline();
  } else leaveResult();
}
function leaveResult() {
  const result = getResult();
  state.pendingResultExit = false;
  state.nightHolding = false;
  if (result.nextEntry === 'SEND') {
    state.storyStep = 'send'; render(); focusReading(); return;
  }
  const from = { ...STORY_CONTENT.sceneTiming.entries[result.node], time: state.sceneTime };
  const next = STORY_CONTENT.entryStates[result.nextEntry];
  const to = { ...STORY_CONTENT.sceneTiming.entries[next.node] };
  // Interface only: no new time-card design. Existing node-start label is reused.
  state.crossDayTransition = { from, to, skippedDays: to.day - from.day, presentation: 'pending' };
  window.dispatchEvent(new CustomEvent('story:cross-day', { detail: state.crossDayTransition }));
  state.currentEntry = result.nextEntry;
  state.currentResult = '';
  state.resultPage = 0;
  state.introPage = 0;
  state.visitedObjects = [];
  state.nodeThreeSourcePopupOpen = false;
  state.nodeThreeSourceChecks = [];
  state.nodeThreeSourcesConfirmed = false;
  state.nodeThreeSocialOpen = false;
  state.activeSourceComment = -1;
  state.revisionLogOpen = false;
  if (next.node !== 4) state.notebookPage = 1;
  state.notebookTurnDirection = '';
  state.storyStep = 'node-intro';
  state.activeObject = '';
  state.planeClosing = false;
  changeSceneTime(entryScene(state.currentEntry), nodeTimeLabel(next), true, 'cross-day');
}
function changeSceneTime(nextTime, label = '', showTime = false, mode = 'cross-day') {
  if (!sceneBackgrounds[nextTime]) return;
  state.timeIntroVisible = Boolean(showTime && label);
  if (label) state.timeLabel = label;
  if (state.sceneTime === nextTime) {
    render(); if (state.timeIntroVisible) scheduleTimeIntro(); focusReading(); return;
  }
  state.previousSceneTime = state.sceneTime;
  state.sceneTime = nextTime;
  state.backgroundTransitioning = true;
  sceneImagesWaitStarted = null;
  state.fadeProgress = 0;
  state.fadeMode = mode;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) state.fadeDuration = 1;
  else if (mode === 'result') {
    const fromIndex = sceneTimeOrder.indexOf(state.previousSceneTime);
    const toIndex = sceneTimeOrder.indexOf(state.sceneTime);
    const segmentCount = Math.max(1, toIndex - fromIndex);
    state.fadeDuration = Math.min(1350, STORY_CONTENT.sceneTiming.segmentDurationMs * segmentCount);
  } else state.fadeDuration = STORY_CONTENT.sceneTiming.crossDayDurationMs;
  window.clearTimeout(timeIntroTimer);
  render();
  ensureSceneTimeline();
}
function scheduleHotspotHint() {
  window.clearTimeout(hotspotHintTimer);
  hotspotHintTimer = window.setTimeout(() => {
    if (state.view !== 'text' || state.storyStep !== 'explore' || state.activeObject || state.paused || !state.openingComplete) return;
    state.hotspotHintVisible = true; render();
  }, 5000);
}
function continueToExplore() { state.storyStep = 'explore'; state.hotspotHintVisible = false; render(); scheduleHotspotHint(); }
function openObject(objectKey) {
  if (state.storyStep !== 'explore' || !objectData[objectKey] || !availableObjectKeys().includes(objectKey)) return;
  window.clearTimeout(hotspotHintTimer);
  state.activeObject = objectKey; state.planeClosing = false; state.lastObject = objectKey;
  state.nodeThreeEditorOpen = false;
  state.nodeThreeSocialOpen = false;
  state.revisionLogOpen = false;
  if (!state.visitedObjects.includes(objectKey)) state.visitedObjects.push(objectKey);
  if (objectKey === 'polaroid') state.polaroidFocused = false;
  render(); window.requestAnimationFrame(() => document.querySelector('.object-plane-close')?.focus({ preventScroll: true }));
}
function finishPlaneExit(goToChoice = false) {
  const previousObject = state.activeObject || state.lastObject;
  state.activeObject = ''; state.planeClosing = false;
  if (goToChoice) { state.storyStep = 'choice'; state.hotspotHintVisible = false; }
  render();
  if (goToChoice) window.requestAnimationFrame(() => document.querySelector('.choice-button')?.focus());
  else if (state.storyStep === 'explore') {
    scheduleHotspotHint();
    window.requestAnimationFrame(() => document.querySelector(`[data-action="open-object-${previousObject}"]`)?.focus({ preventScroll: true }));
  } else focusReading();
}
function exitObjectPlane(goToChoice = false) {
  if (!state.activeObject || state.planeClosing) return;
  if (state.activeObject === 'polaroid') cancelPolaroidWipe();
  state.planeClosing = true;
  const overlay = document.querySelector('.object-overlay');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!overlay || reducedMotion) { finishPlaneExit(goToChoice); return; }
  overlay.classList.add('is-closing');
  window.setTimeout(() => finishPlaneExit(goToChoice), 240);
}
function closeObject() {
  if (state.storyStep === 'result' && getResult()?.node === 4) {
    state.activeObject = 'computer';
    render();
    return;
  }
  if (state.activeObject === 'computer' && state.currentResult === 'R-N1A') {
    clearComputerUiTimers();
    state.computerUiState = 'outline';
  }
  state.nodeThreeSocialOpen = false;
  state.revisionLogOpen = false;
  exitObjectPlane(false);
}
function continueFromPlane() { if (['computer', 'notebook'].includes(state.activeObject)) exitObjectPlane(false); }
function finishExplore() {
  if (state.storyStep !== 'explore' || state.activeObject) return;
  if (!availableObjectKeys().every((key) => state.visitedObjects.includes(key))) return;
  if (state.currentEntry === 'NODE-3P1' && (!nodeThreeSourceAvailable() || state.nodeThreeSourceChecks.length < 3)) return;
  state.storyStep = 'choice';
  state.hotspotHintVisible = false;
  render();
  window.requestAnimationFrame(() => document.querySelector('.choice-button')?.focus({ preventScroll: true }));
}
function openNodeThreeSourcePopup() {
  if (!nodeThreeSourceAvailable() || state.activeObject !== 'computer' || state.nodeThreeEditorOpen || state.nodeThreeSocialOpen) return;
  state.nodeThreeSourcePopupOpen = true;
  render();
  window.requestAnimationFrame(() => document.querySelector('.node-three-source-item:not(.is-checked)')?.focus({ preventScroll: true }));
}
function checkNodeThreeSource(index) {
  if (!nodeThreeSourceAvailable() || !state.nodeThreeSourcePopupOpen || ![0, 1, 2].includes(index)) return;
  if (!state.nodeThreeSourceChecks.includes(index)) {
    state.nodeThreeSourceChecks.push(index);
  }
  render();
  window.requestAnimationFrame(() => {
    const next = document.querySelector('.node-three-source-item:not(.is-checked)') || document.querySelector('.node-three-source-close');
    next?.focus({ preventScroll: true });
  });
}
function closeNodeThreeSourcePopup() {
  if (!state.nodeThreeSourcePopupOpen || state.nodeThreeSourceChecks.length < 3) return;
  TextPerception.reclaim('details', 'node-three-source-check', 'checked-all-sources');
  state.nodeThreeSourcePopupOpen = false;
  render();
  window.requestAnimationFrame(() => document.querySelector('[data-action="desktop-editor"]')?.focus({ preventScroll: true }));
}
function openNodeThreeSocial() {
  if (getEntry()?.node !== 3 || state.storyStep !== 'explore' || state.activeObject !== 'computer') return;
  if (!state.nodeThreeSocialOpen) state.nodeThreeSocialCommentsOpen = false;
  state.nodeThreeSocialOpen = true;
  state.nodeThreeEditorOpen = false;
  state.nodeThreeSourcePopupOpen = false;
  state.nodeThreeDesktopRead[`${state.currentEntry}-social`] = true;
  render();
  window.requestAnimationFrame(() => document.querySelector('.social-topic-window [data-action="close-node3-social"]')?.focus({ preventScroll: true }));
}
function switchNodeThreeDesktop(action) {
  if (getEntry()?.node !== 3 || state.storyStep !== 'explore' || state.activeObject !== 'computer') return;
  state.nodeThreeEditorOpen = action === 'desktop-editor';
  state.nodeThreeSocialOpen = false;
  state.nodeThreeSourcePopupOpen = false;
  if (state.nodeThreeEditorOpen) state.nodeThreeDesktopRead[`${state.currentEntry}-editor`] = true;
  render();
  if (state.nodeThreeEditorOpen) window.requestAnimationFrame(() => {
    const body = document.querySelector('.timed-editor-chat .editor-chat-body');
    if (body) body.scrollTop = editorChatSession().scrollTop;
  });
  window.requestAnimationFrame(() => document.querySelector(state.nodeThreeEditorOpen ? '[data-action="close-desktop-editor"]' : '[data-action="desktop-document"]')?.focus({ preventScroll: true }));
}
function closeNodeThreeSocial() {
  if (!state.nodeThreeSocialOpen) return;
  state.nodeThreeSocialOpen = false;
  render();
  window.requestAnimationFrame(() => document.querySelector('[data-action="open-node3-social"]')?.focus({ preventScroll: true }));
}

function toggleNodeThreeSocialComments(control) {
  const expanded = !state.nodeThreeSocialCommentsOpen;
  state.nodeThreeSocialCommentsOpen = expanded;
  document.getElementById(control.getAttribute('aria-controls')).hidden = !expanded;
  control.closest('.hot-topic-thread').querySelector('.hot-topic-comment-preview').hidden = expanded;
  control.setAttribute('aria-expanded', String(expanded));
  if (expanded) document.getElementById('nodeThreeSocialDraft').scrollIntoView({ block: 'nearest' });
  TextPerception.save();
}

function submitNodeThreeSocialComment(form) {
  if (!state.nodeThreeSocialOpen || !state.nodeThreeSocialCommentsOpen || state.paused || state.blindTransitioning) return;
  const message = form.querySelector('textarea').value.trim();
  if (!message) return;
  state.nodeThreeSocialComments.unshift(message);
  state.nodeThreeSocialDraft = '';
  render();
  const comment = document.querySelector('.social-topic-feed .is-own');
  comment?.focus({ preventScroll: true });
  comment?.scrollIntoView({ block: 'nearest' });
}
function showSourceComment(index) {
  if (!Number.isInteger(index) || index < 0) return;
  state.activeSourceComment = index;
  render();
  window.requestAnimationFrame(() => {
    document.querySelector(`.source-comment[data-action="show-source-comment-${index}"]`)?.focus({ preventScroll: true });
    syncSourceConnector();
  });
  window.setTimeout(syncSourceConnector, 460);
}
function openRevisionLog() {
  if (getResult()?.node !== 3 || state.storyStep !== 'result' || state.resultPage !== 3) return;
  state.revisionLogOpen = true;
  render();
  window.requestAnimationFrame(() => document.querySelector('.revision-log-window [data-action="close-revision-log"]')?.focus({ preventScroll: true }));
}
function closeRevisionLog() {
  if (!state.revisionLogOpen) return;
  state.revisionLogOpen = false;
  render();
  window.requestAnimationFrame(() => document.querySelector('[data-action="open-revision-log"]')?.focus({ preventScroll: true }));
}
function turnNodeThreeNotebook(page) {
  if (getEntry()?.node === 4) { turnNodeFourNotebook(page); return; }
  if (getEntry()?.node !== 3 || !['explore', 'result'].includes(state.storyStep) || state.activeObject !== 'notebook') return;
  if (![0, 1].includes(page) || page === state.notebookPage) return;
  state.notebookTurnDirection = page < state.notebookPage ? 'right' : 'left';
  state.notebookPage = page;
  render();
  window.MessageSound?.playNotebookPageTurn();
  window.setTimeout(() => { state.notebookTurnDirection = ''; }, 420);
  window.requestAnimationFrame(() => document.querySelector(`[data-action="notebook-${page === 0 ? 'next' : 'prev'}"]`)?.focus({ preventScroll: true }));
}
function cancelPolaroidWipe() {
  window.clearTimeout(polaroidWipeTimer);
  polaroidWipeTimer = null;
  window.MessageSound?.stopPolaroidWipe();
}
function revealPolaroid() {
  state.polaroidFocused = true; render();
  window.requestAnimationFrame(() => document.querySelector('[data-action="close-plane"]')?.focus());
}
function focusPolaroid() {
  if (state.activeObject !== 'polaroid' || state.polaroidFocused || state.planeClosing || polaroidWipeTimer !== null) return;
  if (getEntry()?.node !== 1 || state.storyStep !== 'explore') {
    revealPolaroid();
    return;
  }
  polaroidWipeTimer = window.setTimeout(() => {
    polaroidWipeTimer = null;
    if (state.view === 'text' && state.activeObject === 'polaroid') revealPolaroid();
  }, 620);
  window.MessageSound?.playPolaroidWipe();
  const panel = document.querySelector('.interaction-panel');
  if (panel) panel.outerHTML = renderInteractionPanel();
  document.querySelector('[data-action="focus-polaroid"]')?.setAttribute('aria-busy', 'true');
}
function revealNotebook() {
  if (state.activeObject !== 'notebook' || state.storyStep !== 'explore' || state.notebookUiState !== 'seed') return;
  updateNotebookPaperUi('fragments');
  window.requestAnimationFrame(() => document.querySelector('[data-action="close-plane"]')?.focus({ preventScroll: true }));
}
function finishBlindOpen(isEntry) {
  state.blindTransitioning = false; render();
  if (isEntry) scheduleTimeIntro();
  else if (state.timeIntroVisible && !state.backgroundTransitioning) scheduleTimeIntro(timeIntroRemaining);
  if (!isEntry && state.storyStep === 'explore') scheduleHotspotHint();
  window.requestAnimationFrame(() => document.querySelector(isEntry ? '[data-action="advance-reading"]' : '[data-action="toggle-pause"]')?.focus({preventScroll:true}));
}
function animateBlindOpen(isEntry) {
  state.blindTransitioning = true;
  const shutter = document.querySelector('.pause-shutter');
  const control = document.querySelector('[data-action="toggle-pause"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.clearTimeout(blindTransitionTimer);
  if (!shutter || reducedMotion) { finishBlindOpen(isEntry); return; }
  if (control) control.disabled = true;
  shutter.classList.remove('is-active');
  if (window.MotionSoundPreview) window.MotionSoundPreview.play('blind-open');
  else window.MessageSound?.playBlind(true);
  blindTransitionTimer = window.setTimeout(() => finishBlindOpen(isEntry), 760);
}
function finishBlindClose() {
  state.blindTransitioning = false; render();
  window.requestAnimationFrame(() => document.querySelector('[data-action="toggle-pause"]')?.focus({preventScroll:true}));
}
function animateBlindClose() {
  if (timeIntroTimer !== null) {
    timeIntroRemaining = Math.max(0, timeIntroDeadline - performance.now());
    window.clearTimeout(timeIntroTimer);
    timeIntroTimer = null;
  }
  state.paused = true; state.blindTransitioning = true; state.hotspotHintVisible = false;
  window.clearTimeout(hotspotHintTimer); window.clearTimeout(blindTransitionTimer); render();
  const shutter = document.querySelector('.pause-shutter');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!shutter || reducedMotion) { finishBlindClose(); return; }
  shutter.classList.remove('is-active');
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    shutter.classList.add('is-active');
    if (window.MotionSoundPreview) window.MotionSoundPreview.play('blind-close');
    else window.MessageSound?.playBlind(false);
  }));
  blindTransitionTimer = window.setTimeout(finishBlindClose, 760);
}
async function togglePause() {
  if (state.view !== 'text' || state.activeObject || state.planeClosing || state.blindTransitioning || state.storyStep === 'final') return;
  if (!state.openingComplete) {
    if (!state.briefingDismissed) return;
    const control = document.querySelector('[data-action="toggle-pause"]');
    if (!control || control.disabled) return;
    const scene = control.closest('.scene-window');
    const images = [...scene.querySelectorAll('.scene-background[data-scene-time="' + state.sceneTime + '"] img,.blind-layer,.blind-cord,.pause-shutter img')];
    if (images.some(image => !image.complete || !image.naturalWidth)) {
      const panel = document.querySelector('.interaction-panel');
      const notice = panel.querySelector('.opening-scene-status') || document.createElement('p');
      notice.className = 'opening-scene-status';
      notice.setAttribute('role', 'status');
      notice.textContent = '正在加载书房画面…';
      panel.append(notice);
      control.disabled = true;
      let timer;
      const ready = await Promise.race([
        Promise.all(images.map(image => image.decode())).then(() => true, () => false),
        new Promise(resolve => { timer = setTimeout(() => resolve(false), 10000); })
      ]);
      clearTimeout(timer);
      if (!control.isConnected || state.view !== 'text') return;
      control.disabled = false;
      if (!ready) {
        notice.textContent = '书房画面暂未加载成功，请再拉一次重试。';
        for (const image of images) {
          if (image.complete && !image.naturalWidth) image.src = image.src;
        }
        return;
      }
      notice.remove();
    }
    state.openingComplete = true;
    state.timeLabel = nodeTimeLabel(getEntry());
    state.timeIntroVisible = true;
    animateBlindOpen(true);
    return;
  }
  if (state.paused) { state.paused = false; animateBlindOpen(false); return; }
  animateBlindClose();
}

let draggedWindow = null;

window.addEventListener?.('resize', fitNodeThreeChoicePanel);
document.fonts?.ready.then(fitNodeThreeChoicePanel);
document.addEventListener('visibilitychange', () => { pressureLastAt = performance.now(); });
document.addEventListener('scroll', (event) => {
  const body = event.target;
  if (!body.matches?.('.timed-editor-chat .editor-chat-body') || getEntry()?.node !== 3) return;
  const session = editorChatSession();
  session.scrollTop = body.scrollTop;
  session.autoScroll = body.scrollHeight - body.clientHeight - body.scrollTop < 48;
}, true);
document.addEventListener('pointerdown', (event) => {
  const handle = event.target.closest?.('[data-drag-window]');
  if (!handle || event.button !== 0 || event.target.closest?.('button')) return;
  const windowElement = handle.closest('.draggable-window');
  const boundary = windowElement?.closest(
    handle.dataset.dragWindow === 'preparation-memo' ? '.desktop-page-content' : '.computer-screen-ui'
  );
  if (!windowElement || !boundary) return;
  const rect = windowElement.getBoundingClientRect();
  draggedWindow = {
    pointerId: event.pointerId,
    element: windowElement,
    boundary,
    positioningContext: windowElement.offsetParent || boundary,
    startX: event.clientX,
    startY: event.clientY,
    initialLeft: rect.left,
    initialTop: rect.top
  };
  windowElement.classList.add('is-dragging');
  handle.setPointerCapture?.(event.pointerId);
});

document.addEventListener('pointermove', (event) => {
  if (draggedWindow?.pointerId !== event.pointerId) return;
  const boundaryRect = draggedWindow.boundary.getBoundingClientRect();
  const contextRect = draggedWindow.positioningContext.getBoundingClientRect();
  const windowRect = draggedWindow.element.getBoundingClientRect();
  const marginX = Math.max(0, Math.min(6, (boundaryRect.width - windowRect.width) / 2));
  const marginY = Math.max(0, Math.min(6, (boundaryRect.height - windowRect.height) / 2));
  const desiredLeft = draggedWindow.initialLeft + event.clientX - draggedWindow.startX;
  const desiredTop = draggedWindow.initialTop + event.clientY - draggedWindow.startY;
  const left = Math.min(boundaryRect.right - windowRect.width - marginX, Math.max(boundaryRect.left + marginX, desiredLeft));
  const top = Math.min(boundaryRect.bottom - windowRect.height - marginY, Math.max(boundaryRect.top + marginY, desiredTop));
  draggedWindow.element.style.left = `${left - contextRect.left}px`;
  draggedWindow.element.style.top = `${top - contextRect.top}px`;
  draggedWindow.element.style.right = 'auto';
  draggedWindow.element.style.bottom = 'auto';
});

function endWindowDrag(event) {
  if (draggedWindow?.pointerId !== event.pointerId) return;
  draggedWindow.element.classList.remove('is-dragging');
  draggedWindow = null;
}
document.addEventListener('pointerup', endWindowDrag);
document.addEventListener('pointercancel', endWindowDrag);

document.getElementById('app').addEventListener('input', (event) => {
  if (event.target.id !== 'nodeThreeSocialDraft') return;
  state.nodeThreeSocialDraft = event.target.value;
});

document.getElementById('app').addEventListener('keydown', (event) => {
  if (event.target.id !== 'nodeThreeSocialDraft' || event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  if (state.nodeThreeSocialDraft.trim()) event.target.form.requestSubmit();
});

document.getElementById('app').addEventListener('submit', (event) => {
  if (!event.target.matches('.hot-topic-compose')) return;
  event.preventDefault();
  submitNodeThreeSocialComment(event.target);
});

document.getElementById('app').addEventListener('click', (event) => {
  if (event.target.closest('.perception-review')) return;
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (PerceptionJourney.isOpen()) { if (['home','reset'].includes(action)) PerceptionJourney.closeReview(); else if (action !== 'toggle-pause') return; }
  if (state.paused && !['toggle-pause', 'reset', 'home'].includes(action)) return;
  if (state.backgroundTransitioning && state.fadeMode === 'cross-day' && !['toggle-pause', 'reset', 'home'].includes(action)) return;
  if (state.blindTransitioning && !['reset', 'home'].includes(action)) return;
  if (action === 'home') {
    cancelPolaroidWipe();
    window.clearTimeout(briefingTransitionTimer); briefingTransitionTimer = null;
    window.clearTimeout(timeIntroTimer); window.clearTimeout(hotspotHintTimer);
    window.clearTimeout(blindTransitionTimer); clearComputerUiTimers(); cancelSceneTimeline();
    window.TextPerception?.save?.(); window.location.href = '../../index.html#opened';
  } else if (action === 'text') openText();
  else if (action === 'reread-writing-task') openWritingTaskReview(target);
  else if (action === 'open-briefing') openOpeningBriefing();
  else if (action === 'previous-briefing') showOpeningBriefingPage(-1);
  else if (action === 'dismiss-briefing') dismissOpeningBriefing();
  else if (action === 'audio') { state.view = action; render(); }
  else if (action.startsWith('choose-')) choose(action.replace('choose-', ''));
  else if (action === 'advance-reading') { if (event.detail <= 1) advanceReading(); }
  else if (action.startsWith('rewind-result-')) rewindResult(Number(action.slice('rewind-result-'.length)));
  else if (action.startsWith('open-object-')) openObject(action.replace('open-object-', ''));
  else if (action === 'close-plane') closeObject();
  else if (action === 'dismiss-plane') { if (event.target === target && state.activeObject === 'polaroid') closeObject(); }
  else if (action === 'plane-continue') continueFromPlane();
  else if (action === 'finish-explore') finishExplore();
  else if (action === 'outline-order-open' || action === 'outline-order-back') showOutlineOrder(action === 'outline-order-open');
  else if (action.startsWith('detail-lead-')) pickDetailLead(action.slice('detail-lead-'.length));
  else if (action.startsWith('draft-order-')) chooseDraftOrder(action.slice('draft-order-'.length), target);
  else if (action.startsWith('final-tab-') || action.startsWith('final-node-')) switchFinalReading(action);
  else if (action.startsWith('final-dialogue-')) handleFinalDialogueAction(action);
  else if (action.startsWith('n4-')) handleNodeFourAction(action);
  else if (action === 'advance-ai-dialogue') advanceNodeTwoAiDialogue();
  else if (action.startsWith('n2-desktop-')) switchNodeTwoDesktop(action.slice('n2-desktop-'.length));
  else if (action.startsWith('workspace-')) switchComputerWorkspace(action.slice('workspace-'.length));
  else if (action === 'open-node3-source-popup') openNodeThreeSourcePopup();
  else if (action.startsWith('check-node3-source-')) checkNodeThreeSource(Number(action.replace('check-node3-source-', '')));
  else if (action === 'close-node3-source-popup') closeNodeThreeSourcePopup();
  else if (action === 'send-node3-editor') sendNodeThreeEditor();
  else if (action === 'open-node3-social') openNodeThreeSocial();
  else if (action === 'toggle-node3-social-comments') toggleNodeThreeSocialComments(target);
  else if (action === 'like-node3-social') {
    state.nodeThreeSocialLiked = !state.nodeThreeSocialLiked;
    render();
    document.querySelector('[data-action="like-node3-social"]')?.focus({ preventScroll: true });
  }
  else if (['desktop-editor', 'desktop-document', 'close-desktop-editor'].includes(action)) switchNodeThreeDesktop(action);
  else if (action === 'close-node3-social') closeNodeThreeSocial();
  else if (action.startsWith('show-source-comment-')) showSourceComment(Number(action.replace('show-source-comment-', '')));
  else if (action === 'open-revision-log') openRevisionLog();
  else if (action === 'close-revision-log') closeRevisionLog();
  else if (action.startsWith('photo-notebook-')) turnPhotoNotebook(Number(action.replace('photo-notebook-', '')));
  else if (action === 'notebook-prev') turnNodeThreeNotebook(0);
  else if (action === 'notebook-next') turnNodeThreeNotebook(1);
  else if (action === 'focus-polaroid') focusPolaroid();
  else if (action === 'reveal-notebook') revealNotebook();
  else if (action === 'toggle-pause') togglePause();
  else if (action === 'reset') resetText();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (state.activeObject === 'computer' && document.querySelector('[data-desktop-app="memo"]')) {
    switchComputerWorkspace('document');
    return;
  }
  if (state.activeObject) closeObject();
  else if (state.paused) togglePause();
});
function initialViewFromHash() {
  const value = window.location.hash.replace('#', '');
  return ['text', 'video', 'audio'].includes(value) ? value : 'text';
}
state.view = initialViewFromHash();
if (state.view === 'text' && TextPerception.restore()) { render(); } else if (state.view === 'text') resetText(); else render();

function currentSurfaceSubtitle(base = '') {
  if (!['result', 'explore'].includes(state.storyStep) || !state.activeObject) return base;
  const node = getEntry().node;
  const result = getResult();
  const page = state.resultPage;
  if (state.activeObject === 'notebook') {
    if (usesThreeScreenListening() && page === 0 && state.notebookPage === 3) return '照片记下了他停留的位置。接下来回听当时的声音。';
    if (usesRevisionNotes() && page === 0) return '回到初稿，看看哪些细节和笔记对不上。';
    if (state.selections[2] === 'B' && state.notebookPage === 3) return '翻开夹着现场照片的新页，整理段落顺序，圈下需要回听的地方。';
    if (node === 4) {
      if (state.notebookPage === 2) return state.nodeFourSent
        ? '纸面记录保留了本次句式、人物顺序、结尾选择和发送状态。'
        : '查看纸面上的句式、人物顺序和结尾记录，再返回文稿继续检查。';
      if (state.storyStep === 'result') return state.notebookPage === 0
        ? '翻看此前的采访记录，可继续翻到结尾与审校记录。'
        : '翻看上一节点的结尾记录，可继续查看本次审校记录。';
    }
    if (node === 3 && state.storyStep === 'result') return base;
    return base;
  }
  if (state.activeObject !== 'computer') return base;
  if (usesThreeScreenDetailOrder() && isDetailLeadStage() && desktopWorkspaceConfig().active === 'materials') {
    return '你可以采用 AI 的建议，也可以自己选一条先写。';
  }
  if (isDetailLeadStage()) return state.detailLeadPick
    ? `${state.detailLeadPick === 'water' ? '水瓶' : '手机屏幕'}细节将写在前面，另一句随后写入。`
    : '可以沿用 AI 的材料顺序，也可以选一条采访细节先写。';
  const draftScope = resultDraftScope();
  if (draftScope) {
    if (page === 2 && draftScope === 'structure' && state.outlineOrderOpen) return state.outlineOrderNotesOpen
      ? '对照采访笔记，在下方选出店员和外卖员谁先出场。'
      : '可以直接采用 AI 建议，也可以展开采访笔记，自己决定人物出场顺序。';
    const summary = draftDecisionSummary(draftScope);
    if (summary) return draftScope === 'structure' ? `${summary}大纲已更新。` : `${summary}两个动作都写进了人物段落。`;
    if (page === 2 && draftScope === 'structure') return '点「选择顺序」，确定店员和外卖员谁先出场。';
  }
  if (node === 2 && state.currentEntry === 'NODE-2A' && state.storyStep === 'explore') {
    if (state.nodeTwoDesktopApp === 'editor') return '编辑询问人物动作的录音或笔记依据，建议先核对现场细节。';
    if (state.nodeTwoDesktopApp === 'revision') return '修改提示：用已记录的动作补足人物，不添加未经采访确认的解释。';
    if (state.nodeTwoDesktopApp === 'ai') return [
      '', '记录中，AI试写的开头使用了破折号和比喻；这段文字未被采用。',
      '你在对话中放弃试写开头，请AI改列人物、空间和数据三个大纲方向。',
      '你选择数据方向，请AI列出四章顺序，人物章节先写代驾司机。'
    ][state.nodeTwoAiStep] || base;
    return base;
  }
  if (node === 3 && state.storyStep === 'explore') {
    const route = nodeThreeRouteKey();
    if (state.nodeThreeEditorOpen) {
      const session = editorChatSession();
      if (!session.sent) return '消息已备好，点击发送，把目前的稿件发给编辑。';
      if (!session.count) return '稿件已发送，等待编辑回复。';
      const thread = nodeThreeEditorThread();
      if (session.count < thread.messages.length) return `编辑：${thread.messages[session.count - 1]}`;
      return nodeThreeSourceAvailable() ? `${thread.subtitle}回到文档核对句子来源。` : thread.subtitle;
    }
    if (state.nodeThreeSocialOpen) return `当前热点：“${nodeThreeHotTopic.title}”`;
    if (nodeThreeSourceAvailable() && state.nodeThreeSourcePopupOpen) return '逐项核对手机、水瓶和“城市的呼吸”的来源；已核对 ' + state.nodeThreeSourceChecks.length + ' / 3。';
    return base;
  }
  const {active, tool} = desktopWorkspaceConfig();
  if (usesThreeScreenListening() && page === 1 && active === 'materials') return '可以试听环境声和采访片段，听听他说话时在哪儿停了一下。';
  if (usesRevisionNotes() && active === 'document') {
    if (page === 1) return '点击文中标出的细节，在右侧批注里对照笔记。';
    if (page === 2) return '初稿里写着手机一直亮着。你翻回笔记，发现屏幕只亮了一下，很快又暗了。你把这处改回去，再从头读一遍修订后的段落。';
  }
  if (usesDriverSceneContext() && page === 0 && active === 'ai') return 'AI 按人物、时间和地点整理了笔记。标出的三项会用在司机这一段。';
  if (active === 'history') {
    if (node === 4) {
      const count = [0, 1, 2].filter(i => state.nodeFourDecisions[i]).length;
      const order = nodeFourOrder() === 0 ? '店员在前' : '外卖员在前';
      const ending = state.nodeFourFeedback[1] === 'accepted' ? '结尾精简至水瓶' : '保留此前结尾';
      return '修改记录：已处理 ' + count + ' 个片段，' + order + '，' + ending + '。';
    }
    if (page < 3) return '本阶段仍在处理，完成后可在这里回看修改记录。';
    return node === 1 ? '修改记录：四章大纲中，代驾司机排在人物章节首位，结尾回到具体人物。'
      : node === 2 ? '修改记录：' + result.achievement
      : '修改记录保留了本次材料处理；结尾落点为“' + storyEnding().theme + '”。';
  }
  if (node === 4 && state.storyStep === 'result') {
    if (active === 'chat') {
      const feedback = state.nodeFourFeedback[1];
      if (page === 1 && !nodeFourStageReady()) {
        const firstHandled = state.nodeFourDecisions[0] === 'accepted' || Boolean(state.nodeFourFeedback[0]);
        if (firstHandled) return '请先处理结尾建议。选择「按建议精简」或「忽略建议，保留当前结尾」后，就可以确认最终版本。';
        if (feedback) return '请先决定是否采用交班句的建议，再确认最终版本。';
        return '请先决定是否采用朋友对交班句和结尾的建议，再确认最终版本。';
      }
      if (feedback === 'accepted') return '你采用结尾建议，将手机细节移至前段，最后停在水瓶上。';
      if (feedback === 'ignored') return '你忽略结尾建议，保留上一节点写下的结尾。';
      return base;
    }
    if (page === 0 && active === 'document' && nodeFourIsAi()) return '文稿保留店员交班、外卖员看电量和司机结尾；可切回AI逐项处理建议。';
    if (page === 0 && active === 'ai') {
      const i = state.nodeFourActiveIssue;
      if (i === 3) return 'AI把司机停留解释为“孤独”，采访材料没有这一依据，原文保持不变。';
      const descriptions = ['合并店员交班句中重复的“低声”表达', '合并外卖员重复查看电量的表达', nodeFourDraftOrder() === 0 ? '将外卖员查看电量移到店员交班之前' : '将店员交班移到外卖员查看电量之前'];
      const decision = state.nodeFourDecisions[i];
      return decision ? (decision === 'accepted' ? '你接受这条建议：' : '你保留原文，未采用这条建议：') + descriptions[i] + '。'
        : '对照原文，决定是否' + descriptions[i] + '。';
    }
  }
  if (active === 'document' && tool) {
    if (node === 1) return '文档仍为空白，可切回AI查看结构方向，再生成大纲。';
    return '这里显示当前人物段落，可切回' + (tool === 'ai' ? 'AI辅助写作' : '采访材料') + '继续本轮处理。';
  }
  return base;
}

;
// final-dialogue.js
// 结局页只改变阅读方式；分析、最终稿与修改记录仍读取本次实际路径。
function finalDialogueEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function finalDialogueSentences(text) {
  return String(text || '').match(/[^。！？]+(?:[。！？]+[”’」』）】》]*)?/g)?.map(part => part.trim()).filter(Boolean) || [];
}
function finalOverviewMessages(text) {
  const sentences = finalDialogueSentences(text);
  if (sentences.length <= 2) return sentences;
  const halfway = sentences.join('').length / 2;
  let prefixLength = 0;
  let split = 1;
  let closest = Infinity;
  for (let i = 0; i < sentences.length - 1; i++) {
    prefixLength += sentences[i].length;
    const distance = Math.abs(prefixLength - halfway);
    if (distance < closest) {
      closest = distance;
      split = i + 1;
    }
  }
  return [sentences.slice(0, split).join(''), sentences.slice(split).join('')];
}
function finalDialogueHighlight(text) {
  // Highlight the tool and concrete personal actions, not every generic noun.
  const actions=['筛选与调整确定切入点和整体框架','亲自选定保留的句子','采用了水瓶那句的改写','保留了水瓶那句原文','核对来源','独立完成结尾','结尾内容由你决定','从现场材料中确定','回到原文与原始材料','对照录音与采访笔记','依据原始记录核对并修正','重新翻看已经带回书房的走访记录','从时间、动作和声音的碎片中寻找结构','通读文稿','听取朋友的阅读感受','自行修改了文字','保留了这版文字','自己完成筛选、核对和修改','筛选、核对和修改','先确定具体内容','自己完成判断','自行判断','现场记录中选出希望留下的画面','已核实的现场材料'];
  let actionCount=0,tool=false;
  return finalDialogueEscape(text).replace(new RegExp([...actions.sort((a,b)=>b.length-a.length),'AI'].join('|'),'g'),word=>{if(word==='AI'){if(tool)return word;tool=true;return `<em>${word}</em>`;}return actionCount++<2?`<em>${word}</em>`:word;});
}
function finalCompactReview(){
  const review = state.reviewWorkspace;
  if (state.selections[4] === 'A') {
    if (!review || !Object.keys(review.decisions).length) return '最后检查时，你参考AI的改写建议，亲自选定保留的句子。';
    const waterChanged = nodeFourEnding().parts[2] !== storyEnding().parts[2];
    const allKept = Object.values(review.decisions).every(decision => decision === 'ignored');
    if (waterChanged) return '最后检查时，你对照AI的建议和原句，采用了水瓶那句的改写。';
    if (allKept) return '最后检查时，你对照AI的建议和原句，保留了这版文字。';
    return '最后检查时，你参考AI的改写建议，亲自选定保留的句子。';
  }
  if (!review?.friendSent) return '最后检查时，你通读文稿，确认了最终稿。';
  return `最后检查时，你通读文稿，听取朋友的阅读感受，最终${Object.keys(review.edits).length ? '自行修改了文字' : '保留了这版文字'}。`;
}
function finalDialogueContent() {
  const analysis = STORY_CONTENT.finalAnalysis;
  const labels = ['文章结构', '人物细节', '结尾选择', '最后检查'];
  const key = state.finalTab === 'trace' ? `trace-${state.finalNode}` : state.finalTab === 'tips' ? TextEndingAdvice.version : state.finalTab;
  let title, kicker, messages;
  if (state.finalTab === 'trace') {
    title = labels[state.finalNode];
    kicker = `${['第一天', '第二天', '第四天', '第五天'][state.finalNode]} · 选择轨迹`;
    // 分工速览只在右侧显示；本处只解释当时的选择，实际修改另设唯一入口。
    const choice = state.finalNode === 3 ? analysis.trace[`4${state.selections[4]}`].text : selectedTraceItems()[state.finalNode].text;
    messages = finalDialogueSentences(choice);
    if (state.finalNode === 3) messages.push(...finalDialogueSentences(analysis.review[state.selections[4]]));
  } else if (state.finalTab === 'tips') {
    title = '下一次，也可以这样尝试。';
    kicker = '写作建议';
    messages = selectedTips();
  } else {
    title = '一起读读，最后留下的文字';
    kicker = '创作回望';
    const core = analysis.core[analysis.coreRoute[pathThrough(3)]];
    // 最后检查的解读归入其节点，不在概览和节点中重复播放。
    messages = finalOverviewMessages(core);
  }
  return { key, title, kicker, messages: messages.filter(Boolean) };
}
function finalDialogueVisible(content) {
  const stored = state.finalDialogueSteps?.[content.key];
  return Math.min(content.messages.length, Math.max(1, Number.isFinite(stored) ? stored : 1));
}
function renderFinalReading(focusNode = null) {
  if(state.finalTab==='trace'){
    const analysis=STORY_CONTENT.finalAnalysis,labels=['文章结构','人物细节','结尾选择','最后检查'],days=['第一天','第二天','第四天','第五天'];
    return `<article class="final-reading-copy final-trace-all${focusNode!==null?' is-focus-mode':''}"><header><h2>这五天，你怎样作出选择</h2></header><section class="final-trace-bubbles" aria-label="四个节点的选择分析">${labels.map((label,i)=>{const text=i===3?finalCompactReview():selectedTraceItems()[i].text;return `<article class="final-dialogue-bubble${focusNode===i?' is-node-selected':''}" style="--trace-delay:${i*650}ms;--bubble-width:${Math.min(96,58+text.length*.35)}%" id="final-trace-${i}"><h3>${label}</h3><p>${finalDialogueHighlight(text)}</p></article>`;}).join('')}</section></article>`;
  }
  const content = finalDialogueContent();
  const overview = state.finalTab === 'overview';
  const visible = overview ? content.messages.length : finalDialogueVisible(content);
  const ending = nodeFourEnding();
  const excerpt = finalDialogueSentences(ending.text);
  const last = excerpt.length - 1;
  const active = visible === 1 ? 0 : last;
  const source = state.selections[1] === 'A' ? 'outline' : 'field';
  const image = `assets/images/ui/final-review/notebook-${source}-source.png`;
  const showExcerpt = state.finalTab === 'overview' || (state.finalTab === 'trace' && state.finalNode === 2);
  const showMaterial = state.finalTab !== 'tips';
  return `<article class="final-reading-copy final-dialogue-copy" data-dialogue-key="${content.key}">
    <div class="final-dialogue-reference${showMaterial ? ' has-material' : ''}">
      <div class="final-dialogue-main">
        <header class="final-dialogue-heading"><h2>${finalDialogueEscape(content.title)}</h2></header>
        ${showExcerpt ? `<blockquote class="final-dialogue-excerpt" aria-label="本次最终稿的结尾片段">${excerpt.map((sentence, i) => `<p class="${i === last ? 'excerpt-focus' : 'excerpt-context'}"><span data-excerpt-index="${i}" class="${i === active ? 'is-current-excerpt' : ''}">${finalDialogueEscape(sentence)}</span></p>`).join('')}</blockquote>` : ''}
        <div class="final-dialogue-body">
          <section class="final-dialogue-messages${overview ? ' is-overview' : ''}" aria-label="吉祥物的写作回望" aria-live="polite" aria-relevant="additions text">${content.messages.map((message, i) => `<article class="final-dialogue-bubble${!overview && i === visible - 1 ? ' is-latest' : ''}" data-dialogue-index="${i}" ${overview ? `style="--overview-delay:${i * 650}ms"` : i >= visible ? 'hidden' : ''}><p>${finalDialogueHighlight(message)}</p></article>`).join('')}</section>
        </div>
        ${overview ? '' : `<div class="final-dialogue-controls"><button type="button" data-action="final-dialogue-next" ${visible >= content.messages.length ? 'disabled' : ''}><span>${visible < content.messages.length ? '点击继续，听它接着说' : '这一段回望已读完'}</span><span aria-hidden="true">⌄</span></button></div>`}
      </div>
      ${showMaterial ? `<aside class="final-dialogue-material"><button class="final-material-thumbnail" type="button" data-action="final-dialogue-open-material" aria-haspopup="dialog"><span class="final-material-label">对照现场笔记</span><img src="${image}" alt="" loading="lazy"><span class="final-material-hint">点击放大 <span aria-hidden="true">↗</span></span></button></aside>` : ''}
    </div>
    <dialog class="final-material-dialog" aria-labelledby="final-material-title"><header><h2 id="final-material-title">对照现场笔记</h2><button type="button" data-action="final-dialogue-close-material" aria-label="关闭笔记本原页">关闭 ×</button></header><img src="${image}" alt="网页笔记本原页，保留原有文字、圈画与材料位置"><p>截取自故事网页中的笔记本页面。</p></dialog>
  </article>`;
}
function handleFinalDialogueAction(action) {
  if (state.view !== 'text' || state.storyStep !== 'final') return;
  const records = document.querySelector('.final-choice-record-dialog');
  if (action === 'final-dialogue-open-records') { if (records && !records.open) records.showModal(); return; }
  if (action === 'final-dialogue-close-records') { records?.close(); return; }
  const reader = document.querySelector('.final-reading-scroll');
  const dialog = reader?.querySelector('.final-material-dialog');
  if (action === 'final-dialogue-open-material') { if (dialog && !dialog.open) dialog.showModal(); return; }
  if (action === 'final-dialogue-close-material') { dialog?.close(); return; }
  if (action !== 'final-dialogue-next' || !reader || state.finalTab === 'overview') return;
  const content = finalDialogueContent();
  const count = finalDialogueVisible(content);
  if (count >= content.messages.length) return;
  state.finalDialogueSteps ||= {};
  state.finalDialogueSteps[content.key] = count + 1;
  const bubble = reader.querySelector(`[data-dialogue-index="${count}"]`);
  reader.querySelectorAll('.final-dialogue-bubble').forEach(item => item.classList.remove('is-latest'));
  if (bubble) { bubble.hidden = false; bubble.classList.add('is-latest'); }
  const excerpt = [...reader.querySelectorAll('[data-excerpt-index]')];
  excerpt.forEach((part, i) => part.classList.toggle('is-current-excerpt', i === excerpt.length - 1));
  const button = reader.querySelector('[data-action="final-dialogue-next"]');
  if (button && count + 1 === content.messages.length) {
    button.disabled = true;
    button.firstElementChild.textContent = '这一段回望已读完';
  }
  // 只滚动中央纸张，页面与吉祥物保持原位。
  if (bubble) {
    const bounds = reader.getBoundingClientRect();
    const bottom = bubble.getBoundingClientRect().bottom;
    if (bottom > bounds.bottom - 55) reader.scrollTo({ top: reader.scrollTop + bottom - bounds.bottom + 75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
}
document.getElementById('app').addEventListener('click', event => {
  if (event.target.closest('button, a, summary, details, dialog')) return;
  if (event.target.closest('.final-dialogue-body')) handleFinalDialogueAction('final-dialogue-next');
});

;
// review-workspace.js
// 2026-11-19：经确认的文档内审校、通读和朋友阅读反馈。
// 新记录独立保存；已经交付的旧稿仍由原实现呈现。
(() => {
  const legacy = {};
  for (const key of ['nodeFourEnding','nodeFourParagraphs','nodeFourChangeSummary','nodeFourFinalChoices','nodeFourStageReady','renderNodeFourComputerUi','decorateComputerDesktop','desktopFriendWindow','currentSurfaceSubtitle','render','handleNodeFourAction','advanceNodeFourResult','renderNodeThreeTrendPanel','switchNodeThreeDesktop','renderNodeThreeComputerScreenUi','switchComputerWorkspace','renderNodeFourNotebookUi']) legacy[key] = window[key];
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  let replyTimer;
  let replyKey = '';
  function enabled() { return Boolean(state.reviewWorkspace) || !state.nodeFourSent; }
  function review() {
    if (!state.reviewWorkspace) {
      state.reviewWorkspace = {version:1, decisions:{}, edits:{}, editing:null, friendCount:0, friendSent:false, friendSnapshot:[], order:nodeFourOrder()};
      const r=state.reviewWorkspace;
      for(const i of [0,1]) if(state.nodeFourDecisions[i] || (i===0 && state.nodeFourFeedback[0])) r.edits[r.order===0?i:1-i]=nodeFourReviewText(i);
      if(!nodeFourIsAi() && state.nodeFourFeedback[1]==='accepted') {
        r.edits.ending=legacy.nodeFourEnding().text;
        const front=['交班时，夜班店员压低了声音。','外卖员进门休息，先看了一眼手机电量。'];
        r.edits[1]=(r.edits[1] ?? front[r.order===0?1:0])+storyEnding().parts.filter(part=>part.includes('手机')).join('');
      }
      r.orderConfirmed=Boolean(state.nodeFourDecisions[2]);
    }
    return state.reviewWorkspace;
  }
  function issueList() {
    const parts = storyEnding().parts;
    return [
      {name:'用词准确度', original:parts[0], suggestion:parts[0].replace(/等待接单|等单/g,'等待下一笔订单')},
      {name:'指代与衔接', original:parts[1], suggestion:parts[1].replace(/^他看着手机屏幕；屏幕/,'司机看着手机，屏幕').replace(/^手机屏幕/,'他的手机屏幕')},
      {name:'水瓶这句', original:parts[2], suggestion:'他一直握着水瓶，却没有拧开瓶盖。'+(parts[2].includes('冰柜')?parts[2].slice(parts[2].indexOf('冰柜')):'')}
    ].filter(item => item.original !== item.suggestion);
  }
  function allIssues() {
    // 某些路径已使用完整的“等待下一笔订单”，不额外制造待改词。
    return issueList();
  }
  function primaryIssueIndex() {
    return allIssues().length - 1;
  }
  function activeIssueIndex() {
    return review().reviewIssue ?? primaryIssueIndex();
  }
  function endingParts() {
    const r = review(), parts = [...storyEnding().parts];
    for (const [i, item] of allIssues().entries()) if (r.decisions[i] === 'accepted') {
      const part = parts.indexOf(item.original); if (part >= 0) parts[part] = item.suggestion;
    }
    return parts;
  }
  nodeFourEnding = function() {
    if (!enabled()) return legacy.nodeFourEnding();
    const base = storyEnding();
    if (!nodeFourIsAi()) return {...base,text:review().edits.ending ?? base.text};
    const parts = endingParts();
    return {...base,parts,text:base.order.map(i=>parts[i]).join('')};
  };
  nodeFourParagraphs = function() {
    if (!enabled()) return legacy.nodeFourParagraphs();
    const r = review();
    const front = ['交班时，夜班店员压低了声音。','外卖员进门休息，先看了一眼手机电量。'];
    const body = r.order === 0 ? front : [...front].reverse();
    return [...body.map((text,i)=>r.edits[i] ?? text), nodeFourEnding().text];
  };
  nodeFourChangeSummary = function() {
    if (!enabled()) return legacy.nodeFourChangeSummary();
    const r = review();
    const details = nodeFourIsAi() ? allIssues().map((item,i)=>`${item.name}：${r.decisions[i]==='accepted'?'接受修改':r.decisions[i]?'保留原文':'尚未处理'}`).join('；') : `你在原文档中通读，实际修改${Object.keys(r.edits).length}处；${r.friendSent ? `已收到朋友${r.friendCount}条阅读反馈`:'尚未发送给朋友'}`;
    return `${details}。人物顺序：${nodeFourOrderLabel(r.order)}。${r.orderConfirmed?'你已亲自确认人物顺序。':''}`;
  };
  nodeFourFinalChoices = function() {
    if (!enabled()) return legacy.nodeFourFinalChoices();
    return [nodeFourChangeSummary(), nodeFourOrderLabel(review().order), nodeFourEnding().text];
  };
  nodeFourStageReady = function() {
    if (!enabled()) return legacy.nodeFourStageReady();
    if (state.resultPage === 0) return nodeFourIsAi() ? Boolean(review().decisions[primaryIssueIndex()]) : review().editing == null;
    if (state.resultPage === 1) return review().friendCount >= friendMessages().length && desktopWorkspaceConfig().active === 'document';
    return state.resultPage === 3 && state.nodeFourSent;
  };
  function manuscript(interactive = false) {
    const paragraphs = nodeFourParagraphs();
    return `<article class="n4-manuscript rw-manuscript"><header><strong>《连接的距离》</strong><small>关键节选｜${interactive && !nodeFourIsAi()?'点击段落调整文字':'人物段落与结尾'}</small></header>${paragraphs.map((text,i)=>{
      if (interactive && nodeFourIsAi() && i === 2) {
        const parts = endingParts(), originalParts = storyEnding().parts;
        text = storyEnding().order.map(partIndex=>{
          const idx = allIssues().findIndex(item=>item.original===originalParts[partIndex]);
          return idx === activeIssueIndex() ? `<mark class="rw-sentence ${review().decisions[idx]?'is-reviewed':''}">${escape(parts[partIndex])}</mark>` : escape(parts[partIndex]);
        }).join('');
      } else text = interactive && !nodeFourIsAi() ? `<button type="button" class="rw-paragraph" data-action="n4-review-edit-${i}">${escape(text)}</button>` : escape(text);
      return `<p>${text}</p>`;
    }).join('')}${interactive?orderControl():''}</article>`;
  }
  function orderControl() {
    return `<details class="rw-order"><summary>查看人物顺序</summary><p>${nodeFourOrderLabel(review().order)}</p><button type="button" data-action="n4-review-order-keep">保留当前顺序</button><button type="button" data-action="n4-review-order-swap">交换前两段</button>${review().orderConfirmed?'<small>已确认</small>':''}</details>`;
  }
  function reviewPanel() {
    const issues = allIssues();
    const index = activeIssueIndex();
    const item = issues[index];
    const decision = review().decisions[index];
    const primary = primaryIssueIndex();
    const choices = issues.map((issue, i) => i === primary ? '' : `<button type="button" data-action="n4-review-open-${i}" aria-pressed="${i === index}">${issue.name}${review().decisions[i] ? ' · 已处理' : ''}</button>`).join('');
    return `<section class="rw-review-panel" aria-label="AI审校建议">
      <h3 tabindex="-1">AI审校 · ${item.name}</h3>
      <div class="rw-comparison"><div><small>原句</small><p>${escape(item.original)}</p></div><div><small>建议改写</small><p>${escape(item.suggestion)}</p></div></div>
      <div class="rw-review-actions"><button data-action="n4-review-keep" type="button" aria-pressed="${decision === 'ignored'}">保留原句</button><button data-action="n4-review-accept" type="button" aria-pressed="${decision === 'accepted'}">采用改写</button></div>
      <p class="rw-review-status" role="status">${decision === 'accepted' ? '已写入文稿' : decision === 'ignored' ? '已保留原句' : ''}</p>
      ${index === primary ? '' : `<button type="button" data-action="n4-review-open-${primary}">返回水瓶这句</button>`}
      <details${index !== primary ? ' open' : ''}><summary>查看其他建议</summary><div class="rw-other-actions">${choices}</div></details>
    </section>`;
  }
  function editPanel() {
    const r = review(); if (r.editing === null) return '';
    return `<section class="rw-edit-panel" aria-label="修改段落"><header><strong>调整这段文字</strong><button data-action="n4-review-edit-cancel" type="button">关闭</button></header><textarea id="rw-edit-text" aria-label="段落内容">${escape(r.editDraft ?? nodeFourParagraphs()[r.editing])}</textarea><button type="button" data-action="n4-review-edit-save">保存修改</button><button type="button" data-action="n4-review-edit-cancel">保留当前文字</button></section>`;
  }
  renderNodeFourComputerUi = function() {
    if (!enabled()) return legacy.renderNodeFourComputerUi();
    if (state.storyStep !== 'result') return `<div class="computer-screen-ui is-node-four rw-workspace"><section class="n4-surface rw-surface">${manuscript()}</section></div>`;
    if (state.resultPage > 2) return legacy.renderNodeFourComputerUi();
    const page = state.resultPage;
    let body = manuscript(page < 2);
    if (page === 0 && nodeFourIsAi()) body = `<div class="rw-review-layout">${body}${reviewPanel()}</div>`;
    if (!nodeFourIsAi() && page < 2) body += editPanel();
    return `<div class="computer-screen-ui is-node-four rw-workspace" data-computer-ui-state="node4-${page}"><section class="n4-surface rw-surface">${body}</section></div>`;
  };
  // 节点四的工具独立浮在文稿上，底栏切换不会再套一层AI窗口。
  decorateComputerDesktop = function(markup) {
    if (getEntry()?.node !== 4 || !enabled() || state.storyStep !== 'result' || state.resultPage > 2) return legacy.decorateComputerDesktop(markup);
    const {apps, active} = desktopWorkspaceConfig();
    const inner = markup.slice(markup.indexOf('>')+1,markup.lastIndexOf('</div>'));
    const content = active==='chat' ? desktopFriendWindow() : active==='history' ? manuscript()+desktopAppWindow('history',desktopHistoryContent()) : inner;
    return withDocumentLabels(`<div class="computer-screen-ui is-node-four has-unified-desktop rw-workspace rw-result-workspace"><div class="desktop-page-content">${content}</div>${renderDesktopDock(apps,active)}</div>`);
  };
  switchComputerWorkspace = function(app) {
    if(getEntry()?.node===4 && enabled() && state.storyStep==='result' && state.resultPage===0 && app==='ai') {
      const r = review();
      delete r.reviewIssue;
      state.desktopViews[desktopViewKey()]='document';
      render();
      document.querySelector('.rw-review-panel h3')?.focus({preventScroll:true});
      return;
    }
    legacy.switchComputerWorkspace(app);
  };
  renderNodeFourNotebookUi = function() {
    if(!enabled() || state.notebookPage!==2)return legacy.renderNodeFourNotebookUi();
    return `<div class="notebook-paper-ui node-three-notes node-four-notes"><span class="notebook-note n3-a">最后检查记录</span><span class="notebook-note n3-b">${nodeFourIsAi()?'AI语言建议':'文档内通读'}</span><span class="notebook-note n3-c">${nodeFourIsAi()?`${Object.keys(review().decisions).length}项已处理`:`${Object.keys(review().edits).length}处实际修改`}</span><span class="notebook-note n3-d">${nodeFourOrderLabel(review().order)}</span><span class="notebook-note n3-f">${state.nodeFourReadConfirmed?'已通读确认':'发送前再读一遍'}</span><span class="notebook-note n3-h">${state.nodeFourSent?'稿件已发送':'尚未发送'}</span>${nodeFourNotebookPagination()}</div>`;
  };
  function friendMessages() {
    const r = review();
    const text = r.friendSnapshot.join('');
    if (r.friendFeedbackVersion === 2) return [
      '哎...能感受到成年人的不易了，我之前也特别不理解，自己赚钱之后也有这种舍不得的时候',
      '我感觉写的挺真实的，我之前加班去便利店的时候人很少，感觉确实只能听到冰柜的声音'
    ];
    return ['刚忙完，看完了。',text.includes('水瓶')?'水瓶那儿我停了一下。他一直拿着却没喝，我下班累的时候也干过这种事。':'看完才发现你写的是夜里还在忙的人。我以前下夜班也会去便利店坐一会儿。','你这几个人写得挺熟悉的，看着就想到以前常去的那家店了。'];
  }
  desktopFriendWindow = function() {
    if (!enabled()) return legacy.desktopFriendWindow();
    const r = review();
    const messages = friendMessages();
    const returnButton = r.friendCount >= messages.length ? '<button type="button" class="rw-return-document" data-action="workspace-document">回到文稿 ›</button>' : '';
    const markup=desktopAppWindow('chat', `<div class="editor-chat-body rw-friend-chat"><div class="editor-chat-row is-self"><span class="editor-chat-avatar is-self" aria-label="我的头像"></span><div class="rw-file-card"><div>《连接的距离》待修订版.docx<small>文档</small></div><span class="rw-word" aria-label="Word文档">W</span></div></div><p class="rw-chat-time">19:30</p><div class="rw-replies" role="log" aria-label="朋友的回复" aria-live="polite">${messages.slice(0,r.friendCount).map(text=>`<div class="editor-chat-row"><span class="editor-chat-avatar" aria-label="朋友的头像"></span><div class="editor-chat-message"><p>${escape(text)}</p></div></div>`).join('')}</div>${returnButton}</div>`);
    const typing=r.friendSent&&r.friendCount<friendMessages().length;
    return markup.replace('<strong>朋友聊天</strong>',`<strong class="rw-chat-title" role="status" aria-live="polite">${typing?'对方正在输入中...':'朋友聊天'}</strong>`);
  };
  function scheduleReplies() {
    const active = getEntry()?.node===4 && state.storyStep==='result' && state.resultPage===1 && !nodeFourIsAi() && state.activeObject==='computer' && desktopWorkspaceConfig().active==='chat' && !state.paused && !document.hidden;
    if (!active || !enabled() || !review().friendSent || review().friendCount>=friendMessages().length) {clearTimeout(replyTimer);replyTimer=null;replyKey='';return;}
    const key = `${state.currentResult}|${review().friendCount}`;
    if (replyTimer && replyKey===key) return;
    clearTimeout(replyTimer);replyKey=key;
    const r = review();
    const delay = r.friendCount === 0 ? 1800 : r.friendFeedbackVersion === 2 ? 1500 : 3200;
    replyTimer=setTimeout(()=>{replyTimer=null;if(state.paused||document.hidden)return;review().friendCount++;window.MessageSound?.play();render();requestAnimationFrame(()=>{const body=document.querySelector('.rw-friend-chat')?.closest('.desktop-app-body');if(body)body.scrollTop=body.scrollHeight;});},delay);
  }
  render = function() { legacy.render();scheduleReplies(); };
  document.addEventListener('visibilitychange', scheduleReplies);
  advanceNodeFourResult = function() {
    if (!enabled()) return legacy.advanceNodeFourResult();
    if (!nodeFourStageReady()) return;
    if (state.resultPage===0 && !nodeFourIsAi()) {
      const r = review();
      if (!r.friendSent) {
        window.MessageSound?.playEditorSend();
        r.friendSent=true;r.friendSnapshot=nodeFourParagraphs();r.friendFeedbackVersion=2;r.editing=null;
      }
    }
    legacy.advanceNodeFourResult();
  };
  handleNodeFourAction = function(action) {
    if (!action.startsWith('n4-review-')) return legacy.handleNodeFourAction(action);
    if (getEntry()?.node!==4 || state.storyStep!=='result' || state.resultPage>1 || state.activeObject!=='computer' || !enabled()) return;
    const r=review();
    const open=/^n4-review-open-(\d+)$/.exec(action), edit=/^n4-review-edit-(\d+)$/.exec(action);
    if (open && nodeFourIsAi()) { r.reviewIssue=Math.min(Number(open[1]),primaryIssueIndex());state.desktopViews[desktopViewKey()]='document'; }
    else if(['n4-review-keep','n4-review-accept'].includes(action) && nodeFourIsAi()) {
      const index = activeIssueIndex();
      r.decisions[index]=action.endsWith('accept')?'accepted':'ignored';
      TextPerception.recordJudgment(`review:${index}`,'personal','node-four-language',r.decisions[index]);
    } else if(edit && !nodeFourIsAi()) {r.editing=Math.min(2,Number(edit[1]));r.editDraft=nodeFourParagraphs()[r.editing];}
    else if(action==='n4-review-edit-save' && r.editing!==null) {
      const text=document.getElementById('rw-edit-text')?.value.trim();if(!text)return;
      r.edits[r.editing===2?'ending':r.editing]=text;
      TextPerception.recordJudgment('review:0','personal','node-four-manual-edit',text);r.editing=null;delete r.editDraft;
    } else if(action==='n4-review-edit-cancel') {r.editing=null;delete r.editDraft;}
    else if(action==='n4-review-order-keep' || action==='n4-review-order-swap') {
      if(action.endsWith('swap')) {r.order=1-r.order;const a=r.edits[0],b=r.edits[1];delete r.edits[0];delete r.edits[1];if(b!==undefined)r.edits[0]=b;if(a!==undefined)r.edits[1]=a;}r.orderConfirmed=true;
      state.nodeFourDecisions[2]=r.order===nodeFourDraftOrder()?'ignored':'accepted';
      TextPerception.reclaim('structure','node-four-order',state.nodeFourDecisions[2]);
    } else return;
    state.nodeFourReadConfirmed=false;render();
    if (['n4-review-keep', 'n4-review-accept', 'n4-review-order-keep', 'n4-review-order-swap'].includes(action)) {
      window.MascotInteraction?.confirm('wink');
    }
    if(edit) document.getElementById('rw-edit-text')?.focus();
    else if(open) document.querySelector('.rw-review-panel h3')?.focus({preventScroll:true});
    else document.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
  };
  document.addEventListener('input',event=>{if(event.target.id==='rw-edit-text'){review().editDraft=event.target.value;TextPerception.save();}});
  currentSurfaceSubtitle = function(base) {
    if(getEntry()?.node===4 && state.storyStep==='result' && enabled()) {
      if(state.resultPage===0) return nodeFourIsAi()?'比较标出的原句和改写，再决定保留哪一句。':review().friendSent?'可以继续修改文稿，或回到朋友的反馈。':'在文档里通读，需要时点击段落修改。读完后发给朋友看看。';
      if (state.resultPage === 1) {
        const waiting = review().friendCount < friendMessages().length;
        if (desktopWorkspaceConfig().active === 'document') return waiting ? '朋友的回复还没发完，可以点底栏的聊天查看。' : '可以点击段落再修改，也可以发出当前版本。';
        return waiting ? '朋友正在回复。' : '读完朋友的感受，可以回到文稿。';
      }
      if(state.resultPage===2)return '通读最终稿，确认后发送。';
    }
    if(getEntry()?.node===3 && nodeThreeSourceAvailable() && !state.nodeThreeSourceDocumentSeen && state.nodeThreeEditorOpen)return '回到文稿，核对编辑提到的描写。';
    return legacy.currentSurfaceSubtitle(base);
  };
  renderNodeThreeTrendPanel = function(route) {
    let html=legacy.renderNodeThreeTrendPanel(route);
    if(nodeThreeSourceAvailable() && !state.nodeThreeSourceDocumentSeen)html=html.replace(/(<button[^>]*data-action="desktop-document"[^>]*>)([\s\S]*?)(<\/button>)/,'$1$2<i class="desktop-unread" aria-hidden="true"></i><span class="rw-dock-label">文稿</span>$3');
    return html;
  };
  switchNodeThreeDesktop = function(action) {
    if(action==='desktop-document' && nodeThreeSourceAvailable())state.nodeThreeSourceDocumentSeen=true;
    legacy.switchNodeThreeDesktop(action);
  };
  renderNodeThreeComputerScreenUi = function() {
    let html=legacy.renderNodeThreeComputerScreenUi();
    if(state.nodeThreeSourceChecks.length===3)html=html.replace(/<mark>([\s\S]*?)<\/mark>/g,'$1').replace('核对句子来源 ›','查看核对记录 ›');
    return html;
  };
  render();
})();

;
// document-comments.js
// 文稿与工具提示分层；所有原有判断与实际材料记录继续由故事逻辑处理。
(() => {
  const original = {};
  for(const name of ['renderOutlineOrderPanel','renderNodeTwoComputerScreenUi','renderNodeTwoResultComputerUi','renderNodeThreeResultComputerUi','renderInteractionPanel','showSourceComment']) original[name]=window[name];
  const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const commentKey=()=>[state.currentEntry,state.storyStep,state.currentResult,state.resultPage].join('|');

  renderOutlineOrderPanel = function() {
    const config=DRAFT_DECISIONS.structure,saved=draftDecision('structure');
    return `<section class="computer-outline-document outline-order-panel dc-order-panel" aria-labelledby="outline-order-title">
      <header class="outline-order-header">
        <h3 id="outline-order-title" tabindex="-1">人物出场顺序</h3>
        <button class="outline-order-back" type="button" data-action="outline-order-back">← 返回大纲</button>
      </header>
      <div class="dc-order-layout">
        <section class="dc-order-suggestion" aria-labelledby="dc-order-ai-title">
          <div class="dc-order-copy">
            <h4 id="dc-order-ai-title">AI 助手 · 建议顺序</h4>
            <p>${outlinePeopleOrder(config.suggestion)}</p>
          </div>
          <button type="button" data-action="draft-order-suggestion" aria-pressed="${saved?.method==='delegated'}">直接采用 AI 安排</button>
        </section>
        <details class="dc-order-notes" ${state.outlineOrderNotesOpen ? 'open' : ''}>
          <summary><span class="dc-order-choice-prompt">查看采访笔记，自己决定</span></summary>
          <div class="outline-order-notes">${config.notes.map(note=>`<p>${note}</p>`).join('')}</div>
          <h4 id="dc-order-choice-title">代驾司机先出场，接下来写谁？</h4>
          <div class="outline-order-choices" role="group" aria-labelledby="dc-order-choice-title">
            ${Object.keys(config.options).map(value=>`<button type="button" data-action="draft-order-${value}" aria-pressed="${saved?.method==='personal'&&saved.value===value}">${value==='clerk'?'先写店员，再写外卖员':'先写外卖员，再写店员'}</button>`).join('')}
          </div>
        </details>
      </div>
    </section>`;
  };
  document.addEventListener('toggle', event => {
    const notes = event.target;
    if (!notes.matches?.('.dc-order-notes') || !notes.isConnected || !state.outlineOrderOpen ||
        Boolean(state.outlineOrderNotesOpen) === notes.open) return;
    state.outlineOrderNotesOpen = notes.open;
    const subtitle = document.querySelector('.interaction-panel .subtitle-text');
    if (subtitle) subtitle.textContent = currentSurfaceSubtitle(subtitle.textContent);
    TextPerception.save();
  }, true);
  function separateComments(markup) {
    const template=document.createElement('template');template.innerHTML=markup;
    const panels=template.content.querySelectorAll('.node-two-inline-reminder,.source-drawer.is-document-comments,.node-three-result-panel,.manual-margin-notes,.review-comments');
    for(const panel of panels) {
      const title=panel.getAttribute('aria-label')||panel.querySelector('header,strong')?.textContent||'材料批注';
      const inline=panel.matches('.node-two-inline-reminder');
      const host=panel.closest('.document-source-workspace,.node-three-result-workspace')||panel.closest('.computer-screen-ui');
      if(!host)continue;
      host.classList.add('dc-comment-host');
      const sheet=panel.closest('.node-two-document,.node-two-result-document,.node-three-result-document')||host.querySelector('.node-two-document');
      if(!sheet)continue;
      sheet.classList.add('dc-rail-host');
      sheet.querySelector(':scope > :is(article, .document-source-workspace, .node-three-result-workspace, .manual-review-workspace)')?.setAttribute('data-comment-manuscript', '');
      const closed=state.documentCommentClosed?.[commentKey()] ?? true;
      sheet.classList.toggle('dc-margin-collapsed',closed);
      const personal=panel.matches('.manual-margin-notes,.review-comments');
      const popup=document.createElement('section');
      popup.className='dc-comment-window dc-comment-rail';
      popup.hidden=closed;
      popup.setAttribute('role','complementary');popup.setAttribute('aria-label',`${personal?'我的批注':'AI助手'} · ${title}`);
      const contents=panel.cloneNode(true);contents.querySelector(':scope > header,:scope > strong')?.remove();
      if (panel.hasAttribute('data-revision-notes')) {
        sheet.classList.add('has-revision-comments');
        popup.id = 'revision-check-annotations';
        const selected = state.documentCommentSelection?.[commentKey()] ?? -1;
        contents.querySelectorAll(':scope > p').forEach((note, index) => { note.hidden = selected >= 0 && index !== selected; });
        sheet.querySelectorAll('[data-revision-note]').forEach(anchor => {
          anchor.setAttribute('aria-expanded', String(!closed && (selected < 0 || Number(anchor.dataset.revisionNote) === selected)));
        });
      }
      const sourceComments=[...contents.querySelectorAll('[data-action^="show-source-comment-"]')];
      if(sourceComments.length) {
        const selected=sourceComments.findIndex(item=>item.dataset.action===`show-source-comment-${state.documentCommentSelection?.[commentKey()]}`);
        sourceComments.forEach((item,i)=>{
          item.classList.toggle('is-active',i===selected);item.setAttribute('aria-expanded',String(i===selected));
          for(const detail of item.querySelectorAll(':scope > span'))detail.hidden=i!==selected;
        });
        for(const sound of contents.querySelectorAll('[data-door-reconstruction]'))sound.hidden=selected<0||!sourceComments[selected].textContent.includes('02:47');
      }
      popup.innerHTML=`<header class="dc-rail-header"><strong>批注</strong><span class="dc-rail-author">${personal?'我的笔记':'AI助手'}</span><button type="button" data-dc-action="comment-close" aria-label="关闭批注">×</button></header><div class="dc-comment-body" tabindex="0" aria-label="批注内容，可独立滚动">${panel.matches(".manual-margin-notes") ? "" : `<h4>${esc(title)}</h4>`}${contents.innerHTML}</div><small class="dc-scroll-hint" hidden>向下滚动查看更多</small>`;
      panel.remove();sheet.append(popup);
      const reopen=document.createElement('button');reopen.type='button';reopen.className='dc-show-comments';reopen.dataset.dcAction='comment-open';reopen.textContent='展开批注';reopen.hidden=!closed;sheet.querySelector(':scope > header').append(reopen);
      if(inline) {
        const highlight=host.querySelector('.is-ai-flavored .text-highlight');
        if(highlight) {
          const anchor=document.createElement('button');anchor.type='button';anchor.className='dc-highlight-anchor';anchor.dataset.dcAction='comment-open';anchor.textContent=highlight.textContent;anchor.setAttribute('aria-label','查看AI助手对此段的批注');highlight.replaceWith(anchor);
        }
      }
    }
    return template.innerHTML;
  }
  for(const name of ['renderNodeTwoComputerScreenUi','renderNodeTwoResultComputerUi','renderNodeThreeResultComputerUi'])window[name]=function(...args){state.activeSourceComment=state.documentCommentSelection?.[commentKey()]??-1;return separateComments(original[name](...args));};
  showSourceComment = function(index) {
    if(!Number.isInteger(index)||index<0)return;
    state.documentCommentClosed||={};state.documentCommentClosed[commentKey()]=false;
    state.documentCommentSelection||={};state.documentCommentSelection[commentKey()]=index;
    original.showSourceComment(index);
  };
  renderInteractionPanel = function() {
    const html=original.renderInteractionPanel();
    if(state.currentEntry!=='NODE-3P1'||state.storyStep!=='explore'||state.activeObject!=='computer'||!nodeThreeSourceAvailable())return html;
    const template=document.createElement('template');template.innerHTML=html;
    const panel=template.content.querySelector('.interaction-panel');
    const context=panel.querySelector('.subtitle-context');
    if(context && /核对|核查|回到文/.test(context.textContent))context.remove();
    const count=state.nodeThreeSourceChecks.length,ready=count===3;
    const allViewed=availableObjectKeys().every(key=>state.visitedObjects.includes(key));
    const button=document.createElement('button');button.type='button';button.className='subtitle-advance-zone dc-source-continue';button.dataset.dcAction='source-continue';button.disabled=!ready;
    button.innerHTML=`<span>${ready?allViewed?'核查完成，继续 ›':'核查完成，返回书房 ›':`回到文稿核查后继续 · ${count}/3`}</span>`;
    panel.append(button);return template.innerHTML;
  };
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-dc-action]');
    if(!button||state.paused||state.blindTransitioning)return;
    const action=button.dataset.dcAction;
    if (action === 'revision-note') {
      const workspace = button.closest('.manual-review-workspace');
      if (!workspace || readingBlocked()) return;
      const offset = workspace.scrollTop;
      const index = Number(button.dataset.revisionNote);
      state.documentCommentSelection[commentKey()] = index;
      state.documentCommentClosed[commentKey()] = false;
      render();
      const updated = document.querySelector('.has-revision-comments .manual-review-workspace');
      if (updated) {
        updated.scrollTop = offset;
        updated.querySelector(`[data-revision-note="${index}"]`)?.focus({ preventScroll:true });
      }
      return;
    }
    if(action==='source-continue') {
      if(state.currentEntry!=='NODE-3P1'||state.storyStep!=='explore'||state.nodeThreeSourceChecks.length!==3||!nodeThreeSourceAvailable())return;
      TextPerception.reclaim('details','node-three-source-check','checked-all-sources');
      state.nodeThreeSourcePopupOpen=false;
      exitObjectPlane(availableObjectKeys().every(key=>state.visitedObjects.includes(key)));return;
    }
    if(action==='comment-open'||action==='comment-close') {
      if (action === 'comment-open' && button.closest('.has-revision-comments')) delete state.documentCommentSelection[commentKey()];
      state.documentCommentClosed||={};state.documentCommentClosed[commentKey()]=action==='comment-close';render();
      document.querySelector(action==='comment-close'?'.dc-show-comments':'.dc-rail-header button')?.focus({preventScroll:true});
    }
  });
  function syncInlineConnector() {
    document.querySelectorAll('.dc-inline-connector').forEach(el=>el.remove());
    const anchor=document.querySelector('.dc-highlight-anchor'),host=anchor?.closest('.computer-screen-ui');
    const popup=host?.querySelector('.dc-comment-window:not([hidden])');
    if(!anchor||!host||!popup)return;
    const h=host.getBoundingClientRect(),a=anchor.getBoundingClientRect(),b=popup.getBoundingClientRect();
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('dc-inline-connector');svg.setAttribute('viewBox',`0 0 ${h.width} ${h.height}`);svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    const x=a.right-h.left,y=a.bottom-h.top-1,endX=b.left-h.left,endY=b.top-h.top+60;
    path.setAttribute('d',`M ${x} ${y} H ${endX-12} V ${endY} H ${endX}`);svg.append(path);host.append(svg);
  }
  const renderWithReview=render;
  function syncScrollHint(){
    for(const body of document.querySelectorAll('.dc-comment-body')){
      const hint=body.parentElement.querySelector('.dc-scroll-hint');if(!hint)continue;
      const overflow=body.scrollHeight>body.clientHeight+2;hint.hidden=!overflow;
      hint.textContent=body.scrollTop+body.clientHeight>=body.scrollHeight-3?'已显示全部批注':'向下滚动查看更多';
    }
  }
  render=function(){renderWithReview();window.requestAnimationFrame(()=>{syncInlineConnector();syncScrollHint();});};
  document.addEventListener('scroll',event=>{
    if(event.target.matches?.('.dc-comment-body,[data-comment-manuscript]'))window.requestAnimationFrame(()=>{syncInlineConnector();syncSourceConnector();syncScrollHint();});
  },true);
  window.addEventListener('resize',syncInlineConnector);
  window.addEventListener('resize',syncScrollHint);
  render();
})();

;