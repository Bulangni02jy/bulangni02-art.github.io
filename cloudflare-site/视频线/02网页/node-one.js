(() => {
 'use strict';
 const $=id=>document.getElementById(id),KEY='liuhen.video.node-one.v1';
 const empty=()=>({perceptionJourney:null,version:1,stage:'desk',deskOpened:false,route:null,exploration:{},atNodeTwo:false,albumIndex:0,resumeStage:null,summaryFrom:null,reviewReturnStage:null,storyboardReturnStage:null,nodeThree:{phase:'article',choice:null},nodeFour:window.VideoNodeFourContent.defaults(),nodeTwo:{choice:null,step:0,process:[],finalShots:[],finalComposition:[],compositionVersion:0,activeFrame:null,activeShot:null,detail:null,edits:[],complete:false}});
 const ids=['bottle','marks','wear'],names={bottle:'空酱油瓶',marks:'身高刻痕',wear:'阳台椅子'};
 const materials={
  ai:{bottle:{known:'它与已故丈夫有关；老人希望把瓶子带走。',source:'委托照片、材料附注及委托方回复'},marks:{known:'这里曾记录家人的成长。',source:'委托照片与委托方回复'},wear:{known:'照片中，阳台墙边放着一把椅子。',source:'委托阳台照片'}},
  onsite:{bottle:{known:'老人讲述了倒完后在锅边磕一下的动作；空瓶现在仍会被挪动。',source:'现场观察与老人讲述'},marks:{known:'得到量身高时踮脚的生活片段，以及辨认另一道线的过程。',source:'现场观察与老人讲述'},wear:{known:'老人解释了椅背碰墙留下磨痕的过程，并讲起下午坐着看楼下的人回来。',source:'现场观察与老人讲述'}}
 };
 let state=empty(),mounted=false,deskPaused=false,deskMoving=false,deskTimer,timeKey=null,timeHideTimer,timeEndTimer,materialSelection=null,materialStage=null,materialOpener=null;
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.version===1&&['desk','brief','choice','routeIntro','materialWrap','explore','summary','handoff','storyboardChoice','storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'].includes(saved.stage)){state={...empty(),...saved};if(!['ai','onsite'].includes(state.route))state.route=null;if(!state.route&&['routeIntro','materialWrap','explore','summary','handoff'].includes(state.stage))state.stage='choice';if(!state.exploration||typeof state.exploration!=='object')state.exploration={};if(['summary','handoff'].includes(state.stage)&&!ids.every(id=>state.exploration.completed?.includes(id)))state.stage='explore';}}
 catch{state=empty();}
 // Repair unfinished exploration saved before the two-part observation gate existed.
 if(state.route==='onsite'&&state.stage==='explore'&&!state.atNodeTwo){
  state.exploration.mainObserved={...state.exploration.mainObserved};
  state.exploration.completed=(state.exploration.completed||[]).filter(id=>{
   const detail={bottle:'date',marks:'flowers'}[id];
   if(detail&&!state.exploration.details?.[detail]){state.exploration.mainObserved[id]=true;return false;}return true;
  });
 }
 if(state.stage==='brief')state.stage='desk';if(state.stage==='summary')state.stage=state.atNodeTwo?'handoff':'explore';
 state.nodeThree={...empty().nodeThree,...state.nodeThree};
 if(!['A','B'].includes(state.nodeThree.choice))state.nodeThree.choice=null;
 if(!['article','discussion','result'].includes(state.nodeThree.phase))state.nodeThree.phase='article';
 if(state.nodeThree.choice)state.nodeThree.phase='result';
 if(state.nodeThree.phase==='result'&&!state.nodeThree.choice)state.nodeThree.phase='discussion';
 if(!['topic','delivery','production','feedback','ending'].includes(state.storyboardReturnStage))state.storyboardReturnStage='topic';
 state.nodeTwo={...empty().nodeTwo,...state.nodeTwo};
 if(!['A','B'].includes(state.nodeTwo.choice))state.nodeTwo=empty().nodeTwo;
 if(!Number.isInteger(state.nodeTwo.step)||state.nodeTwo.step<0||state.nodeTwo.step>2)state.nodeTwo.step=0;
 if(!Array.isArray(state.nodeTwo.process))state.nodeTwo.process=[];
 if(!Array.isArray(state.nodeTwo.finalShots))state.nodeTwo.finalShots=[];
 if(!Array.isArray(state.nodeTwo.finalComposition))state.nodeTwo.finalComposition=[];
 if(!Number.isInteger(state.nodeTwo.activeFrame)||state.nodeTwo.activeFrame<0||state.nodeTwo.activeFrame>=Math.max(1,state.nodeTwo.finalComposition.length))state.nodeTwo.activeFrame=null;
 const twoStages=['storyboardChoice','storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'];
 if(twoStages.includes(state.stage)&&(!state.route||!ids.every(id=>state.exploration.completed?.includes(id))))state.stage=state.route?'explore':'choice';
 if(['storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'].includes(state.stage)&&!state.nodeTwo.choice)state.stage='storyboardChoice';

 if(state.stage==='materialWrap'&&(state.route!=='onsite'||!ids.every(id=>state.exploration.completed?.includes(id))))state.stage=state.route?'explore':'choice';
 state.nodeFour={...window.VideoNodeFourContent.defaults(),...state.nodeFour};
 if(state.nodeFour.choice&&state.nodeFour.replyShown==null){
  state.nodeFour.replyShown=!(state.nodeFour.replyDueAt>Date.now());
 }
 if(!['A','B'].includes(state.nodeFour.choice))state.nodeFour.choice=null;
 if(!['A','B'].includes(state.nodeFour.draft))state.nodeFour.draft=null;
 state.nodeFour.revealed=Math.max(1,Math.floor(Number(state.nodeFour.revealed)||1));
 if(state.nodeFour.view==='chair')state.nodeFour.view='photo';
 if(!['desktop','chat','photo','balcony'].includes(state.nodeFour.view))state.nodeFour.view='desktop';
 if(state.stage==='ending'&&!state.nodeFour.choice)state.stage='feedback';
 if((['feedback','ending'].includes(state.stage)||(state.stage==='storyboardReview'&&['feedback','ending'].includes(state.storyboardReturnStage)))&&state.nodeThree.deliverySent===false){state.stage='delivery';state.resumeStage='delivery';state.deliveryRecovery=true;}
 if(state.stage!=='desk'||state.route||state.resumeStage)state.deskOpened=true;
 const isDeskOpening=()=>state.stage==='desk'&&!state.deskOpened;
 let materialReviewReturn=state.reviewReturnStage||null,summaryReturnStage=state.summaryFrom||null;
 state.perceptionJourney=window.PerceptionJourney.normalize(state.perceptionJourney);
 function save(){
  const musicStage=state.nodeFour.choice?4:state.nodeThree.choice?3:state.nodeTwo.choice?2:state.route?1:0;
  window.MessageSound?.setMusicStage?.(musicStage);
  try{localStorage.setItem(KEY,JSON.stringify(state));$('saveNotice').hidden=true;}catch{$('saveNotice').hidden=false;}
 }
 function allDone(){return ids.every(id=>state.exploration.completed?.includes(id));}
 function gate(){
  const data=state.exploration,blocked=deskPaused||deskMoving||data.paused||data.transitioning,missing=ids.filter(id=>!data.completed?.includes(id));
  const photoMode=state.route==='ai',viewingPhoto=!!data.active;
  let finishVisit=$('finishFieldVisit');if(!finishVisit){finishVisit=document.createElement('button');finishVisit.id='finishFieldVisit';finishVisit.className='story-text-link';finishVisit.textContent='结束现场观察，整理记录 ›';finishVisit.onclick=()=>finishFieldVisit(finishVisit);$('explorePanel').append(finishVisit);}finishVisit.hidden=state.stage!=='explore'||state.route!=='onsite'||state.atNodeTwo||!!state.reviewReturnStage||!!data.active||!allDone();finishVisit.disabled=!!blocked;
  if(photoMode&&viewingPhoto)state.albumIndex=['','bottle','marks','wear'].indexOf(data.active);
  document.body.dataset.route=state.route||'';
  $('photoCompactClock').textContent=state.atNodeTwo?'第四天':'第一至三天';
  $('photoHeading').hidden=!photoMode;$('photoActions').hidden=!photoMode||!viewingPhoto;
  $('photoHeading').textContent=viewingPhoto?(data.photo?'委托材料 · 阳台旧照片':'委托材料 · '+names[data.active]+'局部照片'):'委托材料 · 老屋照片';
  const localActions=$('softPhoto').parentElement;
  localActions.inert=!!blocked;$('softClose').inert=!!blocked;
  if(photoMode)$('photoActions').append(localActions);else $('softView').querySelector('.soft-top').append(localActions);
  $('background').alt=photoMode?'委托方提供的老屋照片，可查看照片中的物件':'厨房、门框与阳台相连的老屋';
  $('materialsToggle').disabled=!state.route||!!blocked;$('materialsReady').hidden=!allDone();$('materialsSource').textContent=state.route==='onsite'?'现场观察与老人讲述':'委托照片、说明与消息';$('materialsTitle').textContent=state.route==='onsite'?'现场采集 · 选片台':'参考素材 · 选片台';
  $('home').disabled=!!blocked;
  $('openSummary').hidden=!allDone();$('openSummary').disabled=!!blocked;$('openSummary').textContent=state.nodeTwo.complete?'继续制作 ›':state.nodeTwo.choice?'继续分镜设计 ›':'开始设计分镜 ›';
  $('missingItems').textContent=missing.length?'还有'+missing.length+'项材料，等你慢慢整理。':'三项材料已整理。';
  $('materialsChecklist').replaceChildren();for(const id of missing){const row=document.createElement('div');row.className='material-pending';row.dataset.clue=id;row.dataset.number=String(ids.indexOf(id)+1).padStart(2,'0');row.textContent=names[id]+' · 待整理';$('materialsChecklist').append(row);}
  const completed=data.completed||[];[...$('records').children].forEach((record,i)=>{
   const id=record.dataset.clue||completed[i];record.dataset.clue=id;
   if(!record.querySelector('.material-photo')){
    const photo=document.createElement('button');photo.className='material-photo';photo.setAttribute('aria-label','查看'+names[id]+'材料');
    const image=document.createElement('img');image.src='../03素材与提示词/影像/风格试图/'+{bottle:state.route==='onsite'?'../瓶身日期与小红花20261104/C05_soybottle_date_v01.webp':'C05_soybottle_style_S07_bilateral.webp',marks:state.route==='onsite'?'../瓶身日期与小红花20261104/C06_heightmarks_flowers_v04_award_20261126.webp':'C06_heightmarks_style_S02_natural.webp',wear:state.route==='ai'?'C08_oldbalcony_style_S03_upright.webp':'../阳台椅子修订20261104/C07_chair_wear_v01.webp'}[id];image.alt=names[id];const caption=document.createElement('span');caption.textContent=names[id];const number=document.createElement('em');number.className='photo-index';number.textContent=String(ids.indexOf(id)+1).padStart(2,'0');const source=document.createElement('small');source.className='photo-origin';source.textContent=state.route==='ai'?'委托参考':'现场观察';photo.append(image,number,caption,source);record.replaceChildren(photo);
   }
   const button=record.querySelector('button');button.disabled=!!blocked;button.onclick=()=>selectMaterial(id);
  });
  paintBoard();window.VideoNodeTwo?.setPaused(!!blocked);window.VideoWorkspaceLighting?.update(state);if(window.VideoSceneTimeline){const timing=window.VideoSceneTimeline.resolve(state);$('chapterClock').textContent=timing.clock;if(state.stage==='explore'&&!data.active&&timing.narrative&&!state.reviewReturnStage)$('intro').textContent=timing.narrative;$('photoCompactClock').textContent=timing.label;if(state.stage==='explore'&&!data.active&&!blocked)announceBackground('explore:'+state.route+':'+timing.phase+':'+timing.day);}
  const viewing=state.stage==='explore'&&!!data.active;$('hints').hidden=state.stage!=='explore'||viewing||!!blocked||photoMode;
  $('album').hidden=!photoMode||viewingPhoto;$('album').inert=!!blocked;
  document.querySelector('.photo-sheet').inert=photoMode&&!viewingPhoto;
  window.VideoAlbum?.sync({index:state.albumIndex,active:data.active,completed:data.completed,visible:state.stage==='explore'&&photoMode&&!viewingPhoto});
  if(state.stage==='explore'){$('intro').hidden=viewing;$('chapterTitle').closest('.chapter-header').hidden=viewing;}
  window.VideoExplorationGuidance?.sync(state,!!blocked);window.VideoMascot?.sync(state);
 }
 function materialFor(id){const original=materials[state.route]?.[id];if(!original)return null;const m={...original},details=state.exploration.details||{};
  if(state.route==='onsite'&&id==='bottle'&&details.date)m.known+=' 仔细观察瓶身后，辨认到生产日期2022.03.16。';
  if(state.route==='onsite'&&id==='marks'&&details.flowers)m.known+=' 刻线旁的小红花是委托方童年上学得到的奖励贴纸；老人讲起量身高时比较超过哪一朵的习惯。';
  return m;
 }
 function paintBoard(){
  const selected=materialSelection,m=materialFor(selected);
  $('materialsDrawer').classList.toggle('has-selection',!!m);
  $('materialsDrawer').dataset.selected=selected||'';
  document.querySelectorAll('#records .record').forEach(row=>{const on=row.dataset.clue===selected;row.classList.toggle('selected',on);row.querySelector('button').setAttribute('aria-pressed',String(on));});
  $('materialDetails').hidden=!m;$('materialOverview').hidden=!m;$('materialReplay').hidden=!m;
  if(!m){$('materialReadingTitle').textContent='本轮材料';$('materialReadingText').textContent=state.exploration.completed?.length?(state.route==='ai'?'选一张照片，查看委托方的说明。':'选一件物品，查看现场记录。'):'这份记录还没有内容。老屋里的物件，需要从照片和说明中了解，或到现场听人讲起。';$('materialReadingSource').textContent='';}
 }
 function selectMaterial(id){materialSelection=id;paintBoard();showMaterialDetails();}
 function showMaterialDetails(){const m=materialFor(materialSelection);if(!m)return;
  $('materialKnownText').textContent=m.known;
  $('materialDetailSource').textContent='来源 · '+m.source;
  $('materialReadingTitle').textContent=names[materialSelection];$('materialReadingText').textContent=window.VideoCaptions.material(state.route,materialSelection,state.exploration.details);$('materialReadingSource').textContent='';
 }
 function closeMaterials(restore=true){
  const wasOpen=!$('materialsDrawer').hidden;$('materialsDrawer').hidden=true;$('materialReading').hidden=true;
  document.body.classList.remove('materials-open');$('materialsToggle').setAttribute('aria-expanded','false');
  const previous=materialStage;materialStage=null;materialSelection=null;
  if(wasOpen&&restore&&previous==='summary')go('summary');
  if(wasOpen)materialOpener?.focus({preventScroll:true});
 }
 $('photoActions').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.VideoExploration.close();}});
 $('materialsToggle').onclick=()=>{
  if(!$('materialsDrawer').hidden){closeMaterials();return;}
  materialOpener=document.activeElement;materialStage=state.stage;if(state.stage==='summary')go('explore');
  gate();materialSelection=null;paintBoard();
  const windowElement=state.stage==='ending'?document.body:$(state.stage==='explore'?'exploreView':'deskView').querySelector('.scene-window');windowElement.append($('materialsDrawer'));
  $(state.stage==='explore'?'explorePanel':'deskPanel').append($('materialReading'));
  $('materialsDrawer').hidden=false;$('materialReading').hidden=state.stage==='ending';document.body.classList.add('materials-open');$('materialsToggle').setAttribute('aria-expanded','true');$('materialsClose').focus({preventScroll:true});
 };
 $('materialsClose').onclick=()=>closeMaterials();
 $('materialOverview').onclick=()=>{materialSelection=null;paintBoard();};
 $('materialReplay').onclick=async()=>{const id=materialSelection;const previous=state.stage;closeMaterials(false);if(twoStages.includes(previous)||previous==='handoff'||previous==='materialWrap'){materialReviewReturn=previous;state.reviewReturnStage=previous;}await window.VideoExploration.close();go('explore');window.VideoExploration.review(id);};
 document.addEventListener('keydown',e=>{if($('materialsDrawer').hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMaterials();}else if(e.key==='Tab'){
  const items=[...$('materialsDrawer').querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled&&b.getClientRects().length);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }},true);
 function summary(){
  $('returnExplore').textContent=(twoStages.includes(summaryReturnStage)||summaryReturnStage==='handoff')?'返回分镜工作台':'返回材料回看';
  $('enterStoryboard').textContent=state.nodeTwo.complete?'返回制作':state.nodeTwo.choice?'继续分镜设计':'进入分镜设计';
  $('summaryHeading').textContent=state.route==='ai'?'来自照片与委托方说明的材料':'来自现场观察与老人讲述的材料';
  $('summaryIntro').textContent=state.route==='ai'?'空瓶、刻痕和阳台椅子的照片与委托方说明，整理在这里。':'这里汇总了三件物品的现场观察和老人讲述。';
  $('summaryCards').replaceChildren();for(const id of ids){const m=materialFor(id),source=m.source,card=document.createElement('article');card.className='summary-card';const h=document.createElement('h3');h.textContent=names[id];const dl=document.createElement('dl');for(const [label,text] of [['已确认',m.known],['信息来源',source]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=text;dl.append(dt,dd);}const b=document.createElement('button');b.textContent='回看这项材料';b.onclick=()=>{go('explore');window.VideoExploration.review(id);};card.append(h,dl,b);$('summaryCards').append(card);}
 }
 function announceBackground(key){
  if(key===timeKey)return;
  timeKey=key;clearTimeout(timeHideTimer);clearTimeout(timeEndTimer);
  const card=$('timeCard');card.classList.remove('is-time-fading');card.hidden=!key;
  if(!key)return;
  timeHideTimer=setTimeout(()=>{card.classList.add('is-time-fading');timeEndTimer=setTimeout(()=>{card.hidden=true;},450);},4000);
 }
 function render(){
  window.MessageSound?.setActive(true);
  if(['deliveryPreparation','delivery','feedback'].includes(state.stage))window.MessageSound?.warmChat();
  if(['productionAfternoon','deliveryPreparation','delivery'].includes(state.stage))window.MessageSound?.warmDelivery();
  window.MessageSound?.setOldHouse?.(state.stage==='explore'&&state.route==='onsite'&&!state.atNodeTwo&&!state.reviewReturnStage);
  const stage=state.stage,opening=isDeskOpening(),exploring=stage==='explore',summing=stage==='summary';$('deskView').hidden=exploring||summing;$('exploreView').hidden=!exploring;$('summaryView').hidden=!summing;
  document.body.dataset.stage=stage;let recovery=$('deliveryRecovery');if(!recovery){recovery=document.createElement('p');recovery.id='deliveryRecovery';recovery.setAttribute('role','status');document.querySelector('main').prepend(recovery);}recovery.hidden=!(state.deliveryRecovery&&stage==='delivery'&&state.nodeThree.deliverySent===false);recovery.textContent='交付状态尚未完成，已返回交付页面。之前的分镜和回应记录仍保留。';
  if(!summing)$(exploring?'exploreView':'deskView').querySelector('.scene-window').append($('timeCard'));
  document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=opening||p.dataset.panel!==stage);
  $('deskOpening').hidden=!opening;
  if(!deskMoving){
   $('deskView').classList.toggle('is-opening-closed',opening);
   $('deskShutter').classList.toggle('is-active',opening||deskPaused);
   $('deskView').querySelector('.scene').inert=opening||deskPaused;
   $('deskCord').setAttribute('aria-label',opening?'拉动百叶窗，进入工作室':deskPaused?'拉动百叶窗，继续体验':'拉动百叶窗，暂停体验');
  }
  const header=$('chapterTitle').closest('.chapter-header');
  header.hidden=opening||stage==='routeIntro';
  if(exploring){$('narrator').after($('readingPanel'));$('explorePanel').prepend(header);header.after($('intro'));}
  else if(summing)$('summaryView').prepend(header);
  else $('deskPanel').prepend(header);
  const titles={desk:'一份老屋的委托',brief:'打开委托',choice:'决定制作路线',routeIntro:'开始了解老屋',materialWrap:'整理现场记录',explore:state.route==='ai'?'从委托材料中探索':'到老屋现场观察',summary:'把材料整理清楚',handoff:'节点二 · 分镜脚本设计',storyboardChoice:'节点二 · 分镜脚本设计',storyboardProcess:'节点二 · 分镜脚本设计',storyboardResult:'节点二 · 分镜脚本设计',production:'节点三 · 制作间隙',topic:'节点三 · 行业讨论',storyboardReview:'回看我的分镜',productionContinue:'制作继续',productionMidday:'制作继续',productionAfternoon:'制作继续',deliveryPreparation:'交付前整理',delivery:'影片交付',feedback:'交付次日 · 客户消息',ending:'本次创作路径'};$('chapterTitle').textContent=titles[stage];
  const timing=window.VideoSceneTimeline.resolve(state);$('chapterClock').textContent=timing.clock;
  announceBackground(opening||summing?null:(exploring?'explore:'+state.route:'workspace')+':'+timing.phase+':'+timing.day);
  if(stage==='desk')$('openCommission').textContent=state.route?'继续当前体验 ›':'继续 ›';
  if(stage==='routeIntro'){$('routeHeading').textContent=state.route==='ai'?'照片陆续发来':'约好一次到访';$('routeDescription').textContent=state.route==='ai'?'第一批照片和说明发来了。接下来的三天，你从这些材料里了解老屋，把不清楚的问题留在消息里，等待委托方回复。':'第一天，你和委托方协调好到访。第二天上午，你来到老屋，观察留下的物件，也向老人问起它们的来历。';$('enterExplore').textContent='继续 ›';
   const route=state.route;
   explorationImage()?.done.then(ready=>{if(ready&&state.route===route)window.VideoExploration.warm(route);});
   if(route==='onsite')window.VideoWorkspaceLighting.warmReturn();
  }
  if(exploring)$('softClose').textContent=state.route==='ai'?'返回照片':'返回全景';
  if(stage==='materialWrap')$('materialWrapText').textContent=timing.narrative;
  if(summing)summary();
  window.VideoNodeTwo?.render(state);window.VideoNodeThree?.render(state);window.VideoNodeFour?.render(state);window.VideoWorkstationMonitor?.sync(state);gate();window.VideoPerception?.sync(state);
 }
 // Move only far enough to reveal the current caption and its controls. Keep
 // the scene's original size and leave scrolling alone during ordinary renders.
 let readingFrame=0;
 function fitReadingPosition(){
  if(window.GameplayViewport){window.GameplayViewport.align();return;}
  cancelAnimationFrame(readingFrame);
  readingFrame=requestAnimationFrame(()=>{
   if(deskPaused||isDeskOpening())return;
   const panel=state.stage==='explore'?$('explorePanel'):$('deskPanel');
   if(!panel||panel.hidden||!panel.getClientRects().length)return;
   const bounds=panel.getBoundingClientRect(),margin=16;
   const delta=bounds.height>innerHeight-margin*2?bounds.top-margin:
    bounds.bottom>innerHeight-margin?bounds.bottom-innerHeight+margin:
    bounds.top<margin?bounds.top-margin:0;
   if(Math.abs(delta)>1)window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  });
 }
 function go(stage){state.stage=stage;if(stage!=='desk'&&stage!=='summary')state.resumeStage=stage;save();render();$('chapterTitle').setAttribute('tabindex','-1');(stage==='ending'?document.querySelector('#veReadingTitle'):$('chapterTitle'))?.focus({preventScroll:true});if(stage==='ending'||stage==='summary')window.scrollTo({top:0,behavior:'instant'});else fitReadingPosition();}
 $('openCommission').onclick=()=>{if(isDeskOpening()||deskPaused||deskMoving)return;go(state.route?(state.atNodeTwo?(twoStages.includes(state.resumeStage)?state.resumeStage:'handoff'):(state.route==='onsite'&&allDone()?'materialWrap':state.resumeStage==='routeIntro'?'routeIntro':'explore')):'choice');};
 $('home').onclick=async()=>{if($('home').disabled)return;closeMaterials(false);await window.VideoExploration.close();location.href='../../index.html#opened';};
 document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{if(state.route)return;state.route=b.dataset.route;state.exploration={route:state.route,completed:[],drafts:{},light:'day',active:null,step:-1,photo:false,busy:false};window.VideoExploration.load(state.exploration,state.route);go('routeIntro');window.MascotInteraction?.confirm('smile');});
 const assets=window.VideoSceneAssets;
 async function finishFieldVisit(button){
  if(!allDone()||state.exploration.active||state.stage!=='explore')return;
  const night=assets?.get(window.VideoWorkspaceLighting.source({...state,stage:'materialWrap'}),'high');
  if(night&&!night.ready){
   const scene=$('exploreView').querySelector('.scene-window');
   button.disabled=true;assets.status(scene,'正在准备工作室画面…');
   const ready=await night.done;button.disabled=false;
   assets.status(scene,ready?'':'工作室画面暂未加载成功，请再试一次。');
   if(!ready||state.stage!=='explore'||state.exploration.active)return;
  }
  go('materialWrap');
 }
 function explorationImage(){
  return assets?.get(window.VideoWorkspaceLighting.source({...state,stage:'explore'}),'high');
 }
 $('enterExplore').onclick=async()=>{
  const button=$('enterExplore'),scene=$('deskView').querySelector('.scene-window');
  const entry=explorationImage();
  if(entry&&!entry.ready){
   button.disabled=true;assets.status(scene,'正在加载老屋画面…');
   const ready=await entry.done;button.disabled=false;
   assets.status(scene,ready?'':'老屋画面暂未加载成功，请再点「继续」重试。');
   if(!ready||state.stage!=='routeIntro')return;
  }
  go('explore');
 };
 $('openSummary').onclick=async()=>{if(allDone()&&!$('openSummary').disabled){const continuation=state.reviewReturnStage||state.stage;closeMaterials(false);await window.VideoExploration.close();state.atNodeTwo=true;go(state.nodeTwo.complete?(twoStages.includes(continuation)?continuation:'production'):state.nodeTwo.choice?(state.nodeTwo.finalShots.length?'storyboardResult':'storyboardProcess'):'storyboardChoice');}};$('returnExplore').onclick=()=>go((twoStages.includes(summaryReturnStage)||summaryReturnStage==='handoff')?summaryReturnStage:'explore');
 $('enterStoryboard').onclick=()=>{if(allDone()){state.atNodeTwo=true;go(state.nodeTwo.complete?'production':state.nodeTwo.choice?(twoStages.includes(state.resumeStage)?state.resumeStage:state.nodeTwo.finalShots.length?'storyboardResult':'storyboardProcess'):'handoff');}};$('returnSummary').onclick=()=>$('materialsToggle').onclick();
 $('restart').onclick=()=>{closeMaterials();$('restartDialog').showModal();};$('cancelRestart').onclick=()=>$('restartDialog').close();$('confirmRestart').onclick=()=>{try{localStorage.removeItem(KEY);localStorage.removeItem('liuhen.video.commission.v1');}catch{}location.href='commission.html';};
 $('deskCord').onclick=async()=>{
  if(deskMoving)return;
  if(isDeskOpening()){
   const cord=$('deskCord');
   deskMoving=true;cord.disabled=true;
   const scene=$('deskView').querySelector('.scene-window');
   const sources=[window.VideoWorkspaceLighting.source(state),...Array.from(scene.querySelectorAll('.blind-layer,.blind-cord,#deskShutter img'),img=>img.src)];
   const pending=assets?sources.filter(Boolean).map(source=>assets.get(source,'high')).filter(entry=>!entry.ready):[];
   if(pending.length){
    assets.status(scene,'正在加载工作室画面…');
    const ready=(await Promise.all(pending.map(entry=>entry.done))).every(Boolean);
    assets.status(scene,ready?'':'工作室画面暂未加载成功，请再拉一次重试。');
    if(!ready){deskMoving=false;cord.disabled=false;return;}
   }
   $('deskView').classList.remove('is-opening-closed');
   $('deskShutter').classList.remove('is-active');
   window.MessageSound?.playBlind(true);
   const finishOpening=()=>{
    deskMoving=false;cord.disabled=false;
    state.deskOpened=true;save();render();
    $('openCommission').focus({preventScroll:true});
    fitReadingPosition();
   };
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)finishOpening();
   else deskTimer=setTimeout(finishOpening,760);
   return;
  }
  deskMoving=true;deskPaused=!deskPaused;$('deskCord').disabled=true;$('deskCord').setAttribute('aria-pressed',String(deskPaused));$('deskCord').setAttribute('aria-label',deskPaused?'拉动百叶窗，继续体验':'拉动百叶窗，暂停体验');$('deskShutter').classList.toggle('is-active',deskPaused);window.MessageSound?.playBlind(!deskPaused);$('deskPauseMessage').hidden=true;$('deskPanel').inert=deskPaused;$('deskView').querySelector('.scene').inert=deskPaused;document.body.classList.toggle('desk-paused',deskPaused);
  if(deskPaused){
   window.VideoNodeThree?.setDeliveryPaused(true);
   window.VideoNodeFour?.pauseReply();
  }
  gate();clearTimeout(deskTimer);
  const finish=()=>{
   deskMoving=false;$('deskCord').disabled=false;$('deskPauseMessage').hidden=!deskPaused;gate();
   if(!deskPaused){
    window.VideoNodeThree?.setDeliveryPaused(false);
    window.VideoNodeFour?.resumeReply();
   }
  };
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();else deskTimer=setTimeout(finish,760);
 };
 window.VIDEO_PERCEPTION_BRIDGE={getState:()=>state,save,render};
 window.VIDEO_NODE_TWO={getState:()=>state,go,update(patch){state.nodeTwo={...state.nodeTwo,...patch};save();},openMaterial(id){$('materialsToggle').onclick();selectMaterial(id);}};
 window.VIDEO_NODE_THREE={getState:()=>state,go,update(patch){state.nodeThree={...state.nodeThree,...patch};save();},review(){state.storyboardReturnStage=state.stage;save();go('storyboardReview');},returnReview(){go(state.storyboardReturnStage||'topic');}};
 window.VIDEO_NODE_FOUR={getState:()=>state,go,update(patch){if(state.nodeFour.choice&&patch.choice&&patch.choice!==state.nodeFour.choice)return;state.nodeFour={...state.nodeFour,...patch};save();},review(){state.storyboardReturnStage=state.stage;save();go('storyboardReview');}};
 window.VIDEO_NODE_ONE={albumChanged(index){state.albumIndex=index;save();window.VideoExplorationGuidance?.sync(state,deskPaused||deskMoving||state.exploration.paused||state.exploration.transitioning);},assetBase:'../03素材与提示词/影像/',onChange(data){if(!mounted||!state.route)return;state.exploration=data;save();gate();if(materialReviewReturn&&!data.active){const back=materialReviewReturn;materialReviewReturn=null;state.reviewReturnStage=null;go(back);}},mount(){
  const restored=window.VideoExploration.load(state.exploration,state.route||'ai');
  mounted=true;
  if(!restored){state.exploration=window.VideoExploration.snapshot();save();}
  render();
  $('deskCord').disabled=false;
 }};
})();



