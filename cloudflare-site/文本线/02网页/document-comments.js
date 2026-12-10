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
