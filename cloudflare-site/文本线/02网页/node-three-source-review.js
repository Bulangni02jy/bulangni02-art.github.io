function installNodeThreeSourceReview() {
  const checking = () => state.currentEntry === 'NODE-3P1' && state.storyStep === 'explore';
  const inDocument = () => checking() && state.activeObject === 'computer' && !state.nodeThreeEditorOpen && !state.nodeThreeSocialOpen;
  const sourcesConfirmed = () => state.nodeThreeSourcesConfirmed === true;
  let activeSource = null;
  const messages = [
    '这段概括能说通，但换成另一家便利店，似乎也成立。',
    '你当时在现场记下了什么？我在稿子里标了几处，你可以对照一下笔记。'
  ];
  const sourcePhrases = [
    '手机屏幕亮起，又很快暗下去。',
    '那瓶水一直握在手里，瓶盖始终没有拧开。',
    '等待被夜色拉长，像城市仍未停下的呼吸。'
  ];

  const originalAvailable = nodeThreeSourceAvailable;
  const originalThread = nodeThreeEditorThread;
  const originalSend = sendNodeThreeEditor;
  const originalIntro = entryIntroPages;
  const originalScreen = renderNodeThreeComputerScreenUi;
  const originalPopup = renderNodeThreeSourcePopup;
  const originalClose = closeNodeThreeSourcePopup;
  const originalOpen = openNodeThreeSourcePopup;
  const originalPanel = renderInteractionPanel;

  entryIntroPages = function (entry) {
    return entry === STORY_CONTENT.entryStates['NODE-3P1']
      ? ['午休时，一条关于 AI 写作的讨论登上热搜。你的初稿也该发给责任编辑看看了。']
      : originalIntro(entry);
  };

  nodeThreeEditorThread = function () {
    const thread = originalThread();
    return checking() && editorChatSession().sourceReviewRevision ? { ...thread, messages } : thread;
  };

  sendNodeThreeEditor = function () {
    if (checking() && state.nodeThreeEditorOpen && !state.paused) {
      const session = editorChatSession();
      if (!session.sent) session.sourceReviewRevision = true;
    }
    originalSend();
  };

  nodeThreeSourceAvailable = function () {
    if (!checking()) return originalAvailable();
    const session = editorChatSession();
    return session.sent && session.count >= nodeThreeEditorThread().messages.length;
  };

  openNodeThreeSourcePopup = function () {
    activeSource = null;
    if (inDocument() && nodeThreeSourceAvailable()) state.nodeThreeSourceDocumentSeen = true;
    originalOpen();
  };

  renderNodeThreeComputerScreenUi = function () {
    const markup = originalScreen();
    if (!checking()) return markup;
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelector('.is-node-three-conflict').classList.add('clarity-topic-trial');
    const documentButton = template.content.querySelector('.story-desktop-taskbar [data-action="desktop-document"]');
    const documentLabel = documentButton.querySelector('.rw-dock-label');
    if (documentLabel) {
      documentLabel.remove();
      documentButton.setAttribute('aria-label', '文档，有新的编辑批注');
    }
    const socialButton = template.content.querySelector('.story-desktop-taskbar [data-action="open-node3-social"]');
    const unread = socialButton.querySelector('.desktop-unread');
    socialButton.classList.remove('social-topic-notice');
    socialButton.setAttribute('aria-label', unread ? '写作热议，有未读消息' : '写作热议');
    socialButton.title = '写作热议';
    const compose = template.content.querySelector('[data-action="send-node3-editor"]');
    if (compose) compose.textContent = '发初稿给编辑';
    if (!inDocument() || !nodeThreeSourceAvailable()) return template.innerHTML;
    const article = template.content.querySelector('.node-three-document article');
    let paragraphs = article.innerHTML.replace(/<\/?mark>/g, '');
    sourcePhrases.forEach((phrase, index) => {
      const reviewed = state.nodeThreeSourceChecks.includes(index) ? ' is-reviewed' : '';
      paragraphs = paragraphs.replace(phrase, `<button type="button" class="clarity-source-note${reviewed}" data-clarity-action="source" data-source-index="${index}" aria-label="${phrase} 查看编辑批注">${phrase}</button>`);
    });
    article.innerHTML = paragraphs;
    const pin = template.content.querySelector('.document-comment-pin');
    if (pin) pin.textContent = '查看编辑批注 ›';
    return template.innerHTML;
  };

  renderNodeThreeSourcePopup = function () {
    const markup = originalPopup();
    if (!checking() || !markup) return markup;
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelector('header > strong').textContent = '编辑批注 · 核对三处描写';
    if (activeSource !== null) {
      template.content.querySelector(`[data-action="check-node3-source-${activeSource}"]`)?.classList.add('clarity-source-active');
    }
    const note = template.content.querySelector('[data-action="check-node3-source-2"] small');
    if (note) note.textContent = '这句是你对现场的概括，笔记没有直接记录这句话。';
    const complete = template.content.querySelector('[data-action="close-node3-source-popup"]');
    complete.textContent = complete.disabled ? '核对完三处再继续' : sourcesConfirmed() ? '返回文稿' : '完成核对';
    return template.innerHTML;
  };

  closeNodeThreeSourcePopup = function () {
    if (!checking()) return originalClose();
    if (!inDocument() || !state.nodeThreeSourcePopupOpen || state.nodeThreeSourceChecks.length !== 3 || state.paused || state.blindTransitioning) return;
    state.nodeThreeSourcesConfirmed = true;
    originalClose();
    requestAnimationFrame(() => document.querySelector('[data-clarity-action="ending"]')?.focus({preventScroll:true}));
  };

  renderInteractionPanel = function () {
    const markup = originalPanel();
    if (!checking() || state.activeObject !== 'computer') return markup;
    const template = document.createElement('template');
    template.innerHTML = markup;
    const subtitle = template.content.querySelector('.subtitle-text');
    const session = editorChatSession();
    if (state.nodeThreeSocialOpen) {
      subtitle.textContent = '有人在讨论，借助 AI 写作时，哪些决定还应该由作者自己做。';
    } else if (state.nodeThreeEditorOpen) {
      subtitle.textContent = !session.sent ? '先把初稿发给责任编辑看看。' : nodeThreeSourceAvailable() ? '编辑在稿子里标了几处。回到文稿，对照一下笔记。' : '初稿已发给编辑，等对方回复。';
    } else if (state.nodeThreeSourcePopupOpen) {
      subtitle.textContent = '逐条点开，看看哪些来自采访，哪些是你后来写下的概括。';
    } else if (sourcesConfirmed()) {
      subtitle.textContent = '手机和水瓶都能在笔记里找到。最后那句是你写下的概括，接下来要想想怎么收尾。';
      template.content.querySelector('.interaction-panel').insertAdjacentHTML('beforeend', '<button class="explore-choice-button" data-clarity-action="ending" type="button">去写结尾 <span aria-hidden="true">›</span></button>');
    } else if (!session.sent) {
      subtitle.textContent = '午休时，一条关于 AI 写作的讨论登上热搜。';
      subtitle.insertAdjacentHTML('afterend', `<button class="clarity-topic-link" data-clarity-action="topic" type="button">${nodeThreeHotTopic.title} <span aria-hidden="true">↗</span></button>`);
    } else {
      subtitle.textContent = nodeThreeSourceAvailable() ? '点文中标出的地方，对照编辑批注和笔记。' : '初稿已经发出，可以回聊天查看编辑的回复。';
    }
    template.content.querySelector('.subtitle-context')?.remove();
    template.content.querySelector('.object-visit-status')?.remove();
    template.content.querySelector('.source-check-status')?.remove();
    template.content.querySelector('.dc-source-continue')?.remove();
    return template.innerHTML;
  };

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-clarity-action]');
    if (!checking() || !button || state.paused || state.blindTransitioning || state.planeClosing) return;
    const action = button.dataset.clarityAction;
    if (action === 'topic' && inDocument()) {
      openNodeThreeSocial();
    } else if (action === 'source' && inDocument() && nodeThreeSourceAvailable()) {
      activeSource = Number(button.dataset.sourceIndex);
      state.nodeThreeSourceDocumentSeen = true;
      originalOpen();
      requestAnimationFrame(() => document.querySelector(`[data-action="check-node3-source-${activeSource}"]`)?.focus({preventScroll:true}));
    } else if (action === 'ending' && inDocument() && sourcesConfirmed() && !state.nodeThreeSourcePopupOpen) {
      exitObjectPlane(true);
    }
  });
}

if (document.currentScript?.hasAttribute('data-release')) {
  installNodeThreeSourceReview();
  render();
}
