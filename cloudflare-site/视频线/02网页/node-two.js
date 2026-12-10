(() => {
 'use strict';
 const $=id=>document.getElementById(id),bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent;
 const stages=['storyboardChoice','storyboardProcess','storyboardResult','storyboardReview'];
 const state=()=>bridge.getState();
 function needsBalcony(s){
  return !s.nodeTwo.balconySelection && window.VideoRecords.frames(s).some(frame=>frame.id==='wear');
 }
 const readingLabels={idea:'个人构思',draft:'分镜草案',order:'中段顺序',balcony:'阳台取景',review:'分镜回看'};
 function readingStep(s){
  if(s.stage==='storyboardProcess')return window.VideoStoryboardProcess.pendingIdea(s)?'idea':'draft';
  if(window.VideoStoryboardOrder?.pending(s))return 'order';
  if(needsBalcony(s)||window.VideoBalconyShots?.isOpen())return 'balcony';
  return 'review';
 }
 function renderReadingSteps(s){
  if(!window.VideoCaptionBacktrack||!['storyboardProcess','storyboardResult'].includes(s.stage))return;
  const panel=document.querySelector('[data-panel="'+s.stage+'"]');
  if(s.nodeTwo.complete){panel.querySelector('.video-reading-steps')?.remove();return;}
  const two=s.nodeTwo,steps=['draft','balcony','review'];
  if(two.choice==='B'&&two.ideaVersion===1)steps.unshift('idea');
  if(two.choice==='A'&&two.orderVersion===1)steps.splice(1,0,'order');
  const current=steps.indexOf(readingStep(s));
  window.VideoCaptionBacktrack.paint(panel,steps.map(key=>readingLabels[key]),current,index=>rewindReading(steps[index]));
 }
 function rewindReading(target){
  const s=state(),two=s.nodeTwo;
  if(two.complete||!['storyboardProcess','storyboardResult'].includes(s.stage)||s.nodeThree.deliverySent||s.nodeThree.deliverySending)return;
  window.VideoBalconyShots?.close();
  const toProcess=target==='draft'||target==='idea';
  const resetOrder=target==='order'||toProcess;
  const abandoned=[];
  if(two.balconySelection)abandoned.push('balcony-decision');
  if(resetOrder&&two.orderDecision)abandoned.push('storyboard-order');
  const patch={balconySelection:null,balconyDraft:null,detail:null,activeFrame:null,activeShot:null};
  if(resetOrder)Object.assign(patch,{orderDecision:null,orderHistory:[],orderDraft:null});
  if(target==='idea')patch.personalIdea=null;
  patch.edits=(two.edits||[]).filter(edit=>edit?.kind!=='balcony-shot'&&edit?.perceptionCheckpoint!==0&&
    (target!=='idea'||edit?.kind!=='personal-idea'));
  patch.initialComposition=null;
  if(toProcess){
   Object.assign(patch,{finalShots:[],finalComposition:[],compositionVersion:0,step:0});
  }else{
   const baseShots=content.shots(s.route,s.exploration.sawOldPhoto);
   const baseFrames=content.composition(s.route,baseShots,s.exploration.sawOldPhoto);
   const restoreBalcony=(list,base)=>list.map(frame=>frame.id==='wear'&&two.balconySelection?
    base.find(candidate=>candidate.id==='wear')||frame:frame);
   patch.finalShots=restoreBalcony(two.finalShots,baseShots);
   patch.finalComposition=restoreBalcony(window.VideoRecords.frames(s),two.initialComposition||baseFrames);
   if(resetOrder){
    patch.finalShots=window.VideoStoryboardOrder.reorder(patch.finalShots,'bottle');
    patch.finalComposition=window.VideoStoryboardOrder.reorder(patch.finalComposition,'bottle');
    patch.activeFrame=1;
   }
   patch.compositionVersion=1;
  }
  bridge.update(patch);
  if(abandoned.length)window.VideoMascotMotion?.rewindDecisions(abandoned);
  bridge.go(toProcess?'storyboardProcess':'storyboardResult');
  if(target==='balcony')window.VideoPerception.offer(0);
 }
 function chooseShot(id){const open=!!state().nodeTwo.detail;bridge.update({activeShot:id,detail:open?id:null});render(state());$('storyboardCards').querySelector('[data-shot="'+id+'"]').focus({preventScroll:true});}
 function makeImage(shot){const frame=document.createElement('div');frame.className='shot-image'+(shot.crop?' shot-'+shot.crop:'');const img=document.createElement('img');img.src=shot.image;img.alt=shot.title+' · 计划画面参考';frame.append(img);if(shot.crop==='balcony'){const clues=document.createElement('img');clues.className='shot-clues';clues.src='../03素材与提示词/影像/光线分层/C02_chair_clues_v01.svg';clues.alt='';frame.append(clues);}return frame;}
 function render(current){const workbench=['storyboardResult','storyboardReview','production','topic'].includes(current.stage),active=workbench||stages.includes(current.stage),panel=$('storyboardStage');panel.hidden=!active;panel.classList.toggle('process-mode',current.stage==='storyboardProcess');panel.classList.toggle('sequence-mode',workbench);if(!active)return;
  $('deskView').querySelector('.scene-window').append(panel);
  if(current.stage==='storyboardProcess'){window.VideoStoryboardProcess.render(current);return;}
  if(workbench){
   if(current.stage==='storyboardResult'){
    const pending=needsBalcony(current);
    const waiting=window.VideoStoryboardOrder?.pending(current);
    $('finishStoryboard').disabled=!!waiting;
    $('finishStoryboard').textContent=pending?'确定阳台镜头 ›':'完成分镜，继续 ›';
    $('storyboardResultHint').textContent=waiting
     ?current.nodeTwo.orderDraft?'交换只更新预览，确认后写入分镜。':'先确定空瓶和刻线的顺序，再选阳台取景。'
     :pending
     ?'短片最后停在阳台。确定这一镜的画面后，就可以完成分镜。'
     :current.nodeTwo.balconySelection
      ?'最后一镜已经定下。你收好分镜，准备开始制作。'
      :'你先看看这几个关键镜头怎样衔接，再对照画面和讲述，确认分镜安排。';
   }
   window.VideoStoryboardWorkbench.render(current);
   renderReadingSteps(current);
   return;
  }
  const data=current.nodeTwo,list=data.finalShots.length?data.finalShots:content.shots(current.route,current.exploration.sawOldPhoto),isProcess=current.stage==='storyboardProcess',isResult=current.stage==='storyboardResult';
  $('storyboardBoardTitle').textContent=isResult?'镜头编排 · 计划稿':isProcess?(data.choice==='A'?'从AI提案开始':'从个人构思开始'):'分镜工作台';
  $('storyboardBoardNote').textContent=isResult?'镜头顺序与讲述对应 · 来源可展开':'材料来源与未知部分可随时回看。';
  $('storyboardBlank').hidden=isProcess||isResult;$('storyboardProcessNote').hidden=!isProcess;$('storyboardCards').hidden=!isResult;
  if(isProcess){const step=content.process(current.route,data.choice,current.exploration.details)[data.step];$('storyboardProcessTitle').textContent=step.title;$('storyboardProcessNoteText').textContent=step.note;$('storyboardProcessText').textContent=step.text;$('storyboardProcessNext').textContent=data.step===2?'查看这组分镜 ›':'继续 ›';}
  $('sequencePreview').hidden=!isResult;$('sequenceTextTrack').hidden=!isResult;
  if(isResult){
   const selected=list.find(x=>x.id===(data.activeShot||data.detail))||list[0],number=list.indexOf(selected)+1;
   $('storyboardCards').replaceChildren();$('sequenceTextTrack').replaceChildren();
   list.forEach((item,index)=>{
    const button=document.createElement('button');button.className='storyboard-card sequence-clip';button.dataset.shot=item.id;button.setAttribute('aria-label','预览镜头'+(index+1)+' '+item.title);button.setAttribute('aria-pressed',String(item.id===selected.id));
    const label=document.createElement('span');label.textContent=String(index+1).padStart(2,'0')+' · '+item.title;button.append(makeImage(item),label);button.onclick=()=>chooseShot(item.id);$('storyboardCards').append(button);
    const line=document.createElement('div');line.className='sequence-text';line.classList.toggle('current',item.id===selected.id);line.dataset.shot=item.id;line.setAttribute('aria-current',String(item.id===selected.id));const speaker=window.VideoSpeakerIcons.render(document.createElement('small'),item.speaker);const words=document.createElement('p');words.textContent='“'+item.line+'”';line.append(speaker,words);$('sequenceTextTrack').append(line);
   });
   $('sequencePreviewImage').replaceChildren(makeImage(selected));$('sequencePreviewNumber').textContent='镜头 '+String(number).padStart(2,'0')+' / 03';$('sequencePreviewTitle').textContent=selected.title;$('sequencePreviewDescription').textContent=selected.picture;
   $('sequenceSource').setAttribute('aria-expanded',String(!!data.detail));
  }
  const shot=isResult?list.find(x=>x.id===data.detail):null;
  panel.classList.toggle('has-shot-detail',!!shot);$('storyboardDetail').hidden=!shot;$('storyboardDetailClose').hidden=!shot;if(isResult)$('storyboardDetailClose').textContent='收起来源层';
  if(shot){$('storyboardDetailImage').replaceChildren(makeImage(shot));$('storyboardDetailTitle').textContent=shot.title;$('storyboardPictureText').textContent=shot.picture;window.VideoSpeakerIcons.render($('storyboardSpeaker'),shot.speaker);$('storyboardLine').textContent='“'+shot.line+'”';$('storyboardSource').textContent=shot.source;$('storyboardLimit').textContent=shot.limit;}
 }
 $('startStoryboard').onclick=()=>{const d=state().nodeTwo;bridge.go(d.complete?'production':d.choice?(d.finalShots.length?'storyboardResult':'storyboardProcess'):'storyboardChoice');};
 document.querySelectorAll('[data-storyboard-choice]').forEach(button=>button.onclick=()=>{const s=state();if(s.nodeTwo.choice)return;const choice=button.dataset.storyboardChoice,step=content.process(s.route,choice,s.exploration.details)[0];bridge.update({choice,step:0,processReveal:0,processFocus:0,process:[{...step,origin:'narrative'}],detail:null,...(choice==='B'?{ideaVersion:1,personalIdea:null}:{orderVersion:1})});bridge.go('storyboardProcess');window.MascotInteraction?.confirm('wink');});
 $('storyboardProcessNext').onclick=()=>{
  const s=state(),d=s.nodeTwo;if(s.stage!=='storyboardProcess'||!d.choice||window.VideoStoryboardProcess.pendingIdea(s))return;
  const steps=content.process(s.route,d.choice,s.exploration.details),process=[...d.process];for(const item of steps)if(!process.some(p=>p.id===item.id))process.push({...item,origin:'narrative'});
  bridge.update({step:2,processReveal:3,process,...(d.orderVersion===1&&!d.orderDecision?{activeFrame:1}:{})});
  if(!d.finalShots.length)bridge.update({finalShots:content.shots(s.route,s.exploration.sawOldPhoto)});
  if(!window.VideoRecords.hasSnapshot(state()))bridge.update({finalComposition:window.VideoStoryboardProcess.applyIdea(content.composition(s.route,state().nodeTwo.finalShots,s.exploration.sawOldPhoto),state()),compositionVersion:1});
  bridge.go('storyboardResult');
 };
 $('storyboardDetailClose').onclick=()=>{bridge.update({detail:null});render(state());$('sequenceSource').focus({preventScroll:true});};
 $('sequenceSource').onclick=()=>{const s=state(),list=s.nodeTwo.finalShots.length?s.nodeTwo.finalShots:content.shots(s.route,s.exploration.sawOldPhoto),id=s.nodeTwo.activeShot||s.nodeTwo.detail||list[0].id;bridge.update({activeShot:id,detail:s.nodeTwo.detail?null:id});render(state());if(state().nodeTwo.detail)$('storyboardDetailClose').focus({preventScroll:true});};
 $('sequenceMaterialReview').onclick=()=>bridge.openMaterial(state().nodeTwo.detail||state().nodeTwo.activeShot||'bottle');
 $('storyboardCards').addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const list=state().nodeTwo.finalShots;let index=list.findIndex(s=>s.id===(state().nodeTwo.activeShot||state().nodeTwo.detail));if(index<0)index=0;index=event.key==='Home'?0:event.key==='End'?list.length-1:Math.max(0,Math.min(list.length-1,index+(event.key==='ArrowRight'?1:-1)));chooseShot(list[index].id);});
 document.querySelectorAll('[data-storyboard-material]').forEach(button=>button.onclick=()=>bridge.openMaterial(button.dataset.storyboardMaterial));
 $('finishStoryboard').onclick=()=>{
  const s=state();
  if(s.stage!=='storyboardResult'||!s.nodeTwo.choice||window.VideoStoryboardOrder?.pending(s))return;
  if(needsBalcony(s)){
   window.VideoPerception.offer(0);
   return;
  }
  bridge.update({complete:true,detail:null});
  bridge.go('production');
 };
 $('reviewStoryboard').onclick=()=>bridge.go('storyboardResult');
 $('storyboardStage').addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('storyboardDetail').hidden){event.preventDefault();$('storyboardDetailClose').click();}});
 window.VideoNodeTwo={render,renderReadingSteps,setPaused(value){$('storyboardStage').inert=value||state().stage==='topic';}};
})();
