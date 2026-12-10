// 最终稿与发送控件留在同一文档，旧存档仍可从最终稿阶段继续。
(() => {
  const previous = {
    screen: renderNodeFourComputerUi,
    decorate: decorateComputerDesktop,
    panel: renderInteractionPanel,
    subtitle: currentSurfaceSubtitle,
    action: handleNodeFourAction
  };
  const active = () => getEntry()?.node === 4 && state.storyStep === 'result' && Boolean(state.reviewWorkspace);
  const atSubmission = () => state.resultPage === 2 || (nodeFourIsAi() ? state.resultPage === 0 : state.resultPage === 1);
  const showingDocument = () => desktopWorkspaceConfig().active === 'document';
  const canSend = () => showingDocument() && !state.nodeFourSent && state.reviewWorkspace.editing == null && (state.resultPage === 2 || nodeFourStageReady());

  function receipt() {
    const time = state.reviewWorkspace.sentTime || (nodeFourIsAi() ? (state.sceneTime === 'evening' ? '第五天 18:30' : '第五天 15:30') : '第五天 21:30 · 距截稿30分钟');
    return `<article class="sp-sent" aria-label="稿件已发送">
      <div class="sp-receipt">
        <h2>稿件已发送</h2>
        <p>《连接的距离》最终稿已发送给责任编辑。</p>
        <p class="sp-sent-time">${time}</p>
        <div class="sp-attachment">
          <span class="rw-word" aria-hidden="true">W</span>
          <div><strong>《连接的距离》最终稿.docx</strong><small>已发送版本</small></div>
          <button type="button" data-action="n4-open-sent-manuscript">查看文稿 ›</button>
        </div>
      </div>
      <section class="sp-sent-manuscript" aria-label="已发送的文稿节选" hidden>
        <h2>《连接的距离》</h2>
        <p class="sp-sent-time">已发送版本 · 关键节选</p>
        ${nodeFourParagraphs().map(text => `<p>${finalDialogueEscape(text)}</p>`).join('')}
      </section>
    </article>`;
  }

  renderNodeFourComputerUi = function () {
    const markup = previous.screen();
    if (!active()) return markup;
    if (state.resultPage === 3) return `<div class="computer-screen-ui is-node-four rw-workspace"><section class="n4-surface rw-surface">${receipt()}</section></div>`;
    if (!atSubmission() || !showingDocument()) return markup;
    const template = document.createElement('template');
    template.innerHTML = markup;
    const surface = template.content.querySelector('.rw-surface');
    surface?.classList.add('sp-read-surface');
    surface?.insertAdjacentHTML('beforeend', `<footer class="sp-submit"><p>收件人 · 责任编辑</p><button type="button" data-action="n4-send" ${canSend() && !state.paused ? '' : 'disabled'}>确认并发送最终稿 <span aria-hidden="true">↗</span></button></footer>`);
    return template.innerHTML;
  };

  decorateComputerDesktop = function (markup) {
    if (!active() || state.resultPage !== 3) return previous.decorate(markup);
    const {apps, active: app} = desktopWorkspaceConfig();
    const history = app === 'history' ? desktopAppWindow('history', desktopHistoryContent()) : '';
    return withDocumentLabels(`<div class="computer-screen-ui is-node-four has-unified-desktop rw-workspace rw-result-workspace"><div class="desktop-page-content">${receipt()}${history}</div>${renderDesktopDock(apps, app)}</div>`);
  };

  currentSurfaceSubtitle = function (base) {
    if (!active()) return previous.subtitle(base);
    if (state.resultPage === 3 && state.nodeFourSent) return '稿件已发送。点字幕区右下角「前往回顾」，接着可以查看分析。';
    if (atSubmission() && showingDocument() && canSend()) return '确认文稿后，点文档底部的「确认并发送最终稿」。';
    if (state.resultPage === 0 && nodeFourIsAi() && showingDocument()) return '先对照审校区的原句和建议，点「保留原句」或「采用改写」。';
    return previous.subtitle(base);
  };

  renderInteractionPanel = function () {
    const markup = previous.panel();
    if (!active() || !atSubmission()) return markup;
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelector('.subtitle-advance-zone')?.remove();
    return template.innerHTML;
  };

  handleNodeFourAction = function (action) {
    if (action === 'n4-open-sent-manuscript' || action === 'n4-close-sent-manuscript') {
      if (!active() || state.resultPage !== 3 || state.paused) return;
      const receipt = document.querySelector('.sp-sent');
      if (!receipt) return;
      const showingManuscript = action === 'n4-open-sent-manuscript';
      const summary = receipt.querySelector('.sp-receipt');
      const manuscript = receipt.querySelector('.sp-sent-manuscript');
      summary.hidden = showingManuscript;
      manuscript.hidden = !showingManuscript;
      receipt.scrollTop = 0;
      const back = document.querySelector('[data-action="n4-close-sent-manuscript"]');
      back.hidden = !showingManuscript;
      (showingManuscript ? back : summary.querySelector('button')).focus({preventScroll: true});
      return;
    }
    if (action !== 'n4-send' || !active()) return previous.action(action);
    if (!atSubmission() || !canSend() || state.activeObject !== 'computer' || state.paused || state.blindTransitioning) return;
    state.reviewWorkspace.sentTime = nodeFourIsAi() ? (state.sceneTime === 'evening' ? '第五天 18:30' : '第五天 15:30') : '第五天 21:30 · 距截稿30分钟';
    state.nodeFourReadConfirmed = true;
    state.resultPage = 2;
    previous.action(action);
    if (state.nodeFourSent) window.MessageSound?.playDeliverySent();
  };
  render();
})();
