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
    const editable = interactive && !nodeFourIsAi();
    return `<article class="n4-manuscript rw-manuscript"><header><strong>《连接的距离》</strong>${editable
      ? '<small class="rw-edit-instruction">点击任意段落，可以直接修改文字。</small>'
      : '<small>关键节选｜人物段落与结尾</small>'}</header>${paragraphs.map((text,i)=>{
      if (interactive && nodeFourIsAi() && i === 2) {
        const parts = endingParts(), originalParts = storyEnding().parts;
        text = storyEnding().order.map(partIndex=>{
          const idx = allIssues().findIndex(item=>item.original===originalParts[partIndex]);
          return idx === activeIssueIndex() ? `<mark class="rw-sentence ${review().decisions[idx]?'is-reviewed':''}">${escape(parts[partIndex])}</mark>` : escape(parts[partIndex]);
        }).join('');
      } else text = editable ? `<button type="button" class="rw-paragraph" data-action="n4-review-edit-${i}">${escape(text)}</button>` : escape(text);
      return `<p>${text}</p>`;
    }).join('')}</article>`;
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
    const editingParagraph=r.editing;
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
    else return;
    state.nodeFourReadConfirmed=false;render();
    if (['n4-review-keep', 'n4-review-accept'].includes(action)) {
      window.MascotInteraction?.confirm('wink');
    }
    if(edit) document.getElementById('rw-edit-text')?.focus();
    else if(open) document.querySelector('.rw-review-panel h3')?.focus({preventScroll:true});
    else if(editingParagraph !== null && r.editing === null) {
      document.querySelector(`[data-action="n4-review-edit-${editingParagraph}"]`)?.focus({preventScroll:true});
    }
    else document.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
  };
  document.addEventListener('input',event=>{if(event.target.id==='rw-edit-text'){review().editDraft=event.target.value;TextPerception.save();}});
  currentSurfaceSubtitle = function(base) {
    if(getEntry()?.node===4 && state.storyStep==='result' && enabled()) {
      if(state.resultPage===0) return nodeFourIsAi()?'比较标出的原句和改写，再决定保留哪一句。':review().friendSent?'点击文稿里的段落继续修改，或回到朋友的反馈。':'点击文稿里的任意段落，可以直接修改文字。通读后发给朋友看看。';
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
