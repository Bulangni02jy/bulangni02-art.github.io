function nodeFourDraftOrder() { return state.draftDecisions?.structure?.value === 'clerk' ? 0 : 1; }
function nodeFourOrder() { return state.nodeFourDecisions[2] === 'accepted' ? 1 - nodeFourDraftOrder() : nodeFourDraftOrder(); }
function nodeFourOrderLabel(order) { return order === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班'; }
// 前三次选择确定结尾初稿；节点四保留独立的版本与朋友反馈决定。
// 最终文稿、回执和回顾共同读取实际采用的版本，不覆盖此前的选择记录。
const STORY_ENDINGS = {
  '1A-2A-3A': { theme: '未打开的水瓶', parts: ['自动门合上以后，代驾司机仍在门口等待接单。', '手机屏幕亮起，又很快暗下去。', '水瓶一直握在手里，瓶盖始终没有打开。'], order: [0, 1, 2] },
  '1A-2A-3B': { theme: '回到能够确认的司机与动作', parts: ['代驾司机在便利店门口等待接单。', '手机屏幕亮起，又很快暗下去。', '他手里的水瓶始终没有打开。'], order: [0, 2, 1] },
  '1A-2B-3A': { theme: '城市夜间的临时连接', parts: ['代驾司机在便利店自动门旁短暂停留。', '手机屏幕亮起，又很快暗下去。', '水瓶一直握在手里，瓶盖没有打开。'], order: [0, 1, 2] },
  '1A-2B-3B': { theme: '停在一个具体的人身上', parts: ['自动门合上以后，司机仍蹲在门口台阶上。', '手机屏幕亮起，又很快暗下去。', '他手里的水瓶没有打开。'], order: [0, 1, 2] },
  '1B-2A-3A': { theme: '短暂连接', parts: ['凌晨三点，便利店的自动门一次次打开又合上。', '手机屏幕亮起，又很快暗下去。', '司机握着未打开的水瓶。'], order: [0, 2, 1] },
  '1B-2A-3B': { theme: '门外看手机的司机', parts: ['自动门合上以后，司机仍在门外。', '他看着手机屏幕；屏幕亮起，又很快暗下去。', '手里的水瓶依旧没有打开。'], order: [0, 1, 2] },
  '1B-2B-3A': { theme: '水瓶与夜班结束前的安静', parts: ['便利店的自动门合上了。', '手机屏幕暗了下去。', '司机握着没有打开的水瓶，冰柜仍在低鸣。'], order: [0, 2, 1] },
  '1B-2B-3B': { theme: '自动门合上之后的短暂安静', parts: ['自动门合上以后，司机仍在门口等待接单。', '手机屏幕暗了下去。', '水瓶没有打开，冰柜的低鸣从身后传来。'], order: [0, 1, 2] }
};
function storyEnding() {
  const key = [1, 2, 3].map(i => `${i}${state.selections[i]}`).join('-');
  const ending = STORY_ENDINGS[key] || STORY_ENDINGS['1A-2A-3A'];
  return { ...ending, text: ending.order.map(i => ending.parts[i]).join('') };
}
function nodeFourChangeSummary() {
  const language = [0, 1].filter(i => state.nodeFourDecisions[i] === 'accepted').length;
  const languageSummary = nodeFourIsAi()
    ? `${language} 处重复表达已合并；1 条无来源的心理判断未采用（来源提示，不计为你的选择）`
    : [0, 1, 2].map(i => `片段${i + 1}：${state.nodeFourDecisions[i] ? `选用版本${state.nodeFourDecisions[i] === 'accepted' ? 2 : 1}` : '尚未选择'}`).join('；');
  const firstFeedback = state.nodeFourFeedback[0] === 'accepted' ? '你采用朋友的句式建议，改用简短版本。' : state.nodeFourFeedback[0] === 'ignored' ? '你忽略朋友的句式建议，保留通读时选定的版本。' : !nodeFourIsAi() && state.nodeFourDecisions[0] === 'accepted' ? '当前句式已符合朋友的建议，无需重复修改。' : '';
  const endingFeedback = !nodeFourIsAi() && state.nodeFourFeedback[1] === 'accepted' ? '你采用朋友的结尾建议，将手机细节移至前段，让结尾停在水瓶上。' : !nodeFourIsAi() && state.nodeFourFeedback[1] === 'ignored' ? '你忽略朋友的结尾建议，保留上一节点选定的结尾。' : '结尾沿用上一节点的版本。';
  return `${languageSummary}；前段顺序：${nodeFourOrder() === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班'}。${firstFeedback}${endingFeedback}`;
}
function nodeFourEnding() {
  const ending = storyEnding();
  if (nodeFourIsAi() || state.nodeFourFeedback[1] !== 'accepted') return ending;
  const retained = ending.order.map(i => ending.parts[i]).filter(part => !part.includes('手机'));
  const ordered = [...retained.filter(part => !part.includes('水瓶')), ...retained.filter(part => part.includes('水瓶'))];
  return { ...ending, theme: `${ending.theme} · 最后停在水瓶`, text: ordered.join('') };
}
// 右侧版本速览只概括已记录的决定，不推测尚未完成的选择。
function nodeFourFinalChoices() {
  const decisions = state.nodeFourDecisions;
  let language;
  if (nodeFourIsAi()) {
    language = [0, 1].map((index) => {
      const label = index === 0 ? '店员句' : '电量句';
      return !decisions[index] ? `${label}未确认` : decisions[index] === 'accepted' ? `${label}合并重复表达` : `${label}保留原文`;
    }).join('；') + '。';
  } else {
    const clerk = !decisions[0] && state.nodeFourFeedback[0] !== 'accepted' ? '店员句未确认' : nodeFourReviewText(0) === NODE_FOUR_MANUAL_VERSIONS[0][1] ? '店员句采用简短表达' : '店员句保留原句式';
    const rider = !decisions[1] ? '外卖员句未确认' : nodeFourReviewText(1) === NODE_FOUR_MANUAL_VERSIONS[1][1] ? '外卖员句先交代人物' : '外卖员句保留原句式';
    language = `${clerk}；${rider}。`;
  }
  const order = !decisions[2] ? '人物顺序尚未确认。' : nodeFourOrder() === 0 ? '店员交班 → 外卖员查看电量' : '外卖员查看电量 → 店员交班';
  const ending = nodeFourIsAi() ? '保留此前选定的结尾。' : state.nodeFourFeedback[1] === 'accepted' ? '采纳朋友建议，手机细节前移，结尾停在水瓶。' : state.nodeFourFeedback[1] === 'ignored' ? '保留原结尾，未采用朋友的调整建议。' : '结尾调整尚未确认。';
  return [language, order, ending];
}
const NODE_FOUR_MANUAL_VERSIONS = [
  ['交班时，夜班店员压低了声音。', '夜班店员压低声音交班。'],
  ['外卖员进门休息，先看了一眼手机电量。', '进门休息的外卖员先看了一眼手机电量。']
];
function nodeFourReviewText(index) {
  if (nodeFourIsAi()) return state.nodeFourDecisions[index] === 'accepted' ? NODE_FOUR_ISSUES[index].proposed : NODE_FOUR_ISSUES[index].original;
  const selected = index === 0 && state.nodeFourFeedback[0] === 'accepted' ? 1 : state.nodeFourDecisions[index] === 'accepted' ? 1 : 0;
  return NODE_FOUR_MANUAL_VERSIONS[index][selected];
}
const NODE_FOUR_ISSUES = [
  { kind: '语言', title: '合并交班句里的重复表达', original: '夜班店员压低声音，低声交班。', proposed: '夜班店员压低声音交班。', detail: '“压低声音”和“低声”意思重复，可以合并；交班动作保持不变。' },
  { kind: '重复', title: '保留一次查看电量的动作', original: '进门休息的外卖员先看了一眼手机电量，查看剩余电量。', proposed: '进门休息的外卖员先看了一眼手机电量。', detail: '两次表述指向同一个查看电量的动作，可以保留一次。' },
  { kind: '结构', title: '调整前段两个人物的顺序', original: '外卖员查看电量 → 店员交班 → 司机结尾', proposed: '店员交班 → 外卖员查看电量 → 司机结尾', detail: '可以先写店员交班，再写进门的外卖员；也可以维持现有顺序。只调整前段，结尾保留此前版本。' },

  { kind: '来源提示', title: 'AI改写中的心理解释缺少依据', original: '他在台阶上等待下一笔订单。', proposed: '他因孤独而留在台阶上。', detail: '录音只确认他在等待接单，没有确认“孤独”是停留的原因。此处保留原文，提示无需操作。', unsupported: true }
];

function nodeFourIsAi() { return state.selections[4] === 'A'; }
function nodeFourStageReady() {
  if (state.resultPage === 0) return [0, 1, 2].every(i => Boolean(state.nodeFourDecisions[i]));
  if (state.resultPage === 1) return nodeFourIsAi() || ((state.nodeFourDecisions[0] === 'accepted' || Boolean(state.nodeFourFeedback[0])) && Boolean(state.nodeFourFeedback[1]));
  if (state.resultPage === 2) return false; // 发送由正文界面中的明确按钮触发。
  return state.nodeFourSent;
}
function nodeFourReadingCopy() {
  return [
    nodeFourIsAi() ? '对照原文，决定是否接受AI的语言与结构建议。缺少采访依据的心理解释不写入稿件。' : '比较店员交班、外卖员看电量的句式与前段顺序，选出要保留的版本。',
    nodeFourIsAi() ? '本轮建议已处理。通读最终版本，确认想留下的表达。' : '朋友发来两条意见，你可以采用，也可以保留当前版本。',
    state.nodeFourReadConfirmed ? '关键段落已确认，可以发送给责任编辑；需要时也可取消确认再读。' : '请通读店员、外卖员与司机的关键段落，确认本轮修改后发送。',
    nodeFourIsAi() ? '稿件已发送给编辑，本次审校中的修改与保留决定已记录。' : '稿件已在截稿前半小时发送，本次版本选择与反馈处理已记录。'
  ][state.resultPage];
}
function nodeFourParagraphs() {
  const person = nodeFourReviewText(0);
  const sound = nodeFourReviewText(1);
  const body = nodeFourOrder() === 0 ? [person, sound] : [sound, person];
  const movedPhone = !nodeFourIsAi() && state.nodeFourFeedback[1] === 'accepted' ? storyEnding().parts.filter(part => part.includes('手机')) : [];
  return [...body, ...movedPhone, nodeFourEnding().text];
}
function nodeFourManuscript() {
  const paragraphs = nodeFourParagraphs();
  return `<article class="n4-manuscript" aria-label="待审校的关键文稿节选"><header><strong>《连接的距离》</strong><small>关键节选 · 最后检查</small></header>${paragraphs.map((p, i) => `<p class="${i === paragraphs.length - 1 ? 'n4-ending' : ''}">${p}</p>`).join('')}</article>`;
}
function nodeFourPreparationMemo() {
  return `<div class="n4-preparation-memo">
    <h3>发送前准备</h3>
    <ol><li>查看文稿节选</li><li>翻看笔记与来源</li><li>最终检查</li></ol>
  </div>`;
}
function nodeFourToolNav() {
  return `<nav class="n4-object-nav" aria-label="审校材料"><button data-action="n4-object-computer" type="button" ${state.activeObject === 'computer' ? 'aria-current="true"' : ''}>文稿</button><button data-action="n4-object-notebook" type="button" ${state.activeObject === 'notebook' ? 'aria-current="true"' : ''}>笔记与审校记录</button></nav>`;
}
function renderNodeFourComputerUi() {
  const result = state.storyStep === 'result';
  const page = result ? state.resultPage : -1;
  let body;
  if (page === -1) {
    body = nodeFourManuscript();
  } else if (page === 0) {
    body = nodeFourIsAi() ? renderNodeFourAiReview() : renderNodeFourManualReview();
  } else if (page === 1) {
    body = nodeFourManuscript();
  } else if (page === 2) {
    body = `<div class="n4-final-layout">${nodeFourManuscript()}<section class="n4-send-panel" aria-label="发送前确认"><header>发送给编辑</header><dl><dt>收件人</dt><dd>责任编辑</dd><dt>稿件</dt><dd>《连接的距离》· 最终稿</dd></dl><p>请通读左侧关键节选，确认本次修改无误后发送。</p><button class="n4-read-confirm" data-action="n4-confirm-read" type="button" aria-pressed="${state.nodeFourReadConfirmed}">${state.nodeFourReadConfirmed ? '✓ 关键节选已确认' : '我已通读并确认关键节选'}</button><button class="n4-send-button" data-action="n4-send" type="button" ${state.nodeFourReadConfirmed ? '' : 'disabled'}>发送稿件 <span aria-hidden="true">↗</span></button><small>确认后点击发送。</small></section></div>`;
  } else {
    body = `<section class="n4-mail-receipt" aria-label="稿件发送回执"><div class="n4-receipt-symbol" aria-hidden="true">✓</div><header><small>发件箱</small><h3>稿件已发送</h3></header><dl><dt>主题</dt><dd>《连接的距离》· 最终稿</dd><dt>收件人</dt><dd>责任编辑</dd><dt>发送时间</dt><dd>${nodeFourIsAi() ? (state.sceneTime === 'evening' ? '第五天 18:30' : '第五天 15:30') : '第五天 21:30 · 距截稿30分钟'}</dd></dl><div class="n4-receipt-summary"><b>本次修改记录</b><p>${nodeFourChangeSummary()}</p><p>以上关键节选已由作者通读并确认。</p></div><button data-action="n4-object-notebook" type="button">查看纸面记录</button></section>`;
  }
  return `<div class="computer-screen-ui is-node-four" data-computer-ui-state="node4-${page}"><section class="n4-surface n4-stage-${page}">${body}</section></div>`;
}
function renderNodeFourAiReview() {
  const index = Math.max(0, Math.min(state.nodeFourActiveIssue, 3));
  const issue = NODE_FOUR_ISSUES[index];
  const decision = state.nodeFourDecisions[index];
  const label = issue.unsupported ? '来源提示 · 不计入待处理项' : decision === 'accepted' ? '已接受' : decision === 'verified' ? '已核对并保留' : decision ? '已保留原文' : '待处理';
  const original = issue.unsupported ? storyEnding().parts[0] : index === 2 ? nodeFourOrderLabel(nodeFourDraftOrder()) + ' → 司机结尾' : issue.original;
  const proposed = index === 2 ? nodeFourOrderLabel(1 - nodeFourDraftOrder()) + ' → 司机结尾' : issue.proposed;
  const detail = issue.unsupported ? '采访记录没有确认司机停留是因为“孤独”。AI将现场动作解释成了心理原因，此处保留此前写下的司机段落。' : issue.detail;
  const actions = issue.unsupported || decision ? '' : `<button data-action="n4-accept-${index}" type="button">接受修改</button><button data-action="n4-ignore-${index}" type="button">忽略建议</button>`;
  const count = [0, 1, 2].filter(i => state.nodeFourDecisions[i]).length;
  return `<div class="n4-review-layout">${nodeFourManuscript()}<section class="n4-review-console is-ai" aria-label="AI审校建议"><header><strong>AI审校建议</strong><small>自动改写关闭 · 由你确认</small></header><nav class="n4-issue-tabs" aria-label="审校建议与来源提示">${NODE_FOUR_ISSUES.map((item, i) => `<button class="kind-${i} ${index === i ? 'is-selected' : ''}" data-action="n4-issue-${i}" type="button" aria-pressed="${index === i}">${item.unsupported ? '来源提示' : `${i + 1} ${item.kind}`}<span>${item.unsupported ? 'ⓘ' : state.nodeFourDecisions[i] ? '✓' : '·'}</span></button>`).join('')}</nav><div class="n4-issue-detail"><h4>${issue.unsupported ? 'AI改写中的心理解释缺少依据' : issue.title}</h4><dl><dt>原文 / 当前顺序</dt><dd>${original}</dd><dt>${issue.unsupported ? 'AI曾提出的改写' : '建议'}</dt><dd>${proposed}</dd></dl><p>${detail}</p></div><footer class="n4-issue-actions"><span role="status">${label}</span>${actions}</footer><p class="n4-progress">已处理 ${count} / 3 · 来源提示无需操作</p></section></div>`;
}
function renderNodeFourManualReview() {
  const order = nodeFourDraftOrder();
  const current = nodeFourReviewText(order) + nodeFourReviewText(1 - order);
  const reversed = nodeFourReviewText(1 - order) + nodeFourReviewText(order);
  const versions = [...NODE_FOUR_MANUAL_VERSIONS, [current, reversed]];
  return `<section class="n4-manual-sheet" aria-label="自行通读与版本比较"><header><small>《连接的距离》 · 通读笔记</small><h3>纸面通读与修订</h3><p>比较下面的写法，选出你想放进稿子里的版本。</p></header><div class="n4-manual-entries">${versions.map((pair, i) => `<article><aside><b>片段 ${i + 1}</b></aside><div><div class="n4-version-pair">${pair.map((text, v) => `<section><h4>版本${v + 1}</h4><p>${text}</p></section>`).join('')}</div><footer>${[0, 1].map(v => `<button data-action="n4-${v === 0 ? 'ignore' : 'accept'}-${i}" type="button" aria-pressed="${state.nodeFourDecisions[i] === (v === 0 ? 'ignored' : 'accepted')}">选用版本${v + 1}</button>`).join('')}<strong role="status">${state.nodeFourDecisions[i] ? `已选版本${state.nodeFourDecisions[i] === 'accepted' ? 2 : 1}` : ''}</strong></footer></div></article>`).join('')}<section class="n4-paper-ending"><b>此前写下的结尾</b><p>${nodeFourEnding().text}</p></section></div><footer class="n4-progress">已选择 ${[0, 1, 2].filter(i => state.nodeFourDecisions[i]).length} / 3 · 可以重新选择</footer></section>`;
}
function renderNodeFourFriendFeedback() {
  const firstMatches = state.nodeFourDecisions[0] === 'accepted';
  const buttons = (i, acceptLabel, ignoreLabel) => `<footer class="n4-feedback-actions"><button data-action="n4-feedback-accept-${i}" type="button" aria-pressed="${state.nodeFourFeedback[i] === 'accepted'}">${acceptLabel}</button><button data-action="n4-feedback-ignore-${i}" type="button" aria-pressed="${state.nodeFourFeedback[i] === 'ignored'}">${ignoreLabel}</button>${state.nodeFourFeedback[i] ? `<span role="status">${state.nodeFourFeedback[i] === 'accepted' ? '已按建议处理' : '已保留当前版本'}</span>` : ''}</footer>`;
  return `<section class="n4-friend-feedback" aria-label="朋友反馈"><header><strong>朋友的回复</strong><span>阅读感受 · 由你决定</span></header><article><b>交班那句我更喜欢“夜班店员压低声音交班”，先看到人，再看到动作，读起来更紧凑。</b><p>通读时选定的句子：${NODE_FOUR_MANUAL_VERSIONS[0][firstMatches ? 1 : 0]}</p>${firstMatches ? '<span>当前版本已符合这条建议，无需重复修改。</span>' : buttons(0, '按建议修改', '忽略建议，保留当前版本')}</article><article><b>手机和水瓶两个细节都留在最后，结尾有些满。我更想停在水瓶上。</b><p>可以把手机细节移到前段，保留水瓶作为最后的画面；也可以维持此前选定的结尾。</p><div class="n4-feedback-preview"><small>当前结尾</small><p>${nodeFourEnding().text}</p></div>${buttons(1, '按建议精简', '忽略建议，保留当前结尾')}</article></section>`;
}

function renderNodeFourNotebookUi() {
  if (state.selections[2] === 'B' && state.notebookPage === 3) return renderPhotoNotebookUi();
  if (state.notebookPage < 2) {
    const inherited = renderNodeThreeNotebookUi(state.storyStep === 'result');
    return inherited.replace(/<nav class="notebook-pagination"[\s\S]*?<\/nav>/, nodeFourNotebookPagination());
  }
  const phraseRecord = !state.nodeFourDecisions[0] ? '句式：待选择' : nodeFourIsAi() ? `句式：${state.nodeFourDecisions[0] === 'accepted' ? '已修改' : '保留原文'}` : `句式：版本${state.nodeFourFeedback[0] === 'accepted' || state.nodeFourDecisions[0] === 'accepted' ? 2 : 1}`;
  const records = [['n3-a', '关键节选最后检查'], ['n3-b', '人物、时间、来源'], ['n3-c', phraseRecord], ['n3-d', `前段顺序：${!state.nodeFourDecisions[2] ? '待选择' : nodeFourOrder() === 0 ? '店员、外卖员' : '外卖员、店员'}`], ['n3-e', '最终检查'], ['n3-f', state.nodeFourReadConfirmed ? '关键节选已确认' : '再读一遍节选'], ['n3-g', state.nodeFourFeedback[1] === 'accepted' ? '结尾：精简至水瓶' : '结尾：保留此前版本'], ['n3-h', state.nodeFourSent ? '稿件已发出 ✓' : '确认之后再发送']];
  return `<div class="notebook-paper-ui node-three-notes node-four-notes" data-notebook-page="2">${records.map(([className, text]) => `<span class="notebook-note ${className}">${text}</span>`).join('')}${nodeFourNotebookPagination()}</div>`;
}
function nodeFourNotebookPagination() {
  if (state.selections[2] === 'B') return photoNotebookPagination();
  const page = state.notebookPage;
  return `<nav class="notebook-pagination" aria-label="笔记本翻页"><button data-action="n4-notebook-${page - 1}" type="button" ${page === 0 ? 'disabled' : ''}>‹ ${page === 2 ? '结尾记录' : '现场随记'}</button><span>${page + 1} / 3</span><button data-action="n4-notebook-${page + 1}" type="button" ${page === 2 ? 'disabled' : ''}>${page === 0 ? '结尾记录' : '审校记录'} ›</button></nav>`;
}
function turnNodeFourNotebook(page) {
  if (getEntry()?.node !== 4 || state.activeObject !== 'notebook' || !Number.isInteger(page) || page < 0 || page > 2) return;
  if (page === state.notebookPage) return;
  state.notebookPage = page;
  render();
  window.MessageSound?.playNotebookPageTurn();
}
function advanceNodeFourResult() {
  if (!nodeFourStageReady()) return;
  if (state.resultPage === 3) {
    state.activeObject = ''; state.pendingResultExit = true;
    render();
    if (!state.backgroundTransitioning) completeResult();
    return;
  }
  state.resultPage += state.resultPage === 0 && nodeFourIsAi() ? 2 : 1; state.activeObject = 'computer';
  if (state.resultPage === 1) state.desktopViews[desktopViewKey()] = 'chat';
  render(); focusReading();
}
function handleNodeFourAction(action) {
  if (getEntry()?.node !== 4 || !['explore', 'result'].includes(state.storyStep)) return;
  const isResult = state.storyStep === 'result';
  const match = /^n4-(issue|accept|ignore|notebook)-(\d+)$/.exec(action);
  if (action === 'n4-object-computer' || action === 'n4-object-notebook') {
    if (!isResult) return;
    state.activeObject = action.endsWith('computer') ? 'computer' : 'notebook';
  } else if (match) {
    const [, kind, rawIndex] = match; const index = Number(rawIndex);
    if (kind === 'notebook') { turnNodeFourNotebook(index); return; }
    if (!isResult || state.activeObject !== 'computer') return;
    if (['issue', 'accept', 'ignore'].includes(kind)) {
      if (state.resultPage !== 0 || index >= (nodeFourIsAi() ? 4 : 3)) return;
      const item = NODE_FOUR_ISSUES[index];
      if (kind === 'issue') state.nodeFourActiveIssue = index;
      else if (!item.unsupported && (nodeFourIsAi() ? !state.nodeFourDecisions[index] : true)) {
        if (kind === 'accept' && !item.unsupported && !item.source) state.nodeFourDecisions[index] = 'accepted';
        else if (kind === 'ignore' && !item.source) state.nodeFourDecisions[index] = 'ignored';
        if (state.nodeFourDecisions[index]) {
          TextPerception.recordJudgment(`review:${index}`, 'personal', 'node-four-version', state.nodeFourDecisions[index]);
          if (index === 2) TextPerception.reclaim('structure', 'node-four-order', state.nodeFourDecisions[index]);
        }
      }
    }
  } else if (/^n4-feedback-(accept|ignore)-[01]$/.test(action)) {
    if (!isResult || nodeFourIsAi() || state.resultPage !== 1 || state.activeObject !== 'computer') return;
    const index = Number(action.slice(-1));
    if (index === 0 && state.nodeFourDecisions[0] === 'accepted') return;
    state.nodeFourFeedback[index] = action.includes('-accept-') ? 'accepted' : 'ignored';
    TextPerception.recordJudgment(`feedback:${index}`, 'personal', 'node-four-feedback', state.nodeFourFeedback[index]);
  } else if (action === 'n4-confirm-read') {
    if (!isResult || state.resultPage !== 2 || state.activeObject !== 'computer') return;
    state.nodeFourReadConfirmed = !state.nodeFourReadConfirmed;
  } else if (action === 'n4-send') {
    if (!isResult || state.resultPage !== 2 || !state.nodeFourReadConfirmed || state.activeObject !== 'computer') return;
    state.nodeFourSent = true; state.resultPage = 3;
  } else return;
  render();
  window.requestAnimationFrame(() => {
    const next = document.querySelector(`[data-action="${action}"]`) || document.querySelector('.n4-issue-tabs .is-selected') || document.querySelector('.subtitle-advance-zone:not(:disabled)');
    next?.focus({ preventScroll: true });
  });
}
