(() => {
 'use strict';
 const items=['bottle','marks','wear'];
 let root,text,button,actions,begin;
 function albumAction(s){
  if(s.stage!=='explore'||s.route!=='ai'||s.exploration?.active)return null;
  const index=s.albumIndex??0;
  const unreadPositions=items.flatMap((id,position)=>s.exploration?.completed?.includes(id)?[]:[position+1]);
  if(unreadPositions.includes(index))return 'open';
  if(unreadPositions.some(position=>position>index))return 'next';
  return unreadPositions.length?'previous':null;
 }
 function describe(s,blocked=false){
  const d=s.exploration||{};
  const viewed=items.filter(id=>d.completed?.includes(id)).length;
  const done=viewed===items.length;
  if(!['explore','materialWrap'].includes(s.stage)||blocked)return {visible:false,text:'',materials:false};
  if(d.active){
   return {visible:false,text:'',materials:false};
  }
  if(s.route==='ai'&&s.stage==='explore'){
   const next={
    open:'点「查看这张照片」，进入后点击图中标记。',
    next:'点击右箭头 →，继续翻看照片。',
    previous:'点击左箭头 ←，回看还没读完的照片。'
   }[albumAction(s)]??'照片与说明已经整理好，可以开始安排镜头了。';
   return {visible:true,text:`已查看 ${viewed}/${items.length} · ${next}`,materials:done};
  }
  if(s.route==='onsite'&&s.stage==='explore'){
   const next=done
    ? (s.atNodeTwo||s.reviewReturnStage ? '打开材料面板，查看已整理的记录。' : '三处都已看完，可以结束现场观察，整理记录。')
    : '点击画面中的物件，读完讲述、看完细节后确认观察完成。';
   return {visible:true,text:`已观察 ${viewed}/${items.length} · ${next}`,materials:done};
  }
  if(done)return {visible:true,text:'现场记录已收好，可以开始安排镜头了。',materials:true};


  return {visible:false,text:'',materials:false};
 }
 function sync(s,blocked){
  if(!root){root=document.createElement('p');root.id='explorationGuidance';root.className='exploration-guidance';root.setAttribute('aria-live','polite');text=document.createElement('span');button=document.createElement('button');button.type='button';button.textContent='查看材料 ›';button.onclick=()=>document.getElementById('materialsToggle').click();actions=document.createElement('span');actions.className='exploration-actions';actions.append(button);root.append(text,actions);}
  if(!begin){begin=document.createElement('button');begin.id='beginStoryboardDirect';begin.type='button';begin.dataset.captionAdvance='';begin.onclick=()=>document.getElementById('openSummary').click();actions.append(begin);}
  const view=describe(s),finish=document.getElementById('finishFieldVisit');delete button.dataset.captionAdvance;root.hidden=!view.visible;const anchor=s.stage==='materialWrap'?document.getElementById('materialWrapText'):s.exploration.active?document.getElementById('readingPanel'):document.getElementById('intro');anchor.after(root);text.textContent=view.text;button.textContent='回看材料 ›';button.hidden=!view.materials;button.disabled=!!blocked;
  begin.hidden=!view.visible||!view.materials||(s.stage==='explore'&&s.route==='onsite'&&!s.atNodeTwo&&!s.reviewReturnStage);begin.disabled=!!blocked;begin.textContent=s.nodeTwo.complete?'继续制作 ›':s.nodeTwo.choice?'继续分镜设计 ›':'开始设计分镜 ›';
  if(s.stage==='explore'&&finish)actions.append(finish);
 }
 window.VideoExplorationGuidance={sync,describe,albumAction};
})();
