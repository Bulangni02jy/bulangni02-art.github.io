/* Contextual guidance. This file reads only the current story line's state. */
(() => {
  const video=document.currentScript?.dataset.line==='video';
  const currentState=()=>video?window.VIDEO_NODE_TWO?.getState():(typeof state==='undefined'?null:state);
  const visible=el=>el&&!el.disabled&&!el.closest?.('[hidden],[inert]')&&el.getClientRects().length&&getComputedStyleSafe(el);
  function getComputedStyleSafe(el){return typeof getComputedStyle!=='function'||getComputedStyle(el).visibility!=='hidden';}
  const first=selector=>[...document.querySelectorAll(selector)].find(visible);
  const buttons=()=>[...document.querySelectorAll('button')].filter(el=>visible(el)&&!el.closest?.('.scene-tools,dialog,.choice-list'));
  const returnButton=()=>buttons().find(el=>/^[←‹\s]*返回/.test(el.textContent.trim())||/^返回/.test(el.getAttribute?.('aria-label')||''));
  let key='', elapsed=0, previous=performance.now(), marked=[];
  const clear=()=>{marked.forEach(el=>{el.classList.remove('next-step-hint');el.style.removeProperty('--hint-age');});marked=[];};
  function candidate(){
    if(video)return videoCandidate();
    if(typeof state==='undefined'||state.view!=='text')return null;
    const page=[state.currentEntry,state.currentResult,state.storyStep,state.activeObject,state.resultPage,state.introPage,state.notebookPage,state.nodeTwoDesktopApp,state.desktopApp,state.nodeThreeEditorOpen,state.revisionLogOpen].join('|');
    const guide=(step,targets,delay=1600)=>({key:page+'|'+step,targets,delay});
    const next=document.querySelector('.subtitle-advance-zone');
    const outlineNotes=first('.dc-order-notes');
    if(outlineNotes){
      const options=outlineNotes.open ? '.outline-order-choices button' : '.dc-order-notes summary';
      const targets=[...document.querySelectorAll('.dc-order-suggestion button, '+options)].filter(visible);
      return targets.length?guide(outlineNotes.open?'choose-outline-order':'open-outline-notes',targets):null;
    }
    if(first('.outline-order-panel'))return null;
    if(usesThreeScreenDetailOrder()&&isDetailLeadStage()){
      const targets=[...document.querySelectorAll('[data-action^="detail-lead-"]')].filter(visible);
      if(targets.length)return guide('choose-detail-order',targets);
    }
    const outlineOrder=first('.outline-order-tag:not(.is-confirmed)');
    if(outlineOrder)return guide('open-outline-order',[outlineOrder]);
    if(state.storyStep==='result'&&state.currentEntry?.startsWith('NODE-4')){
      if(state.nodeFourSent&&visible(next))return guide('review-receipt',[next]);
      const send=first('.sp-submit button');
      if(send)return guide('send-manuscript',[send]);
      const review=[...document.querySelectorAll('.rw-review-actions button')].filter(visible);
      if(review.length)return guide('review-wording',review);
    }
    if(state.storyStep==='send'&&visible(next))return guide('show-analysis',[next]);
    const comments=first('.node-two-document .dc-show-comments');
    const commentKey=[state.currentEntry,state.storyStep,state.currentResult,state.resultPage].join('|');
    if(comments&&state.storyStep==='explore'&&!state.documentCommentClosed?.[commentKey])
      return guide('open-annotations',[comments]);
    const discussion=first('[data-action="toggle-node3-social-comments"][aria-expanded="false"]');
    if(discussion)return guide('show-comments',[discussion]);
    // Prefer an inner app's return before the outer object's return.
    if(state.activeObject){
      const back=returnButton()||document.querySelector('.scene-return');
      if(visible(back))return {key:page+'|return',targets:[back],delay:10000};
    }
    if(visible(next)&&!state.activeObject&&['story','node-intro','send','result'].includes(state.storyStep))
      return {key:page+'|continue',targets:[next],delay:5000};
    if(state.storyStep==='explore'&&!state.activeObject){
      const finish=first('[data-action="finish-explore"]');
      if(finish)return {key:page+'|finish-explore',targets:[finish],delay:5000};
      const targets=[...document.querySelectorAll('.object-hotspot')].filter(el=>visible(el)&&!state.visitedObjects.includes(el.dataset.action.replace('open-object-','')));
      if(targets.length)return {key:page+'|objects|'+targets.map(el=>el.dataset.action).join(','),targets,delay:5000};
    }
    return null;
  }
  function videoCandidate(){
    const s=currentState();if(!s)return null;
    const picked=[...document.querySelectorAll('[data-idea-material][aria-pressed="true"],[data-idea-variant][aria-pressed="true"],[data-balcony-variant][aria-pressed="true"]')].map(el=>Object.values(el.dataset).join(':')).join(',');
    const page=[s.stage,s.route,s.exploration?.active,s.exploration?.step,s.nodeTwo?.personalIdea?.material,s.nodeTwo?.personalIdea?.variant,picked].join('|');
    // Both AI and on-site candidate variants share the same confirmation rule.
    const confirm=first('.balcony-adopt:not(:disabled),[data-idea-confirm]:not(:disabled)');
    if(confirm)return {key:page+'|confirm',targets:[confirm],delay:5000};
    // Until a shot is selected, do not divert attention to returning or delegating.
    if(first('.balcony-shot-picker,.pw-ideating'))return null;
    const fieldNext=first('#fieldDetailNext,#fieldObservationFinish,#softNext,#finishFieldVisit');
    if(fieldNext)return {key:page+'|field-next|'+fieldNext.id+'|'+document.getElementById('softText')?.textContent,targets:[fieldNext],delay:5000};
    const detail=first('.field-detail-hotspot.is-next-observation:not(.is-observed),#softTrace:not(.is-observed)');
    if(detail)return {key:page+'|observe|'+detail.id,targets:[detail],delay:5000};
    const back=returnButton();
    if(back)return {key:page+'|return|'+(back.id||back.textContent),targets:[back],delay:10000};
    const next=first('[data-caption-advance]:not(:disabled),#softNext:not(:disabled),#finishFieldVisit:not(:disabled),#enterStoryboard:not(:disabled)')||buttons().find(el=>/^(继续|下一步|记录并返回|确认本处|结束现场观察)/.test(el.textContent.trim()));
    if(next)return {key:page+'|next|'+(next.id||next.textContent)+'|'+document.getElementById('softText')?.textContent,targets:[next],delay:5000};
    return null;
  }
  function tick(){
    const now=performance.now(),delta=Math.min(500,now-previous);previous=now;
    const s=currentState();if(!s)return;
    const blocked=video?(document.body.classList.contains('desk-paused')||s.exploration?.paused||s.exploration?.transitioning):(s.paused||s.backgroundTransitioning||s.blindTransitioning);
    if(document.hidden||blocked||document.querySelector('dialog[open]')){clear();return;}
    const c=candidate();
    if(!c){clear();key='';elapsed=0;return;}
    if(c.key!==key){clear();key=c.key;elapsed=0;}else elapsed+=delta;
    // Render can replace DOM nodes; retain the same timer and animation phase.
    marked.filter(el=>!c.targets.includes(el)).forEach(el=>el.classList.remove('next-step-hint'));
    if(elapsed<c.delay){clear();return;}
    marked=c.targets;
    for(const el of marked){
      // Caption buttons cover a large click zone; illuminate only their label.
      // Some story renders replace textContent, so restore the wrapper as needed.
      if(el.hasAttribute?.('data-caption-advance')&&!el.querySelector('.next-step-hint-label')){
        const label=document.createElement('span');label.className='next-step-hint-label';
        label.append(...el.childNodes);el.append(label);
      }
      if(!el.classList.contains('next-step-hint')){
        el.style.setProperty('--hint-age',`-${Math.max(0,(elapsed-c.delay)/1000)}s`);
        el.classList.add('next-step-hint');
      }
    }
  }
  // Reading and scrolling restart the wait only before the hint has appeared.
  document.addEventListener('scroll',()=>{if(!marked.length)elapsed=0;},true);
  document.addEventListener('click',event=>{
    if(!event.isTrusted)return;
    if(marked.some(el=>el.contains(event.target))){clear();key='';elapsed=0;}
    else if(!marked.length)elapsed=0;
  },true);
  setInterval(tick,200);
})();
