// 电脑应用统一入口；正文相关的核对工具仍与稿件并排显示。
const DESKTOP_ICONS = {
  document: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  memo: '<path d="M6 3h12a2 2 0 0 1 2 2v11l-5 5H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M20 16h-5v5M8 8h8M8 12h8"/>',
  chat: '<path d="M20 11a8 7 0 0 1-8 7H8l-5 3 1-6a7 7 0 0 1-1-4 8 7 0 0 1 17 0Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',
  ai: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  materials: '<path d="M3 7V5h6l2 2h10v13H3V7Z"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/>'
};
const DESKTOP_LABELS = {document:'文档',memo:'备忘录',chat:'朋友聊天',ai:'AI辅助写作',materials:'采访材料',history:'修改记录'};
function desktopViewKey() { return [state.currentEntry,state.storyStep,state.currentResult,state.resultPage,state.computerUiState].join('|'); }
function renderDesktopDock(apps, active) {
  return `<nav class="story-desktop-taskbar unified-taskbar" aria-label="电脑应用">${apps.map(key => `<button type="button" class="desktop-app ${active === key ? 'is-active' : ''}" data-action="workspace-${key}" aria-label="${DESKTOP_LABELS[key]}" title="${DESKTOP_LABELS[key]}" aria-pressed="${active === key}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DESKTOP_ICONS[key]}</svg>${key === 'memo' ? '<span class="desktop-app-label">备忘录</span>' : ''}${key === 'chat' && !state.desktopRead[`${state.currentEntry}-chat`] ? '<i class="desktop-unread" aria-hidden="true"></i>' : ''}</button>`).join('')}</nav>`;
}
function desktopDraftPreview() {
  if (getEntry().node === 4) return nodeFourManuscript();
  const text = getEntry().node === 3 ? storyEnding().text : getEntry().node === 1 ? '' : state.selections[1] === 'A' ? '凌晨的便利店门口，代驾司机暂时停下，等待下一笔订单。<br><br>自动门反复开合。他蹲在台阶上，手机屏幕亮起，又很快暗下去。' : '自动门合上以后，代驾司机仍蹲在门口台阶上。水瓶一直握在手里，瓶盖没有打开。';
  return `<article class="desktop-draft-preview"><header>《连接的距离》</header><p>${text || '<span class="text-caret" aria-hidden="true"></span>'}</p></article>`;
}
function desktopAppWindow(app, body, title = DESKTOP_LABELS[app]) {
  const memo = app === 'memo';
  const dragHandle = memo ? ' class="window-drag-handle" data-drag-window="preparation-memo"' : '';
  return `<section class="desktop-app-window${memo ? ' draggable-window' : ''}" data-desktop-app="${app}" role="dialog" aria-modal="false" aria-label="${title}"><header${dragHandle}><strong>${title}</strong><button type="button" data-action="workspace-document" aria-label="关闭${title}">×</button></header><div class="desktop-app-body">${body}</div></section>`;
}
function desktopHistoryContent() {
  if (getEntry().node === 4) return `<p>${nodeFourChangeSummary()}</p><h4>当前结尾</h4><p>${nodeFourEnding().text}</p><button type="button" data-action="n4-object-notebook">查看纸面记录</button>`;
  const result = getResult();
  const draft = resultDraftScope();
  const draftSummary = draft ? draftDecisionSummary(draft) : '';
  if (draftSummary) return `<p>${draftSummary}</p>`;
  const summary = !result ? '文稿尚未开始修改。' : state.resultPage < 3 ? '本阶段尚在处理，完成后可查看本次修改记录。' : getEntry().node === 3 ? nodeThreeResultReadingCopy(result, 'achievement') : result.achievement;
  const savedStatus = getEntry().node === 2 && state.currentResult === 'R-1B2B' && state.resultPage === 3 ? '<p class="desktop-save-status" role="status">本轮修改已保存</p>' : '';
  const timing = getEntry().node === 3 && state.nodeThreeChoiceTiming ? `<p>选择用时：${Math.ceil(state.nodeThreeChoiceTiming.elapsedMs / 1000)} 秒${state.nodeThreeChoiceTiming.timedOut ? ' · 已收到倒计时提醒' : ''}</p>` : '';
  return `${savedStatus}<p>${summary}</p>${getEntry().node === 3 ? `<p>结尾落点：${storyEnding().theme}</p>` : ''}${timing}`;
}
function desktopFriendWindow() {
  return desktopAppWindow('chat', `<div class="editor-chat-body"><div class="editor-chat-row is-self"><span class="editor-chat-avatar is-self" role="img" aria-label="我的头像"></span><div class="editor-chat-message is-self"><small>我</small><p>我把稿子发给你了，你读读看，有什么想法？</p></div></div><div class="editor-chat-row"><span class="editor-chat-avatar" role="img" aria-label="朋友的头像"></span><div class="desktop-friend-bubble">${renderNodeFourFriendFeedback()}</div></div></div>`);
}

function withDocumentLabels(markup) {
  const startOfContent = markup.indexOf('>') + 1;
  const reviewing = getEntry().node === 4 || state.nodeThreeSourcePopupOpen;
  const labels = `<div class="document-menu-labels" aria-hidden="true">
    <strong>文档</strong>
    <span class="${reviewing ? '' : 'is-current'}">开始</span>
    <span>页面</span>
    <span class="${reviewing ? 'is-current' : ''}">审阅</span>
  </div>`;
  return markup.slice(0, startOfContent) + labels + markup.slice(startOfContent);
}

function decorateComputerDesktop(markup) {
  const node = getEntry().node;
  if ((node === 2 && state.storyStep !== 'result' && state.currentEntry === 'NODE-2A') || (node === 3 && state.storyStep === 'explore')) return withDocumentLabels(markup);
  const {tool, apps, active, result, page} = desktopWorkspaceConfig();
  let inner = markup.slice(markup.indexOf('>')+1, markup.lastIndexOf('</div>'));
  const editTrail = inner.match(/<section class="completed-edit-trail"[\s\S]*?<\/section>/)?.[0] || '';
  if (editTrail) inner = inner.replace(editTrail, '');
  let content;
  if (active === 'history') content = `${desktopDraftPreview()}${desktopAppWindow('history',desktopHistoryContent()+editTrail)}`;
  else if (active === 'chat') content = `${desktopDraftPreview()}${desktopFriendWindow()}`;
  else if (active === 'memo') content = inner + desktopAppWindow('memo', nodeFourPreparationMemo());
  else if (tool && active === tool) {
    const title = usesDriverSceneContext() ? DESKTOP_LABELS.ai : DESKTOP_LABELS[tool];
    content = `${desktopDraftPreview()}${desktopAppWindow(tool,inner,title)}`;
  }
  else if (tool) content = desktopDraftPreview();
  else if (node === 4 && result && page === 0 && active === 'document' && nodeFourIsAi()) content = nodeFourManuscript();
  else content = inner;
  const desktop = markup.slice(0,markup.indexOf('>')).replace('computer-screen-ui','computer-screen-ui has-unified-desktop') + `><div class="desktop-page-content">${content}</div>${renderDesktopDock(apps,active)}</div>`;
  return withDocumentLabels(desktop);
}
function switchComputerWorkspace(app) {
  if (state.activeObject !== 'computer') return;
  const {apps, active} = desktopWorkspaceConfig();
  if (!apps.includes(app)) return;
  const next = app === 'memo' && active === 'memo' ? 'document' : app;
  state.desktopViews[desktopViewKey()] = next;
  if (app === 'chat') state.desktopRead[`${state.currentEntry}-chat`] = true;
  render();
  if (next === 'memo') document.querySelector('[data-desktop-app="memo"] header button')?.focus({preventScroll:true});
  else if (active === 'memo') document.querySelector('[data-action="workspace-memo"]')?.focus({preventScroll:true});
}

function desktopWorkspaceConfig() {
  const node = getEntry().node;
  const result = state.storyStep === 'result';
  const page = state.resultPage;
  let tool = '';
  if (node === 1 && ['drafts','selected'].includes(state.computerUiState)) tool = 'ai';
  if (node === 2 && result && page < 2 && state.currentResult !== 'R-1B2B') tool = state.currentResult === 'R-1A2B' || page === 1 ? 'materials' : 'ai';
  if (node === 3 && result && page < 2 && (/R-N3P(?:2[AB]|3A)/.test(state.currentResult) || (state.currentResult === 'R-N3P1A' && page === 1))) tool = 'ai';

  const apps = ['document'];
  if (node === 4 && state.storyStep === 'explore') apps.push('memo');
  if (tool) apps.push(tool);
  if (node === 4 && result && page === 0 && nodeFourIsAi()) apps.push('ai');
  if (node === 4 && result && page >= 1 && !nodeFourIsAi()) apps.push('chat');
  if (result) apps.push('history');
  const active = apps.includes(state.desktopViews[desktopViewKey()]) ? state.desktopViews[desktopViewKey()] : tool || 'document';
  return {tool, apps, active, result, page};
}
