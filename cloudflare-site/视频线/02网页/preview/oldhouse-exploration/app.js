(() => {
 'use strict';
 const $=id=>document.getElementById(id), story=window.VIDEO_NODE_ONE||null, base=story?.assetBase||'../../../03素材与提示词/影像/';
 const sceneElement=$('background').closest('.scene');
 const assets=window.VideoSceneAssets;
 const clues={
 bottle:{title:'厨房 · 空酱油瓶',image:'C05_soybottle_style_S07_bilateral.webp',region:[43,16,12,13],observation:'空瓶的瓶盖下缘，两侧留着干涸的深色痕迹。',ai:['材料附注｜搬家时，妈妈特意说这个瓶子要带走。','你的询问｜她为什么想留下它？','委托方｜以前是爸爸常用的。爸爸走后，她一直没扔，具体原因我也没问过。'],onsite:['老人｜他以前倒完，总要在锅边磕一下，还是会流下来。','你的询问｜现在还会用它吗？','老人｜不用了。洗厨房的时候，就把它挪一挪。'],record:{ai:'确认它与已故丈夫有关、老人希望保留；瓶口痕迹的形成时间与老人完整的解释仍未知。',onsite:'记录了倒完后的动作，以及空瓶仍被挪动的讲述；留下它的全部原因仍未知，也没有拍到过去的动作。'}},
 marks:{title:'门口 · 身高刻痕',image:'C06_heightmarks_style_S02_natural.webp',region:[34,18,5,47],observation:'门框窄木面上有几道细浅刻线，高低不同，部分靠得很近。',ai:['委托方｜小时候妈妈给我量身高，就画在这里。','你的询问｜最高的这一道是什么时候画的？','委托方｜大概初中吧，记不清了。旁边有些也可能是后来给我女儿画的。'],onsite:['老人｜量的时候总踮脚，还以为我看不见。','现场询问｜你又问起另一道刻痕。','老人｜这道是她的，还是后来孩子的……记混了。'],record:{ai:'确认这里记录过家人的成长；具体年份与每一道对应的人没有确认。',onsite:'记录了量身高的生活片段与辨认过程；年份和人物仍不完整。'}},
 wear:{title:'阳台 · 椅子与墙面',image:'../阳台椅子修订20261104/C07_chair_wear_v01.webp',region:[23,27,6,8],observation:'椅背旁边露出一小段断续的墙面擦痕，位置接近椅背上缘。',ai:['我的想法｜放在窗边，也许是平时晒太阳坐的。'],onsite:['你的询问｜椅背旁边这点印子，是怎么留下的？','老人｜坐下、起来的时候，椅子有时往后碰一点。一直放这儿，慢慢就磨出来了。','你的询问｜您平时坐在这儿做些什么？','老人｜下午坐一会儿，看楼下的人回来。有时候没什么事，也坐着。'],record:{ai:'委托照片中，阳台墙边放着一把椅子，用途尚未确认。“晒太阳”是自己的猜测，没有取得老人的讲述。',onsite:'现场发现椅背旁的磨痕，老人解释了椅子日常碰墙的过程，并讲起下午坐着看楼下的习惯；不推断她对搬家的态度。'}}
 };
 let route='ai',active=null,light='day',paused=false,blindTransitioning=false,blindTimer=null,pauseFocus=null;
 const states={ai:{},onsite:{}};
 const bg={day:'风格试图/C02_oldhouse_chair_v01.webp',noon:'阳台椅子修订20261104/house_noon_chair_v01.webp',dusk:'阳台椅子修订20261104/house_evening_chair_v01.webp'};
 function render(){
  $('ai').setAttribute('aria-pressed',String(route==='ai'));$('onsite').setAttribute('aria-pressed',String(route==='onsite'));
  $('intro').textContent=route==='ai'?'照片里，厨房、门口与阳台还连在一起。家人的说明，让这些物件慢慢有了各自的来历。':'厨房、门边和阳台连在一起。空瓶还在台面上，门边留着刻线，阳台墙边仍放着椅子。';
  syncControls();$('light').value=route==='ai'?'day':light;
  if(!story)$('background').src=base+bg[route==='ai'?'day':light];
  $('source').textContent=route==='ai'?'委托照片 · 固定拍摄时光线':'现场探索 · 环境预览';
  $('records').replaceChildren();const ids=Object.keys(states[route]);$('empty').hidden=ids.length>0;$('complete').hidden=ids.length!==3;
  for(const id of ids){const block=document.createElement('article');block.className='record';block.dataset.clue=id;const h=document.createElement('h3');h.textContent=clues[id].title;const p=document.createElement('p');p.textContent=clues[id].record[route];block.append(h,p);$('records').append(block);}
  if(story)$('complete').textContent='三项材料已整理，可以查看汇总。';
  notify();
 }
 let softStep=-1,softOpener=null,photoOpen=false,closing=false,imageRequest=0;
 const fieldImages={
  bottle:'瓶身日期与小红花20261104/C05_soybottle_date_v01.webp',
  marks:'瓶身日期与小红花20261104/C06_heightmarks_flowers_v04_award_20261126.webp'
 };
 const fieldRegions={bottle:[43,7,13,14],marks:[36,17,7,48]};
 function objectImage(id,kind,detail){
  if(detail?.id==='flowers')return base+'瓶身日期与小红花20261104/C06_flowers_close_v03_award_20261126.webp';
  if(kind==='onsite'&&fieldImages[id])return base+fieldImages[id];
  if(kind==='ai'&&id==='wear')return base+'风格试图/C08_oldbalcony_style_S03_upright.webp';
  return base+'风格试图/'+clues[id].image;
 }
 function previewImage(source){
  const preview=window.VideoFieldPreviews?.[source.split('/').at(-1)];
  return preview&&assets?.get(preview,'high');
 }
 function swapObject(current,image,source,alt,preview){
  if(current!==image){
   current.removeAttribute('id');
   image.id='softObject';
   current.replaceWith(image);
  }
  image.alt=alt;
  image.dataset.source=source;
  image.dataset.preview=String(preview);
 }
 function showObjectImage(source,alt){
  const current=$('softObject'),entry=assets?.get(source,'high');
  if(entry?.ready){swapObject(current,entry.image,source,alt,false);return;}
  const preview=previewImage(source);
  if(preview?.ready){
   swapObject(current,preview.image,source,alt,true);
   entry.done.then(ready=>{
    const visible=$('softObject');
    if(ready&&visible===preview.image&&visible.dataset.source===source)swapObject(visible,entry.image,source,visible.alt,false);
   });
  }else if(!entry){
   if(current.src!==new URL(source,document.baseURI).href)current.src=source;
   current.alt=alt;
  }
 }
 function prepareReadable(source){
  const full=assets.get(source,'high'),preview=previewImage(source);
  if(full.ready||preview?.ready)return null;
  if(!preview)return full.done;
  return Promise.race([
   full.done.then(ready=>ready||preview.done),
   preview.done.then(ready=>ready||full.done)
  ]);
 }
 function withImage(source,action,noticeHost=sceneElement.parentElement){
  const request=++imageRequest;
  const pending=assets?[source].flat().map(prepareReadable).filter(Boolean):[];
  if(!pending.length){assets?.status(noticeHost,'');action();return Promise.resolve(true);}
  const noticeTimer=setTimeout(()=>{
   if(request===imageRequest)assets.status(noticeHost,'正在加载画面…');
  },180);
  return Promise.all(pending).then(results=>{
   clearTimeout(noticeTimer);
   if(request!==imageRequest)return false;
   const ready=results.every(Boolean);
   assets.status(noticeHost,ready?'':'画面暂未加载成功，请再点一次重试。');
   if(ready)action();
   return ready;
  });
 }
 function clearImageWait(){
  imageRequest++;
  assets?.status(sceneElement.parentElement,'');
 }
 const narrow=matchMedia('(max-width:650px)'),caption=document.querySelector('.soft-caption');
 function syncControls(){const busy=paused||blindTransitioning||!$('softView').hidden;for(const id of ['ai','onsite','hints'])$(id).disabled=busy;$('light').disabled=!!story||busy||route==='ai';}
 function layoutCaption(){const open=!$('softView').hidden;((story||narrow.matches)?$('readingPanel'):$('softView')).append(caption);$('readingPanel').hidden=!open||(!story&&!narrow.matches);}
 narrow.addEventListener('change',layoutCaption);
 const drafts={ai:{},onsite:{}};
 const photoSeen={ai:false,onsite:false};
 const traceNames={bottle:'观察瓶口',marks:'观察刻线',wear:'观察磨痕'};
 function lastStep(){return active?clues[active][route].length:3;}
 function softPaint(voiceGesture=false){
  clearImageWait();
  const c=clues[active],chairPhoto=active==='wear'&&route==='ai';
  const text=photoOpen?'旧照片｜照片中，木椅靠近阳台墙面摆放。':softStep<0?(story&&route==='ai'?(chairPhoto?'看看照片中的椅子。':'在照片中寻找留下的痕迹。'):'在近景中寻找留下的痕迹。'):softStep===0?'观察｜'+(chairPhoto?'阳台墙边放着一把椅子，旁边是窗户。':c.observation):c[route][softStep-1];
  const parts=text.split('｜'),who=parts.length>1?parts.shift():'',body=parts.join('｜'),asking=who==='你的询问'||who==='现场询问';
  caption.classList.toggle('is-question',asking&&!story);
  caption.classList.toggle('is-awaiting',softStep<0);
  $('narrator').hidden=!!story||!asking;$('narratorSpeaker').textContent=who==='现场询问'?'我的行动':'我的询问';$('narratorText').textContent=asking?body:'';
  $('softText').replaceChildren();const speaker=document.createElement('small'),line=document.createElement('p');
  if(story&&window.VideoSpeakerIcons)window.VideoSpeakerIcons.render(speaker,who);
  else speaker.textContent=story?(who==='你的询问'?'我的询问':who==='现场询问'?'我的行动':who):(asking?'':who);
  line.textContent=story?body:(asking?'':body);$('softText').append(speaker,line);
  $('softView').dataset.route=route;$('softTrace').hidden=softStep>=0||photoOpen;$('softPrevious').hidden=softStep<=0||photoOpen;$('softNext').hidden=softStep<0||photoOpen;
  $('softPhoto').hidden=true;$('softPhoto').textContent=photoOpen?'返回磨痕近景':'查看旧照片';$('softPhoto').setAttribute('aria-pressed',String(photoOpen));
  if(story&&route==='ai'&&photoOpen)$('softPhoto').textContent='返回局部照片';
  const detail=window.VideoFieldDetails?.snapshot().detailView;
  showObjectImage(objectImage(active,route,detail),detail?.id==='flowers'?'门框刻线旁的两枚旧小红花':photoOpen?'委托旧照片：木椅位于阳台墙边':c.title+'近景');
  $('softSource').textContent=photoOpen?'委托旧照片 · 固定拍摄时光线':route==='ai'?'委托照片 · 材料与消息':'现场观察 · 老人讲述';
  $('softNext').textContent=softStep===lastStep()?(states[route][active]?(route==='ai'?'返回材料':'返回老屋'):'保存记录并返回'):softStep===0?(states[route][active]?'回看下一段':chairPhoto?'继续记录':route==='ai'?'查阅说明与消息':active==='wear'?'询问老人':'听老人讲述'):states[route][active]?'回看下一段':'继续';
  if(story){$('softClose').textContent=route==='ai'?'返回照片':'返回全景';if(softStep===lastStep())$('softNext').textContent=states[route][active]?(route==='ai'?'返回照片':'返回全景'):'记录并返回';}
  if(route==='onsite'&&['bottle','marks'].includes(active)&&!states[route][active]&&softStep===lastStep())$('softNext').textContent='记下讲述，继续观察';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('softText').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'ease-out'});
  window.VideoFieldDetails?.sync({route,active,step:softStep,completed:!!states[route][active],
   prepareFlowers:action=>withImage(objectImage(active,route,{id:'flowers'}),action),
   finish(){states[route][active]=true;closeSoft();}},softPaint);
  if(story&&window.VideoCaptionBacktrack&&!window.VideoFieldDetails?.snapshot().detailView){
   const steps=['物件近景','物件观察',...c[route].map((_,index)=>'第'+(index+1)+'段材料')];
   window.VideoCaptionBacktrack.paint(caption,steps,photoOpen?-1:softStep+1,index=>{
    if(closing||paused||blindTransitioning||photoOpen)return;
    softStep=index-1;softPaint(true);
    (softStep<0?$('softTrace'):$('softNext')).focus({preventScroll:true});
   });
  }
  window.VideoFieldVoice?.sync({route,active,step:softStep,autoplay:voiceGesture===true});
  notify();
 }
 function openSoft(id,saved){
  if(closing||paused||blindTransitioning||!clues[id])return Promise.resolve(false);
  const openingRoute=route,opener=document.activeElement,source=objectImage(id,route);
  const detail=route==='onsite'&&id==='marks'&&saved?.detailView?.id==='flowers'?saved.detailView:null;
  const enter=()=>{
  if(closing||paused||blindTransitioning||route!==openingRoute)return;
  if(saved)window.VideoFieldDetails?.load(saved,route);
  else window.VideoFieldDetails?.resetView();
  active=id;softOpener=opener;photoOpen=false;
  softStep=saved&&Number.isInteger(saved.step)&&saved.step>=-1&&saved.step<=lastStep()?saved.step:states[route][id]?0:(drafts[route][id]??-1);
  $('softTitle').textContent=id==='wear'&&route==='ai'?'阳台 · 椅子':clues[id].title;$('softView').hidden=false;
  const region=route==='onsite'?fieldRegions[id]:id==='wear'?[27,30,30,57]:null;
  const [x,y,w,h]=region||clues[id].region;Object.assign($('softTrace').style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});const traceName=id==='wear'&&route==='ai'?'观察椅子':traceNames[id];$('softTraceLabel').textContent=traceName;$('softTrace').setAttribute('aria-label',traceName);
  sceneElement.classList.add('observing');document.querySelectorAll('.hotspot').forEach(b=>b.inert=true);layoutCaption();syncControls();softPaint();
  const firstControl=story?[$('softTrace'),$('softNext')].find(button=>!button.hidden):null;
  (firstControl||$('softClose')).focus({preventScroll:true});
  window.VideoFieldVoice?.warm(route,id);
  if(route==='onsite'&&id==='marks')assets?.get(objectImage(id,route,{id:'flowers'}));
  };
  return withImage(detail?[source,objectImage(id,route,detail)]:source,enter);
 }
 let closePromise=null;
 function closeSoft(){
  clearImageWait();
  window.VideoFieldVoice?.stop();
  if(closing)return closePromise;if($('softView').hidden)return Promise.resolve();closing=true;drafts[route][active]=softStep;
  closePromise=new Promise(resolve=>{
   const finish=()=>{window.VideoFieldDetails?.resetView();$('softView').hidden=true;$('readingPanel').hidden=true;$('narrator').hidden=true;$('softView').classList.remove('leaving');sceneElement.classList.remove('observing');document.querySelectorAll('.hotspot').forEach(b=>b.inert=false);render();closing=false;softOpener?.focus();resolve();};
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}$('softView').classList.add('leaving');setTimeout(finish,240);
  });return closePromise;
 }
 $('softTrace').onclick=()=>{softStep=0;softPaint();$('softNext').focus();};$('softClose').onclick=closeSoft;
 $('softNext').onclick=()=>{if(softStep<lastStep()){softStep++;softPaint(true);}else if(!states[route][active]&&window.VideoFieldDetails?.finishMain(route,active)){softStep=-1;softPaint();}else{states[route][active]=true;closeSoft();}};
 $('softPrevious').onclick=()=>{softStep--;softPaint(true);if(softStep===0)$('softNext').focus();};
 $('softPhoto').onclick=()=>{photoOpen=!photoOpen;if(photoOpen)photoSeen[route]=true;softPaint();};
 function softKeys(e){if($('softView').hidden||paused||blindTransitioning)return;if(e.key==='Escape'){e.preventDefault();closeSoft();}if(e.key==='Tab'&&!story){const buttons=[...$('softView').querySelectorAll('button'),...$('readingPanel').querySelectorAll('button'),$('blindCord')].filter(b=>!b.disabled&&b.getClientRects().length>0);const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
 $('softView').onkeydown=softKeys;$('readingPanel').onkeydown=softKeys;$('blindCord').onkeydown=softKeys;
 $('blindCord').onclick=()=>{
  if(blindTransitioning||closing)return;blindTransitioning=true;paused=!paused;const scene=sceneElement;
  if(paused)pauseFocus=document.activeElement;
  $('blindCord').disabled=true;$('blindCord').setAttribute('aria-pressed',String(paused));$('blindCord').setAttribute('aria-label',paused?'拉动百叶窗，继续体验':'拉动百叶窗，暂停体验');
  $('pauseShutter').classList.toggle('is-active',paused);window.MessageSound?.playBlind(!paused);$('pauseShutter').setAttribute('aria-hidden',String(!paused));$('pauseMessage').hidden=true;
  scene.inert=true;$('readingPanel').inert=true;$('narrator').inert=true;document.body.classList.toggle('blinds-paused',paused);syncControls();
  clearTimeout(blindTimer);const finish=()=>{blindTransitioning=false;$('blindCord').disabled=false;$('pauseMessage').hidden=!paused;scene.inert=paused;$('readingPanel').inert=paused;$('narrator').inert=paused;syncControls();notify();if(!paused&&pauseFocus?.isConnected&&!pauseFocus.disabled)pauseFocus.focus();};
  notify();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else blindTimer=setTimeout(finish,760);
 };
 $('ai').onclick=()=>{route='ai';render();};$('onsite').onclick=()=>{route='onsite';render();};
 document.querySelectorAll('[data-clue]').forEach(b=>b.onclick=()=>openSoft(b.dataset.clue));
 $('hints').onclick=()=>{const on=$('hints').getAttribute('aria-pressed')!=='true';$('hints').setAttribute('aria-pressed',String(on));sceneElement.classList.toggle('show-hints',on);};
 $('light').onchange=()=>{light=$('light').value;render();};
 for(const img of document.images){
  const showImageError=()=>{
   if(img.currentSrc||img.getAttribute('src')||img.getAttribute('srcset'))$('assetError').hidden=false;
  };
  img.addEventListener('error',showImageError);
  if(img.complete&&img.naturalWidth===0)showImageError();
 }
 function snapshot(){return {...window.VideoFieldDetails?.snapshot(),route,completed:Object.keys(states[route]),drafts:{...drafts[route]},active:$('softView').hidden?null:active,step:softStep,photo:photoOpen,sawOldPhoto:photoSeen[route],light,paused,transitioning:blindTransitioning,busy:paused||blindTransitioning||!$('softView').hidden};}
 function notify(){story?.onChange?.(snapshot());}
 if(story)window.VideoExploration={
  load(data={},selected='ai'){
   route=selected==='onsite'?'onsite':'ai';states[route]={};drafts[route]={};window.VideoFieldDetails?.load(data,route);
   photoSeen[route]=data.sawOldPhoto===true;
   for(const id of Array.isArray(data.completed)?data.completed:[])if(clues[id])states[route][id]=true;
   for(const [id,value] of Object.entries(data.drafts||{}))if(clues[id]&&Number.isInteger(value)&&value>=-1&&value<=clues[id][route].length)drafts[route][id]=value;
   light=route==='ai'?'day':(Object.hasOwn(bg,data.light)?data.light:'day');render();
   if(clues[data.active])return openSoft(data.active,data);
  },snapshot,close:closeSoft,
  warm(kind){
   for(const id of Object.keys(clues)){
    const source=objectImage(id,kind);
    assets?.get(source);previewImage(source);
   }
   if(kind==='onsite'){
    const flowers=objectImage('marks',kind,{id:'flowers'});
    assets?.get(flowers);previewImage(flowers);
    window.VideoFieldVoice?.warmFirstLines();
   }
  },
  open:id=>openSoft(id),review:id=>{if(clues[id]&&states[route][id])return openSoft(id);}
 };
 render();
})();

