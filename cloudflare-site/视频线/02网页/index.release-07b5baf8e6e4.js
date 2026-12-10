// preview/oldhouse-exploration/app.js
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
 function showObjectImage(source,alt){
  const current=$('softObject'),entry=assets?.get(source,'high');
  if(entry?.ready&&entry.image!==current){
   current.removeAttribute('id');
   entry.image.id='softObject';
   current.replaceWith(entry.image);
  }else if(!entry&&current.src!==new URL(source,document.baseURI).href)current.src=source;
  $('softObject').alt=alt;
 }
 function withImage(source,action,noticeHost=sceneElement.parentElement){
  const request=++imageRequest;
  const pending=assets?[source].flat().map(url=>assets.get(url,'high')).filter(entry=>!entry.ready):[];
  if(!pending.length){assets?.status(noticeHost,'');action();return Promise.resolve(true);}
  const noticeTimer=setTimeout(()=>{
   if(request===imageRequest)assets.status(noticeHost,'正在加载画面…');
  },180);
  return Promise.all(pending.map(entry=>entry.done)).then(results=>{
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
   for(const id of Object.keys(clues))assets?.get(objectImage(id,kind));
   if(kind==='onsite'){
    assets?.get(objectImage('marks',kind,{id:'flowers'}));
    window.VideoFieldVoice?.warmFirstLines();
   }
  },
  open:id=>openSoft(id),review:id=>{if(clues[id]&&states[route][id])return openSoft(id);}
 };
 render();
})();


;
// ai-carousel.js
(() => {
 'use strict';
 const base='../03素材与提示词/影像/';
 const photos=[
  {name:'老屋全景',file:'风格试图/C02_oldhouse_chair_v01.webp',ratio:1672/940,description:'委托方发来的老屋照片。厨房、门框与阳台留在同一个画面里。',traces:true},
  {name:'厨房 · 空酱油瓶',file:'风格试图/C05_soybottle_style_S07_bilateral.webp',ratio:4/3,description:'空瓶的瓶盖下缘，两侧留着干涸的深色痕迹。'},
  {name:'门口 · 身高刻痕',file:'风格试图/C06_heightmarks_style_S02_natural.webp',ratio:4/3,description:'门框上留着几道高低不一的细线。照片没有注明每道线对应的人和年份。'},
  {name:'阳台 · 椅子',file:'风格试图/C08_oldbalcony_style_S03_upright.webp',ratio:4/3,description:'阳台墙边放着一把椅子，旁边是窗户。'}
 ];
 const $=id=>document.getElementById('album'+id[0].toUpperCase()+id.slice(1)),deck=$('deck'),assets=window.VideoSceneAssets;
 let index=0,drag=null,moved=false,request=0,visible=false;
 const cards=photos.map((p,i)=>{const card=document.createElement('div');card.className='photo-card';card.style.setProperty('--ratio',p.ratio);card.dataset.index=i;const image=document.createElement('img');image.alt=p.name;image.draggable=false;card.append(image);if(p.traces){const layer=document.createElement('img');layer.className='traces';layer.alt='';card.append(layer);}card.addEventListener('click',()=>{if(!moved&&i!==index)go(i);});$('cards').append(card);return card;});
 function prepare(i,priority='low'){
  const source=base+photos[i].file,entry=assets?.get(source,priority);
  const show=ready=>{
   if(!ready)return false;
   const image=cards[i].firstElementChild;
   if(!image.hasAttribute('src'))image.src=source;
   const layer=cards[i].querySelector('.traces');
   if(layer&&!layer.hasAttribute('src'))layer.src=base+'光线分层/C02_chair_clues_v01.svg';
   return true;
  };
  if(!entry||entry.ready){show(true);return true;}
  return entry.done.then(show);
 }
 function warmAdjacent(){for(const next of [index-1,index+1])if(photos[next])prepare(next);}
 function paint(offset=0){const width=deck.clientWidth;if(!width)return;const step=width*.46;cards.forEach((card,i)=>{const distance=i-index;const visual=distance+offset/step,abs=Math.abs(visual);const scale=Math.max(.76,1-abs*.14);card.style.transform=`translate(-50%,-50%) translateX(${distance*step+offset}px) rotate(${Math.max(-9,Math.min(9,visual*7))}deg) scale(${scale})`;card.style.opacity=abs>1.7?'0':String(Math.max(.35,1-abs*.48));card.style.zIndex=String(10-Math.round(abs*3));card.style.visibility=Math.abs(distance)>2?'hidden':'visible';card.inert=Math.abs(distance)>1;card.setAttribute('aria-hidden',String(i!==index));});}
 function updateLabels(){document.getElementById('photoHeading').textContent='委托材料 · '+photos[index].name;document.getElementById('intro').textContent=photos[index].description;$('open').hidden=index===0;}
 function go(next){
  next=Math.max(0,Math.min(photos.length-1,next));
  const ticket=++request;
  const finish=ready=>{
   if(ticket!==request||!visible)return;
   assets?.status(deck,ready?'':'照片暂未加载成功，请再试一次。');
   if(!ready)return;
   index=next;paint();$('previous').disabled=index===0;$('next').disabled=index===photos.length-1;$('position').textContent=`${index+1} / ${photos.length}`;updateLabels();warmAdjacent();window.VIDEO_NODE_ONE?.albumChanged(index);
  };
  const ready=prepare(next,'high');
  if(ready===true)finish(true);
  else {paint();assets?.status(deck,'正在加载照片…');ready.then(finish);}
 }
 $('previous').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);
 deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}if(e.key==='Home'){e.preventDefault();go(0);}if(e.key==='End'){e.preventDefault();go(photos.length-1);}});
 deck.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};moved=false;});
 deck.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.horizontal){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;return;}if(Math.abs(dx)<8)return;drag.horizontal=true;moved=true;deck.setPointerCapture(e.pointerId);deck.classList.add('dragging');}let shift=dx;if((index===0&&dx>0)||(index===photos.length-1&&dx<0))shift*=.24;paint(shift);});
 function release(e,cancelled=false){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,shouldFlip=!cancelled&&drag.horizontal&&Math.abs(dx)>Math.min(65,deck.clientWidth*.12);drag=null;deck.classList.remove('dragging');if(deck.hasPointerCapture(e.pointerId))deck.releasePointerCapture(e.pointerId);go(index+(shouldFlip?(dx<0?1:-1):0));setTimeout(()=>{moved=false;},0);}
 deck.addEventListener('pointerup',e=>release(e));deck.addEventListener('pointercancel',e=>release(e,true));deck.addEventListener('lostpointercapture',e=>{if(drag)release(e,true);});new ResizeObserver(()=>paint()).observe(deck);
 $('open').onclick=()=>{if(index>0)window.VideoExploration.open(['','bottle','marks','wear'][index]);};
 window.VideoAlbum={sync(data){
  const target=data.active?['','bottle','marks','wear'].indexOf(data.active):data.index;
  const next=Number.isInteger(target)?Math.max(0,Math.min(3,target)):0;
  if(!data.visible){visible=false;request++;index=next;assets?.status(deck,'');return;}
  if(!visible||next!==index){visible=true;go(next);return;}
  paint();updateLabels();
 }};
})();

;
// storyboard-composition.js
(() => {
 'use strict';
 const frames=[
  {
    "title": "进入空间",
    "kind": "全景",
    "crop": [
      0,
      0,
      1672,
      940
    ],
    "purpose": "厨房、门边和阳台共同入画，保留通往阳台的过道。",
    "sound": {
      "ai": [
        [
          "",
          "暂不加入人物讲述，下一镜接入委托方说明。"
        ]
      ],
      "onsite": [
        [
          "",
          "拟保留现场环境声，下一镜进入老人讲述。"
        ]
      ]
    },
    "intent": "先交代老屋空间，让后续物件有明确的位置。",
    "connection": "下一镜切向画面左侧的厨房台面。",
    "material": {
      "ai": "以老屋全景照片作为构图参考；声音为拟定安排。",
      "onsite": "以老屋全景照片作为构图参考；环境声为采集计划，不表示已取得录音。"
    },
    "review": "先看三个空间是否能在一眼内辨认。"
  },
  {
    "title": "台面中的空瓶",
    "kind": "厨房区域",
    "crop": [
      40,
      300,
      600,
      337.5
    ],
    "purpose": "空瓶完整入画，周围保留碗罐与前后台面。",
    "sound": {
      "ai": [
        [
          "委托方说明",
          "“搬家时，妈妈特意说这个瓶子要带走。”"
        ]
      ],
      "onsite": [
        [
          "老人",
          "“不用了。洗厨房的时候，就把它挪一挪。”"
        ]
      ]
    },
    "intent": "呈现空瓶与日常用品的关系，让它保留在厨房环境中。",
    "connection": "承接全景中的厨房位置，下一镜转向门边的刻痕。",
    "material": {
      "ai": "委托照片、附注与委托方说明。瓶口痕迹的形成时间和留瓶的完整原因仍未确认，不补写“舍不得扔”等解释。",
      "onsite": "现场观察与老人讲述。不据此补写瓶口痕迹的形成时间、留瓶的完整原因，也不重演过去的动作。"
    },
    "review": "看空瓶是否完整，周围台面是否足以交代生活环境。"
  },
  {
    "title": "门边的刻痕",
    "kind": "门边区域",
    "crop": [
      420,
      270,
      720,
      405
    ],
    "purpose": "带刻痕的窄木面入画，右侧保留部分客厅。",
    "sound": {
      "ai": [
        [
          "委托方",
          "“有些也可能是后来给我女儿画的，具体记不清了。”"
        ]
      ],
      "onsite": [
        [
          "老人",
          "“这道是她的，还是后来孩子的……记混了。”"
        ]
      ]
    },
    "intent": "把刻痕放回家中的空间边界，呈现留下的生活记录。",
    "connection": "从厨房台面转到门边，再切向阳台。",
    "material": {
      "ai": "委托照片与委托方回复。具体年份与每道线对应的人仍未确认，保留“可能”“记不清”。电视与木柜来自原图，不补全遮挡区域。",
      "onsite": "门框观察与老人讲述。保留“记混了”，不标定人物和年份。电视与木柜来自原图，不补全遮挡区域。"
    },
    "review": "看刻痕与墙面能否分清；原有电视只作为局部背景。"
  },
  {
    "title": "阳台的椅子",
    "kind": "阳台区域",
    "crop": [
      930,
      300,
      736,
      414
    ],
    "purpose": "椅子、窗户与周围空间共同入画。",
    "sound": {
      "ai": [
        [
          "委托方",
          "“阳台墙边放着一把椅子。”"
        ]
      ],
      "onsite": [
        [
          "老人",
          "“下午坐一会儿，看楼下的人回来。有时候没什么事，也坐着。”"
        ]
      ]
    },
    "intent": "让画面停在当前阳台的椅子与周围空间。",
    "connection": "承接门边镜头，在阳台的椅子处结束这一片段。",
    "material": {
      "ai": "委托阳台照片。只确认椅子当前的摆放位置；用途尚未确认，不把“晒太阳”的个人猜测写成事实，不补画人物。",
      "onsite": "阳台现场观察与老人讲述。磨痕来源经询问确认，留下下午坐着看楼下的日常；不推断她对搬家的态度，不重演过去动作。"
    },
    "review": "看椅子与周围空间的关系，不添加本路线尚未取得的细节。"
  }
];
 window.VideoStoryboardComposition={frames};
})();

;
// node-two-content.js
(() => {
 'use strict';
 const imageBase='../03素材与提示词/影像/风格试图/';
 const common=[
  {id:'bottle',title:'空酱油瓶',image:imageBase+'C05_soybottle_style_S07_bilateral.webp',picture:'厨房位置引入，突出空瓶及瓶口痕迹。它仍与周围生活用品处于同一空间。'},
  {id:'marks',title:'门框刻痕',image:imageBase+'C06_heightmarks_style_S02_natural.webp',picture:'门框近景，保留高低不同、重叠补描的线条；不逐一标注人物，也不补写尚未确认的年份。'},
  {id:'wear',title:'阳台椅子',image:imageBase+'C02_oldhouse_chair_v01.webp',picture:'椅子与阳台周围空间同时出现，保留当前摆放关系。不叠加虚构人物或过去的动作。',crop:'balcony'}
 ];
 const texts={
  ai:{bottle:{speaker:'委托方说明',line:'搬家时，妈妈特意说这个瓶子要带走。',source:'委托照片及委托方说明',limit:'没有获得的“舍不得扔”“寄托思念”等解释不自动加入。'},marks:{speaker:'委托方',line:'有些也可能是后来给我女儿画的，具体记不清了。',source:'委托照片与委托方回复',limit:'保留“可能”“记不清”的限定，不补齐成长年表。'},wear:{speaker:'画面说明',line:'阳台墙边放着一把椅子。',source:'委托阳台照片',limit:'椅子的用途尚未确认；“晒太阳”是创作者的猜测，不作为成片中的事实或老人讲述。'}},
  onsite:{bottle:{speaker:'老人',line:'不用了。洗厨房的时候，就把它挪一挪。',source:'现场观察与老人讲述',limit:'现在的讲述不等于拍到了过去的动作，不要求重演。'},marks:{speaker:'老人',line:'这道是她的，还是后来孩子的……记混了。',source:'现场门框观察与老人讲述',limit:'保留辨认中的含混，不替当事人标定人物和年份。'},wear:{speaker:'老人',line:'下午坐一会儿，看楼下的人回来。有时候没什么事，也坐着。',source:'阳台现场观察与老人讲述',limit:'磨痕来源经老人讲述确认；不推断老人对搬家的态度。'}}
 };
 function shots(route,sawOldPhoto){return common.map(s=>({...s,...texts[route][s.id],image:route==='onsite'&&s.id!=='wear'?imageBase+'../瓶身日期与小红花20261104/'+(s.id==='bottle'?'C05_soybottle_date_v01.webp':'C06_heightmarks_flowers_v04_award_20261126.webp'):s.image,source:texts[route][s.id].source}));}
 function process(route,choice,details={}){const material=route==='ai'?'委托照片、材料附注与委托方回复':'现场观察与老人讲述';const detail=route==='ai'?'照片里的空瓶、门边高低不同的刻线，以及窗边的椅子':details.flowers?'刻线旁褪色的奖励贴纸、空瓶与阳台椅子':details.date?'瓶身上2022年的小字、门框刻线与阳台椅子':'瓶口留下的痕迹、门框刻线与椅背旁的磨痕';return choice==='A'?
  [{id:'proposal',title:'交给AI生成',text:'你将'+material+'整理后交给AI，请它生成分镜脚本，先得到一组可以继续制作的画面安排。',note:'以效率为起点：让AI组织已有材料，画面与讲述仍能逐项核对。'},
   {id:'review',title:'对照已有材料',text:'AI把材料组织成“厨房空瓶—门框刻痕—阳台椅子”的顺序。你对照已有信息确认画面与文字，保留没有问清的部分。',note:'AI生成的是制作方案，未确认的人物、年份与原因不补成事实。'},
   {id:'final',title:'整理分镜草案',text:'这组草案已按材料整理好，接下来由你确定最后一镜。',note:'把脚本起步交给AI，并将最终取舍留在实际记录里。'}]:
  [{id:'idea',title:'从细节联想',text:(route==='ai'?'虽然以AI生成影像为主要方式，你仍想自己决定画面怎样串联。':'你从现场留下的细节出发，先在脑海里组织画面。')+'从'+detail+'，你想到用物件的停留、刻线的高低和窗边的光，串起屋里的不同片段。',note:'联想落在镜头顺序、停留与衔接上，不替老人编写未讲过的经历。'},
   {id:'organize',title:'AI辅助成稿',text:'你先想象镜头从厨房的物件转向门边，再停在阳台。随后把这组画面想法交给AI，让它辅助整理景别、镜头衔接和已有讲述，形成分镜脚本。',note:'表达方向先由自己提出，AI帮助把脑海里的画面整理成制作方案。'},
   {id:'final',title:'整理分镜草案',text:'你把自己的画面思路与材料对照，由AI整理成草案，接下来确定最后一镜。',note:'同一组分镜可以有不同的形成过程，实际修改继续单独保留。'}];}
 function composition(route,finalShots,sawOldPhoto){
  const ids=['space','bottle','marks','wear'],segments=[0,1,1,2];
  return window.VideoStoryboardComposition.frames.map((f,index)=>{
   const id=ids[index],material=finalShots.find(s=>s.id===id),fallback=index?texts[route][id]:null;
   let evidence=f.material[route];
   const original=index?shots(route,sawOldPhoto).find(s=>s.id===id):null;
   if(material&&original&&((material.source&&material.source!==original.source)||(material.limit&&material.limit!==original.limit)))evidence=(material.source||original.source)+'。'+(material.limit||original.limit);
   const frame={id,segment:segments[index],title:f.title,kind:f.kind,crop:[...f.crop],image:imageBase+'C02_oldhouse_chair_v01.webp',clues:'../03素材与提示词/影像/光线分层/C02_chair_clues_v01.svg',picture:f.purpose,intent:f.intent,connection:f.connection,speaker:material?.speaker||fallback?.speaker||'',line:material?.line||fallback?.line||f.sound[route][0][1],source:material?.source||fallback?.source||'老屋全景照片',limit:material?.limit||fallback?.limit||'声音为拟定安排',materialText:evidence};
   if(id==='bottle'||id==='marks'){frame.image=material?.image||original.image;frame.clues='';frame.crop=[0,0,1672,940];frame.kind='近景';frame.title=id==='bottle'?'空瓶近景':'刻线近景';frame.picture=id==='bottle'?'你靠近台面上的空瓶，保留瓶口痕迹和相邻的碗罐。':'你靠近门框上的刻线，保留高低与相邻木面的关系。';}
   return frame;
  });
 }
 window.VideoNodeTwoContent={shots,process,composition};
})();

;
// storyboard-order.js
(() => {
 'use strict';
 const api=()=>window.VIDEO_PERCEPTION_BRIDGE;
 const bridge=()=>window.VIDEO_NODE_TWO;
 const initial=['bottle','marks'];
 const names={bottle:'空瓶',marks:'刻线'};
 const ids=which=>which==='marks'?['marks','bottle']:initial;
 function available(s){
  if(s.stage!=='storyboardResult'||s.nodeTwo.choice!=='A'||s.nodeTwo.orderVersion!==1||
    s.nodeThree.deliverySent||s.nodeThree.deliverySending)return false;
  const pair=window.VideoRecords.frames(s).slice(1,3);
  return initial.every(id=>pair.some(frame=>frame.id===id));
 }
 function pending(s){return available(s)&&(!s.nodeTwo.orderDecision||!!s.nodeTwo.orderDraft);}
 function reorder(frames,first){
  const pair=ids(first).map(id=>frames.find(f=>f.id===id));
  if(pair.some(f=>!f))return frames;
  let index=0;
  return frames.map(f=>initial.includes(f.id)?pair[index++]:f);
 }
 function frames(s){
  const saved=window.VideoRecords.frames(s);
  return available(s)&&s.nodeTwo.orderDraft?reorder(saved,s.nodeTwo.orderDraft.first):saved;
 }
 function redraw(patch,focus){
  bridge().update(patch);
  api().render();
  const target=document.querySelector(focus);
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest'});
 }
 function edit(){
  const s=api().getState();
  if(!available(s))return;
  redraw({orderDraft:{first:s.nodeTwo.orderDecision?.first??'bottle'},activeFrame:1,detail:null},'[data-order-action=swap]');
 }
 function commit(method){
  const s=api().getState(),two=s.nodeTwo;
  if(!available(s)||(method==='self'&&!two.orderDraft))return;
  const first=method==='self'?two.orderDraft.first:'bottle';
  const decision={method,first};
  const previous=two.orderDecision;
  const changed=!previous||previous.method!==method||previous.first!==first;
  const history=changed?[...(two.orderHistory||[]),decision]:two.orderHistory;
  bridge().update({orderDecision:decision,orderHistory:history,orderDraft:null,activeFrame:1,detail:null,
    finalComposition:reorder(window.VideoRecords.frames(s),first),compositionVersion:1,
    finalShots:reorder(two.finalShots,first)});
  if(changed)window.VideoMascotMotion.orderDecision(decision);
  api().render();
  document.getElementById('finishStoryboard').focus({preventScroll:true});
 }
 function element(tag,label,cls){
  const node=document.createElement(tag);if(label)node.textContent=label;if(cls)node.className=cls;return node;
 }
 function button(label,key,action){
  const node=element('button',label);node.type='button';node.dataset.orderAction=key;node.onclick=action;return node;
 }
 function paint(root,s){
  const old=root.querySelector('.sbw-order');
  if(!available(s)){old?.remove();return;}
  const {orderDraft,orderDecision}=s.nodeTwo;
  const key=orderDraft?'compare:'+orderDraft.first+(orderDraft.swapped?'|swapped':''):orderDecision?'saved':'choose';
  if(old?.dataset.orderStep===key)return;
  const panel=element('section',null,'sbw-order');panel.dataset.orderStep=key;
  panel.setAttribute('aria-label','中段镜头顺序');
  if(orderDecision&&!orderDraft){
   panel.classList.add('sbw-order-saved');
   panel.append(button('重看中段顺序','edit',edit));
  }else if(orderDraft){
   panel.append(element('h4','比较中段顺序'));
   const line=element('p','当前顺序：'+ids(orderDraft.first).map(id=>names[id]).join(' → '),'sbw-order-readout');
   line.setAttribute('aria-live','polite');panel.append(line);
   panel.append(element('p','点「交换顺序」试另一种衔接，想保留当前顺序就确认。','sbw-order-guide'));
   const actions=element('div',null,'sbw-order-actions');
   const swap=button('交换顺序','swap',()=>redraw({
    orderDraft:{first:ids(orderDraft.first)[1],swapped:true},activeFrame:1,detail:null
   },'[data-order-action=swap]'));
   const confirm=button('确认这个顺序','confirm',()=>commit('self'));
   (orderDraft.swapped?confirm:swap).dataset.storyboardOrderHint=orderDraft.swapped?'confirm':'swap';
   actions.append(swap,confirm,button('返回','back',()=>redraw({orderDraft:null,activeFrame:1,detail:null},
    orderDecision?'[data-order-action=edit]':'[data-order-action=compare]')));
   panel.append(actions);
  }else{
   panel.append(element('h4','确定中段顺序'),element('p','AI 草案 · 空瓶 → 刻线','sbw-order-readout'));
   const choices=element('div',null,'sbw-order-choices');choices.dataset.storyboardOrderHint='choice';
   choices.append(button('自己比较镜头顺序','compare',edit),button('沿用 AI 顺序','delegate',()=>commit('delegated')));
   panel.append(choices);
  }
  old?.remove();
  if(key==='saved')root.querySelector('[data-sbw=next]').before(panel);
  else root.querySelector('[data-sbw=notes]').prepend(panel);
 }
 window.VideoStoryboardOrder={pending,frames,paint,reorder};
})();

;
// node-two-workbench.js
(() => {
 'use strict';
 const bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent,ns='http://www.w3.org/2000/svg';
 let root=null,serial=0,guides=false,locate=false;
 const $=name=>root.querySelector('[data-sbw="'+name+'"]');
 function element(tag,attrs){const e=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))e.setAttribute(key,String(value));return e;}
 function image(frame,map=false,grid=false){
  const view=map?[0,0,1672,940]:window.VideoRecords.crop(frame),id='sbw-crop-'+(++serial),svg=element('svg',{viewBox:view.join(' '),role:'img','aria-label':frame.title+' · 计划画面'}),defs=element('defs',{}),clip=element('clipPath',{id});
  clip.append(element('rect',{x:view[0],y:view[1],width:view[2],height:view[3]}));defs.append(clip);svg.append(defs);
  const g=element('g',{'clip-path':'url(#'+id+')'});for(const href of [frame.image,frame.clues].filter(Boolean))g.append(element('image',{href,x:0,y:0,width:1672,height:940}));
  if(map){const c=window.VideoRecords.crop(frame);g.append(element('rect',{x:c[0]+2,y:c[1]+2,width:c[2]-4,height:c[3]-4,fill:'#eee7ff','fill-opacity':'.08',stroke:'#695280','stroke-width':4,'stroke-dasharray':'14 8'}));}
  if(grid&&!map){const c=window.VideoRecords.crop(frame);for(const t of [1/3,2/3]){g.append(element('line',{x1:c[0]+c[2]*t,y1:c[1],x2:c[0]+c[2]*t,y2:c[1]+c[3],stroke:'#fffdf2','stroke-opacity':'.7','stroke-width':1.5}));g.append(element('line',{x1:c[0],y1:c[1]+c[3]*t,x2:c[0]+c[2],y2:c[1]+c[3]*t,stroke:'#fffdf2','stroke-opacity':'.7','stroke-width':1.5}));}}
  svg.append(g);return svg;
 }
 function frames(s){return window.VideoStoryboardOrder?.frames(s)||window.VideoRecords.frames(s);}
 function index(s,list){if(Number.isInteger(s.nodeTwo.activeFrame)&&s.nodeTwo.activeFrame>=0&&s.nodeTwo.activeFrame<list.length)return s.nodeTwo.activeFrame;const old=list.findIndex(f=>f.id===(s.nodeTwo.activeShot||s.nodeTwo.detail));return old<0?0:old;}
 function select(next){
  const s=bridge.getState(),list=frames(s),n=Math.max(0,Math.min(list.length-1,next));
  locate=false;
  bridge.update({activeFrame:n,activeShot:n?list[n].id:null,detail:null});
  render(bridge.getState());$('notes').scrollTop=0;
 }
 function mount(){
  if(root)return;
  root=document.createElement('section');root.id='storyboardWorkbench';root.setAttribute('aria-label','分镜工作台');
  root.innerHTML=`<header class="sbw-head"><div><small>本次分镜 · 四个镜头</small><h2>关键分镜 · 示例</h2></div><span data-sbw="route"></span></header>
   <div class="sbw-current"><figure><div class="sbw-image" data-sbw="image"></div><figcaption><span data-sbw="kind"></span><span class="sbw-subshots" data-sbw="subshots"><button type="button" data-frame="1">镜头2 · 厨房</button><button type="button" data-frame="2">镜头3 · 门边</button></span><button type="button" data-sbw="guide" aria-pressed="false">构图引导</button><button type="button" data-sbw="map" aria-pressed="false">在全景中定位</button></figcaption></figure>
   <section class="sbw-notes" data-sbw="notes" aria-live="polite"><small data-sbw="number"></small><h3 data-sbw="title"></h3><div class="sbw-copy"><p data-sbw="picture"></p></div><div class="sbw-copy"><small class="sbw-speaker" data-sbw="speaker"></small><p data-sbw="line"></p></div><button type="button" data-sbw="details" aria-expanded="false" aria-controls="sbwDetails">查看材料 ＋</button><div id="sbwDetails" hidden><p data-sbw="source"></p><button type="button" data-sbw="material">回看这项材料 ↗</button></div></section></div>
   <nav class="sbw-segments" aria-label="三个分镜段落"><button type="button" data-segment="0"><span class="sbw-thumb"></span><span><small>01 · 镜头1</small>进入空间</span></button><i aria-hidden="true">→</i><button type="button" data-segment="1"><span class="sbw-thumb"></span><span><small>02 · 镜头2—3</small>留下的细节</span></button><i aria-hidden="true">→</i><button type="button" data-segment="2"><span class="sbw-thumb"></span><span><small>03 · 镜头4</small>停在空处</span></button></nav><div class="sbw-browse"><button type="button" data-sbw="prev">‹ 上一镜</button><button type="button" data-sbw="next">下一镜 ›</button></div>`;
  document.getElementById('storyboardStage').append(root);
  const decision=document.createElement('div');
  decision.className='sbw-copy sbw-balcony-decision';
  decision.hidden=true;
  decision.innerHTML=`<div class="sbw-balcony-pending" data-sbw="balcony-pending">
   <h4>这一镜的画面由谁来定？</h4>
   <div class="sbw-balcony-actions">
    <button type="button" data-sbw="balcony-choose">自己选一版</button>
    <button type="button" data-sbw="balcony-delegate">让AI代选</button>
   </div>
  </div>
  <div class="sbw-balcony-confirmed" data-sbw="balcony-confirmed">
   <small>取景已确认</small>
   <button type="button" data-sbw="balcony-adjust">调整这一镜 ›</button>
  </div>`;
  $('title').after(decision);
  $('balcony-choose').onclick=$('balcony-adjust').onclick=()=>window.VideoPerception.offer(0);
  $('balcony-delegate').onclick=()=>window.VideoStoryboardOrder?window.VideoPerception.offer(0):window.VideoBalconyShots.delegate();
  root.addEventListener('click',e=>{const b=e.target.closest('[data-frame]');if(b)select(Number(b.dataset.frame));});
  $('prev').onclick=()=>{const s=bridge.getState();select(index(s,frames(s))-1);};$('next').onclick=()=>{const s=bridge.getState();select(index(s,frames(s))+1);};
  $('guide').onclick=()=>{guides=!guides;render(bridge.getState());};$('map').onclick=()=>{locate=!locate;render(bridge.getState());};
  $('details').onclick=()=>{const s=bridge.getState(),list=frames(s);bridge.update({detail:s.nodeTwo.detail?null:list[index(s,list)].id});render(bridge.getState());};
  $('material').onclick=()=>{const s=bridge.getState(),f=frames(s)[index(s,frames(s))];if(f.id==='space')document.getElementById('materialsToggle').click();else bridge.openMaterial(f.id);};
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&bridge.getState().nodeTwo.detail){e.preventDefault();e.stopPropagation();bridge.update({detail:null});render(bridge.getState());$('details').focus({preventScroll:true});}if(e.target.closest('.sbw-segments')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const s=bridge.getState(),f=frames(s)[index(s,frames(s))];const buttons=[...root.querySelectorAll('.sbw-segments button')],current=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'),target=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,current+(e.key==='ArrowRight'?1:-1)));if(buttons[target]){const frame=Number(buttons[target].dataset.frame);select(frame);root.querySelector('.sbw-segments [data-frame="'+frame+'"]')?.focus({preventScroll:true});}}});
 }
 function concisePicture(frame){
  if(frame.balconyVariant==='onsite-medium')return '把椅子和窗边一同留在画面里。';
  if(frame.balconyVariant==='onsite-close')return '靠近椅背，拍下旁边的磨痕。';
  if(frame.balconyVariant)return frame.picture;
  return {space:'先看清厨房、门框和阳台的位置。',bottle:'切到厨房台面上的空瓶。',marks:window.VideoStoryboardOrder?'靠近门框，保留高低不同的刻线。':'从空瓶切到门框刻线。',wear:'把椅子和窗边一同留在画面里。'}[frame.id]||frame.picture;
 }
 function compactNotes(frame,n){
  const notes=$('notes'),details=$('details'),title=$('title'),decision=root.querySelector('.sbw-balcony-decision');
  const actions=notes.querySelector('.sbw-shot-actions'),compact=!!frame.balconyVariant;
  notes.classList.toggle('sbw-compact-balcony',compact);
  if(!compact){
   if(actions){title.after(decision);actions.replaceWith(details);}
   return;
  }
  $('number').textContent='镜头 '+String(n+1).padStart(2,'0')+' · '+frame.kind.split(' · ')[0];
  title.textContent=frame.title.replace(/^阳台 · (?:(?:中景|特写)：)?/,'');
  if(!actions){
   const row=document.createElement('div');row.className='sbw-shot-actions';
   details.before(row);row.append(decision,details);
  }
 }
 function render(s){
  mount();
  const decision=root.querySelector('.sbw-balcony-decision');
  const list=frames(s),n=index(s,list),f=list[n],open=!!s.nodeTwo.detail;
  decision.hidden=s.stage!=='storyboardResult'||f?.id!=='wear'||!!window.VideoStoryboardOrder?.pending(s);
  $('balcony-pending').hidden=!!s.nodeTwo.balconySelection;
  $('balcony-confirmed').hidden=!s.nodeTwo.balconySelection;
  root.querySelector('.sbw-head h2').textContent=s.stage==='storyboardReview'?'回看我的分镜':s.nodeTwo.balconySelection||s.nodeTwo.complete?'已确认分镜':'分镜草案';
  let notice=root.querySelector('.sbw-record-notice');if(!notice){notice=document.createElement('p');notice.className='sbw-record-notice';notice.setAttribute('role','status');root.prepend(notice);}notice.textContent=window.VideoRecords.warning(s)||(!list.length?'本轮没有可读取的分镜记录。':'');notice.hidden=!notice.textContent;root.querySelector('.sbw-current').hidden=!f;root.querySelector('.sbw-browse').hidden=!f;root.querySelector('.sbw-segments').hidden=!f;if(!f)return;root.querySelector('.sbw-head small').textContent='本次分镜 · '+list.length+'个镜头';
  $('route').textContent=s.route==='ai'?'AI制作 · 委托材料':'实拍 · 现场观察';$('image').replaceChildren(image(f,locate,guides));$('kind').textContent='16:9 · '+f.kind;$('number').textContent='镜头 '+String(n+1).padStart(2,'0')+' · '+f.kind;$('title').textContent=f.title;$('picture').textContent=concisePicture(f);
  window.VideoSpeakerIcons.render($('speaker'),f.speaker);$('speaker').hidden=!f.speaker;$('line').textContent=f.speaker?'“'+f.line+'”':f.line;$('source').textContent='来源 · '+(f.source||'本轮材料');
  $('details').setAttribute('aria-expanded',String(open));$('details').textContent=open?'收起材料 −':'查看材料 ＋';root.querySelector('#sbwDetails').hidden=!open;$('material').textContent=f.id==='space'?'回看本轮材料 ↗':'回看这项材料 ↗';
  if(window.VideoStoryboardOrder){compactNotes(f,n);window.VideoStoryboardOrder.paint(root,s);}
  $('subshots').replaceChildren();const peers=list.map((frame,i)=>({frame,i})).filter(x=>Number.isInteger(f.segment)&&x.frame.segment===f.segment);$('subshots').hidden=peers.length<2;peers.forEach(({frame,i})=>{const b=document.createElement('button');b.type='button';b.dataset.frame=i;b.textContent='镜头'+(i+1)+' · '+frame.title;b.setAttribute('aria-pressed',String(i===n));$('subshots').append(b);});
  $('guide').setAttribute('aria-pressed',String(guides));$('guide').disabled=locate;$('guide').textContent=guides?'隐藏构图引导':'构图引导';$('map').hidden=!!f.balconyVariant;$('map').setAttribute('aria-pressed',String(locate));$('map').textContent=locate?'返回当前取景':'在全景中定位';
  $('prev').disabled=n===0;$('next').disabled=n===list.length-1;$('next').textContent=n===list.length-1?'已到最后一镜':'下一镜：'+list[n+1].title+' ›';
  const nav=root.querySelector('.sbw-segments');nav.replaceChildren();const groups=[];list.forEach((frame,i)=>{const prev=groups.at(-1);if(prev&&Number.isInteger(frame.segment)&&prev.segment===frame.segment)prev.indices.push(i);else groups.push({segment:frame.segment,indices:[i]});});nav.style.gridTemplateColumns='repeat('+groups.length+',minmax(0,1fr))';groups.forEach(group=>{const b=document.createElement('button');b.type='button';b.dataset.frame=group.indices[0];b.setAttribute('aria-pressed',String(group.indices.includes(n)));const thumb=document.createElement('span');thumb.className='sbw-thumb';group.indices.forEach(i=>thumb.append(image(list[i])));const title=document.createElement('span');title.textContent=group.indices.length>1?'留下的细节':list[group.indices[0]].title;b.append(thumb,title);nav.append(b);});
 }
 window.VideoStoryboardWorkbench={render};
})();

;
// node-two-process.js
(() => {
 'use strict';
 const bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent,ns='http://www.w3.org/2000/svg';
 let root,lastReveal=-1,lastChoice=null;
 const groups=[[0],[1,2],[3]],labels=['进入空间','留下的细节','阳台的椅子'];
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
 function crop(frame){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',frame.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',frame.title+' · 构图计划');for(const href of [frame.image,frame.clues].filter(Boolean)){const image=document.createElementNS(ns,'image');for(const [k,v]of Object.entries({href,x:0,y:0,width:1672,height:940}))image.setAttribute(k,v);svg.append(image);}return svg;}
 function select(segment){bridge.update({processFocus:segment});render(bridge.getState());}
 function render(s){
  if(!root){root=node('section');root.id='processWorkbench';root.setAttribute('aria-label','画面与声音草案');document.getElementById('storyboardStage').append(root);}
  const step=s.nodeTwo.step,choice=s.nodeTwo.choice,steps=content.process(s.route,choice,s.exploration.details),frames=content.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto),revealed=Number.isInteger(s.nodeTwo.processReveal)?Math.max(0,Math.min(3,s.nodeTwo.processReveal)):3,focus=Math.max(0,Math.min(revealed-1,s.nodeTwo.processFocus||0)),fresh=lastChoice===choice&&revealed===lastReveal+1?revealed-1:-1;lastReveal=revealed;lastChoice=choice;
  root.replaceChildren();root.dataset.step=step;root.dataset.revealed=revealed;root.dataset.choice=choice;
  const head=node('header','pw-head'),heading=node('div');heading.append(node('small','',choice==='A'?'交给AI生成 · 以已有材料起步':'从细节联想 · AI辅助成稿'),node('h2','','几处关键分镜的安排'));head.append(heading);
  const flow=node('ol','pw-flow');steps.forEach((item,i)=>{const li=node('li','',String(i+1).padStart(2,'0')+' '+item.title);if(i===step)li.setAttribute('aria-current','step');if(i<step)li.className='passed';flow.append(li);});head.append(flow);root.append(head);
  const body=node('div','pw-body'),timeline=node('section','pw-timeline');timeline.setAttribute('aria-label','三段画面与对应声音');
  const ruler=node('div','pw-ruler');ruler.append(node('span','','片段顺序'),node('span','',step===2?'材料对应 · 制作计划':'草案 · 可对照来源'));timeline.append(ruler);
  const images=node('div','pw-track pw-pictures');images.append(node('span','pw-track-label','画面'));
  groups.forEach((indices,i)=>{
   const shown=i<revealed,button=node('button','pw-clip'+(shown?'':' is-covered')+(i===fresh?' is-new':''));button.type='button';button.dataset.processSegment=i;button.disabled=!shown;button.setAttribute('aria-pressed',String(shown&&i===focus));button.setAttribute('aria-label',shown?'查看第'+(i+1)+'段 '+labels[i]:'第'+(i+1)+'段 · 待展开');
   const strip=node('span','pw-strip');if(shown)indices.forEach((n,k)=>{if(k){const arrow=node('span','pw-cut','→');arrow.setAttribute('aria-label','接着切到');strip.append(arrow);}const shot=node('span','pw-single-shot');shot.dataset.frame=frames[n].id;shot.append(crop(frames[n]),node('small','pw-shot-number','镜头'+(n+1)+' · '+(n===1?'空瓶近景':n===2?'刻线近景':frames[n].title)));strip.append(shot);});else{strip.append(node('span','pw-question','？'));strip.setAttribute('aria-hidden','true');}
   button.append(strip,node('span','pw-clip-title',String(i+1).padStart(2,'0')+' '+(shown?labels[i]:'待展开')));button.onclick=()=>select(i);images.append(button);
  });timeline.append(images);
  const voices=node('div','pw-track pw-voices');voices.append(node('span','pw-track-label','声音\n／字幕'));
  groups.forEach((indices,i)=>{const block=node('div','pw-voice');block.dataset.segmentLabel=labels[i];if(i===focus&&i<revealed)block.classList.add('selected');if(i>=revealed){block.classList.add('is-covered');block.append(node('small','','等待画面展开'));voices.append(block);return;}for(const n of indices){const frame=frames[n],part=node('div');part.append(window.VideoSpeakerIcons.render(node('small'),frame.speaker||'开头留白',n===1?'厨房 · ':n===2?'门边 · ':''),node('p','',frame.speaker?'“'+frame.line+'”':frame.line));block.append(part);}voices.append(block);});timeline.append(voices);
  timeline.append(node('p','pw-timeline-note',revealed===0?'画面与声音将一起展开，已展开的段落可点击回看。':'四个镜头分为三个段落；第二段先呈现空瓶，再切到刻线，按顺序播放。'));
  const inspector=node('aside','pw-inspector');inspector.setAttribute('aria-label','当前片段说明');inspector.append(node('small','',step===1?'对照材料来源':step===2?'本路线的制作安排':'当前片段'),node('h3','',revealed?labels[focus]:'待展开的分镜'));
  if(revealed===0){inspector.append(node('h4','','从第一段开始'),node('p','','你先用全景交代老屋的位置，再把物件和相关讲述接在一起。'));}
  else if(step===0){inspector.append(node('h4','','表达重点'),node('p','',groups[focus].map(n=>window.VideoCaptions.plan(frames[n])).join(' ')));}
  else for(const n of groups[focus]){const frame=frames[n];inspector.append(node('h4','',frame.title),node('p','',frame.id==='space'?'以老屋全景照片作为构图参考；声音为拟定安排。':frame.source+'。'+frame.limit));}
  const review=node('button','pw-source','对照这段材料 ↗');review.type='button';review.hidden=revealed===0;review.onclick=()=>bridge.openMaterial(focus===0?null:focus===1?'bottle':'wear');inspector.append(review);body.append(timeline,inspector);root.append(body);
  const foot=node('footer','pw-foot');foot.append(node('span','',(step===0?'第四天上午，从本轮材料开始。':choice==='B'?(step===1?'经过中午的构思，下午由工具整理画面与声音。':'傍晚逐项核对画面、字幕与来源，夜间确认这组安排。'):s.route==='onsite'?(step===1?'中午开始整理现场讲述，下午逐段对照观察记录。':'傍晚完成现场记录与分镜的对应核对。'):(step===1?'中午，对照委托材料筛选草案。':'下午，完成这组分镜的核对与确认。'))+' '+steps[step].note),node('span','pw-status',revealed===0?'点击下一步，展开第一段':step===2?'准备进入分镜工作台':'已展开的画面可点击回看'));root.append(foot);
  document.getElementById('storyboardProcessText').textContent=window.VideoCaptions.process(s,revealed,focus,step);
  document.getElementById('storyboardProcessNext').textContent=revealed<3?'下一步 · 展开第'+(revealed+1)+'段 ›':'进入分镜工作台 ›';
 }
 window.VideoStoryboardProcess={render};
})();

;
// node-two-draft.js
// AI先提案直接显示草案；个人起步先保存一次真实的画面构思。
(()=>{
 const bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent,ns='http://www.w3.org/2000/svg';
 const groups=[[0],[1,2],[3]],labels=['进入老屋','空瓶 → 刻线','阳台椅子'];
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 function image(f){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',f.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',f.title);for(const href of [f.image,f.clues].filter(Boolean)){const i=document.createElementNS(ns,'image');i.setAttribute('href',href);i.setAttribute('width','1672');i.setAttribute('height','940');svg.append(i);}return svg;}
 function ideaOptions(s,id){
  const base=content.composition(s.route,content.shots(s.route,s.exploration.sawOldPhoto),s.exploration.sawOldPhoto).find(f=>f.id===id);
  if(!base)return [];
  const bottle=id==='bottle';
  return [
   {...base,variant:'context',title:bottle?'空瓶与台面':'刻线与门框',crop:[0,0,1672,940],picture:bottle?'保留整只空瓶和旁边的碗罐，让观众看见它还放在厨房里。':'保留门框、刻线和一侧的厨房，交代这些痕迹留在哪里。'},
   {...base,variant:'detail',title:bottle?'靠近瓶口':'靠近刻线',kind:'特写',crop:bottle?[610,65,470,264.375]:[480,155,300,168.75],picture:bottle?'靠近瓶口和瓶颈，把注意力停在物件的局部。':'靠近相邻的几道线，把注意力停在高低和重叠的痕迹。'}
  ];
 }
 function pendingIdea(s){return s.nodeTwo.choice==='B'&&s.nodeTwo.ideaVersion===1&&!s.nodeTwo.personalIdea?.confirmed&&!window.VideoRecords.hasSnapshot(s);}
 function applyIdea(frames,s){
  const idea=s.nodeTwo.personalIdea;if(!idea?.confirmed)return frames;
  const picked=ideaOptions(s,idea.material).find(v=>v.variant===idea.variant);if(!picked)return frames;
  return frames.map(f=>f.id===idea.material?{...f,crop:[...picked.crop],title:picked.title,kind:picked.kind,picture:picked.picture,intent:idea.note,personalIdea:true}:f);
 }
 function renderIdea(root,s){
  root.classList.add('pw-ideating');root.setAttribute('aria-label','先构思一个镜头');
  const saved=s.nodeTwo.personalIdea||{},head=node('header','pw-head');const heading=node('div');heading.append(node('small','','先有你的画面，再由AI整理'),node('h2','','你想先把哪一处放进画面？'));head.append(heading);root.append(head);
  const work=node('div','idea-work'),materials=node('section','idea-materials');materials.append(node('p','','从已经看过的材料里，选一处作为构思起点。'));
  for(const id of ['bottle','marks']){const f=ideaOptions(s,id)[0],b=node('button','idea-material');b.type='button';b.dataset.ideaMaterial=id;b.setAttribute('aria-pressed',String(saved.material===id));b.append(image(f),node('strong','',id==='bottle'?'厨房里的空瓶':'门边的刻线'));b.onclick=()=>{bridge.update({personalIdea:{material:id,variant:null,confirmed:false}});render(bridge.getState());};materials.append(b);}
  const editor=node('section','idea-editor');
  if(!saved.material){editor.append(node('div','idea-empty','你的画面构思'),node('p','','选一处材料，试着决定画面留下什么。'));}
  else{
   editor.append(node('h3','','同一处细节，你想怎样呈现？'));
   const options=node('div','idea-options');for(const v of ideaOptions(s,saved.material)){const b=node('button');b.type='button';b.dataset.ideaVariant=v.variant;b.setAttribute('aria-pressed',String(saved.variant===v.variant));b.append(node('strong','',v.title));b.onclick=()=>{bridge.update({personalIdea:{material:saved.material,variant:v.variant,confirmed:false}});render(bridge.getState());};options.append(b);}editor.append(options);
   const chosen=ideaOptions(s,saved.material).find(v=>v.variant===saved.variant);
   if(chosen){const preview=node('figure','idea-preview');preview.append(image(chosen),node('figcaption','',chosen.picture));editor.append(preview);const use=node('button','idea-confirm','确定这个画面，让AI整理分镜 →');use.type='button';use.dataset.ideaConfirm='';use.onclick=()=>{const note='你从'+(saved.material==='bottle'?'空瓶':'刻线')+'开始构思，选择“'+chosen.title+'”：'+chosen.picture;bridge.update({personalIdea:{material:saved.material,variant:saved.variant,confirmed:true,title:chosen.title,note},edits:[...(s.nodeTwo.edits||[]).filter(e=>e.kind!=='personal-idea'),{kind:'personal-idea',frame:saved.material,note}]});render(bridge.getState());window.MascotInteraction?.confirm('wink');};editor.append(use);}
   else {const reference=node('figure','idea-preview idea-source-reference');reference.append(image(ideaOptions(s,saved.material)[0]),node('figcaption','','材料原图 · 点选上方取景，比较画面保留的内容。'));editor.append(reference);}
  }
  work.append(materials,editor);root.append(work,node('footer','pw-foot','这次取景会保留在分镜草案中。讲述沿用已有材料。'));
  document.getElementById('storyboardProcessText').textContent='先选一处你想留下的细节，再试着安排它的画面。';
  const next=document.getElementById('storyboardProcessNext');next.disabled=true;next.hidden=true;
  window.VideoNodeTwo?.renderReadingSteps(s);
 }
 function render(s){
  let root=document.getElementById('processWorkbench');if(!root){root=node('section');root.id='processWorkbench';document.getElementById('storyboardStage').append(root);}
  root.classList.add('pw-simple');root.classList.remove('pw-ideating');root.setAttribute('aria-label','三段分镜草案');root.replaceChildren();root.dataset.revealed=3;root.dataset.choice=s.nodeTwo.choice;
  if(pendingIdea(s)){renderIdea(root,s);return;}
  const next=document.getElementById('storyboardProcessNext');next.disabled=false;next.hidden=false;
  const frames=window.VideoRecords.hasSnapshot(s)?window.VideoRecords.frames(s):applyIdea(content.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto),s);
  const head=node('header','pw-head'),title=node('div');title.append(node('small','',s.nodeTwo.choice==='A'?'AI根据已有材料拟出草案':'从你的画面思路出发，由AI整理'),node('h2','','分镜草案'));head.append(title);root.append(head);
  const body=node('div','pw-body'),timeline=node('section','pw-timeline'),pictures=node('div','pw-track pw-pictures'),voices=node('div','pw-track pw-voices');
  groups.forEach((indices,segment)=>{
   const card=node('div','pw-clip');card.dataset.processSegment=segment;const strip=node('div','pw-strip');
   indices.forEach((n,k)=>{const frame=frames[n];if(!frame)return;if(k){const arrow=node('span','pw-cut','→');arrow.setAttribute('aria-label','接着切到');strip.append(arrow);}const shot=node('span','pw-single-shot');shot.append(image(frame),node('small','pw-shot-number','镜头'+(n+1)+' · '+frame.title));strip.append(shot);});
   card.append(strip,node('span','pw-clip-title',String(segment+1).padStart(2,'0')+' '+labels[segment]));pictures.append(card);
   const sound=node('div','pw-voice');sound.dataset.segmentLabel=labels[segment];
   for(const n of indices){const f=frames[n];if(!f)continue;const part=node('div','pw-voice-part');part.append(window.VideoSpeakerIcons.render(node('small'),f.speaker||'声音安排'),node('p','',f.speaker?'“'+f.line+'”':f.line));sound.append(part);}
   const source=node('p','pw-source-summary',segment===0?'来源：老屋全景图 · 声音为制作安排':s.route==='ai'?'来源：委托照片与回复':'来源：现场观察与老人讲述');sound.append(source);voices.append(sound);
  });
  timeline.append(pictures,voices);body.append(timeline);const foot=node('footer','pw-foot');foot.append(node('span','','第二段先看空瓶，再切到刻线。'));const review=node('button','pw-source','回看材料 ↗');review.type='button';review.onclick=()=>bridge.openMaterial(null);foot.append(review);root.append(body,foot);
  document.getElementById('storyboardProcessText').textContent=s.nodeTwo.choice==='A'?'AI先把材料排成这组草案。你看过画面和讲述后，再决定最后一镜怎么取。':s.nodeTwo.personalIdea?.confirmed?'你选定的“'+s.nodeTwo.personalIdea.title+'”已放进草案。AI补齐其余镜头，接下来由你确定最后一镜。':'你先从细节联想画面，再让AI整理成这组草案。接下来，看看最后一镜怎么取。';
  document.getElementById('storyboardProcessNext').textContent='查看草案，确定最后一镜 ›';
  window.VideoNodeTwo?.renderReadingSteps(s);
 }
 window.VideoStoryboardProcess={render,pendingIdea,applyIdea};
})();

;
// workspace-lighting.js
(() => {
 'use strict';
 const base='../03素材与提示词/影像/',order=['morning','noon','afternoon','evening','night'];
 const assets=window.VideoSceneAssets;
 // V04: per-period relighting calibrated against the user's full text-line frames.
 // Photographic evidence stays independent; only ambient studio/field surfaces use these.
 const workspace=[
  {image:'场景光照V04/studio_morning_v04.webp'},
  {image:'场景光照V04/studio_noon_v04.webp'},
  {image:'场景光照V04/studio_afternoon_v04.webp'},
  {image:'场景光照V04/studio_evening_v04b.webp'},
  {image:'场景光照V04/studio_night_v04.webp'}
 ];
 // Field observation ends at dusk; later reviews are captured records, never a night visit.
 const field=[
  {image:'阳台椅子修订20261104/house_morning_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_noon_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_afternoon_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_evening_chair_v01.webp'}
 ];
 let stacks=[],workspaceStacks=[],fieldStack=null,mounted=false,request=null,last=0;
 const surfaces=new WeakMap();
 const oneHot=(i,n)=>Array.from({length:n},(_,j)=>+(j===i));
 // Same-day work passes each intervening period. A new day cuts to its fixed opening.
 function periods(from,to,crossDay){return crossDay||to<=from?[to]:Array.from({length:to-from},(_,i)=>from+i+1);}
 // Each state is an opaque full-canvas plate. Convert desired weights to source-over alpha.
 function alphas(weights){let above=0;const result=Array(weights.length).fill(0);for(let i=weights.length-1;i>=0;i--){const remaining=1-above;result[i]=remaining>1e-8?Math.min(1,Math.max(0,weights[i]/remaining)):0;above+=weights[i];}return result;}
 function asset(file){return base+file;}
 function image(file,cls,opacity){const e=document.createElement('img');if(file)e.src=asset(file);e.alt='';if(cls)e.className=cls;if(opacity!==undefined)e.style.opacity=opacity;return e;}
 function loadLayer(stack,index){
  const layer=stack.layers[index],state=stack.states[index];
  const sources=[state.image,...(state.overlay?[state.overlay]:[])];
  const entries=stack.prepared[index]??=sources.map(file=>assets?.get(asset(file)));
  if(entries.some(entry=>entry&&!entry.ready))return false;
  if(!layer.firstChild){layer.append(image(state.image));if(state.overlay)layer.append(image(state.overlay,'environment-overlay',state.opacity??1));}
  return [...layer.children].every(child=>child.complete&&child.naturalWidth>0);
 }
 function paint(stack,weights){stack.weights=weights;const values=alphas(weights);stack.layers.forEach((layer,i)=>layer.style.opacity=values[i]);}
 function create(target,states,fieldMode=false){
  const root=document.createElement('div');root.className='workspace-lighting'+(fieldMode?' field-lighting':'');root.setAttribute('aria-hidden','true');const fallback=image(null,'environment-fallback');root.append(fallback);
  const layers=states.map((_,i)=>{const group=document.createElement('div');group.className='workspace-time-layer';group.dataset.workspaceLayer=order[i];root.append(group);return group;});target.prepend(root);
  const stack={root,layers,states,fallback,prepared:[],key:null,weights:oneHot(0,states.length),transition:null};paint(stack,stack.weights);stacks.push(stack);return stack;
 }
 function mount(){if(mounted)return;mounted=true;
  for(const target of [document.getElementById('deskImage')?.parentElement,document.querySelector('.explore-stage'),document.getElementById('materialsDrawer')])if(target)workspaceStacks.push(create(target,workspace));
  const fieldTarget=document.getElementById('background')?.parentElement;if(fieldTarget)fieldStack=create(fieldTarget,field,true);
 }
 function tick(now){const paused=document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused'),delta=paused?0:Math.min(100,Math.max(0,now-last));last=now;let active=false;
  for(const stack of stacks){
   const t=stack.transition;if(!t)continue;
   if(!loadLayer(stack,t.to)){
    if(now<t.deadline){active=true;continue;}
    stack.layers[t.to].replaceChildren();stack.prepared[t.to]=null;stack.transition=null;stack.key=null;continue;
   }
   stack.root.classList.add('is-ready');
   if(t.duration===0){paint(stack,oneHot(t.to,stack.layers.length));stack.transition=null;continue;}
   t.elapsed+=delta;const p=Math.min(1,t.elapsed/t.duration),e=p*p*(3-2*p);paint(stack,t.from.map((v,i)=>v*(1-e)+(i===t.to?e:0)));
   if(p===1)stack.transition=null;else active=true;
  }
  request=active?requestAnimationFrame(tick):null;
 }
 function set(stack,target){const to=Math.min(stack.layers.length-1,Math.max(0,order.indexOf(target.time))),key=target.day+':'+to;if(stack.key===key)return;const first=stack.key===null,crossDay=!first&&stack.key.split(':')[0]!==String(target.day);stack.key=key;
  const layerReady=loadLayer(stack,to);
  if(first)stack.fallback.src=asset(stack.states[to].image);
  const instant=target.instant||!stack.root.classList.contains('is-ready')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(instant&&layerReady){
   stack.transition=null;stack.root.classList.add('is-ready');paint(stack,oneHot(to,stack.layers.length));return;
  }
  stack.transition={from:[...stack.weights],to,elapsed:0,duration:instant?0:crossDay?500:740,deadline:performance.now()+12500};if(!request){last=performance.now();request=requestAnimationFrame(tick);}
  if(stack.states[to+1])assets?.get(asset(stack.states[to+1].image));
 }
 function setTime(target){mount();if(!order.includes(target.time))return;document.body.dataset.workspaceTime=target.time;for(const stack of workspaceStacks)set(stack,target);}
 // Shared by future story surfaces and the lighting acceptance page. Never attach
 // this compositor to a photograph, a UI panel or the outside blind frame.
 function setSurface(element,environment,timing){
  if(!element||!['workspace','field'].includes(environment))return;
  let entries=surfaces.get(element);if(!entries){entries={};surfaces.set(element,entries);}
  if(!entries[environment])entries[environment]=create(element,environment==='field'?field:workspace);
  Object.entries(entries).forEach(([kind,stack])=>stack.root.hidden=kind!==environment);
  const target={day:timing.day,time:environment==='field'&&timing.time==='night'?'evening':timing.time};
  set(entries[environment],target);element.dataset.environment=environment;element.dataset.time=target.time;
 }
 function resolve(s){return window.VideoSceneTimeline.resolve(s);}
 function update(s){const timing=resolve(s);setTime({...timing,instant:s.stage==='materialWrap'});
  if(fieldStack&&s.route==='onsite'){const time=timing.fieldTime==='night'?'evening':timing.fieldTime;document.body.dataset.fieldTime=time;if(['onsite','field-record'].includes(timing.scene))set(fieldStack,{day:timing.scene==='field-record'?3:timing.day,time});}
  if(s.route==='onsite'){
   const source=document.getElementById('source'),detail=document.getElementById('softSource');
   if(source)source.textContent=timing.scene==='field-record'?timing.fieldLabel:'老屋现场 · '+timing.label;
   if(detail&&s.exploration?.active&&!s.exploration.photo)detail.textContent=window.VideoSceneTimeline.media.fieldDetail.label+' · 老人讲述';
  }
 }
 function source(s){
  const timing=resolve(s);
  if(s.stage==='explore'){
   if(s.route==='ai')return document.getElementById('background').src;
   return asset(field[Math.max(0,Math.min(field.length-1,order.indexOf(timing.fieldTime)))].image);
  }
  return asset(workspace[Math.max(0,order.indexOf(timing.time))].image);
 }
 function warmReturn(){
  mount();
  const stack=workspaceStacks[0];
  if(!stack)return;
  const night=workspace.length-1,entry=assets?.get(asset(workspace[night].image));
  if(entry)entry.done.then(ready=>{if(ready)loadLayer(stack,night);});
 }
 window.VideoWorkspaceLighting={update,resolve,setTime,setSurface,source,warmReturn,alphas,periods};
})();

;
// node-two.js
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

;
// node-three-content.js
(() => {
 'use strict';
 const entry={
  title:'同一个故事，整部用 AI 做和整部到现场拍，会有什么区别？',
  report:'最近有个短剧故事出了实拍版和 AI 版。故事大致一样，镜头却很不一样：实拍版常切到人物近景，让观众看两个人说话时的反应；AI 版加了俯拍和更长的运镜，把场地和人物的位置交代得更清楚。',
  prompt:'如果开工前就要定下整部片的做法，你会怎么选？用 AI，可以先试不同的场景和机位，得花时间让前后镜头里的人物和动作接得上。去现场拍，可以看着人物和环境临时调整，也得考虑场地、拍摄时间和补拍。这两种做法，哪一种更容易拍出你想要的东西？'
 };
 const discussion={
  // Authored examples based on the research, not quotations from viewers.
  comments:[
   '正文说 AI 版多了俯拍和长运镜，这样确实容易看清人物的位置。不过两个人说话时，我也想像实拍版那样，靠近看看对方听完是什么表情。',
   '同一个故事做成两版，差别还真不只是画面像不像。想要的场景眼下搭不出来，我会试试 AI；如果最在意人物当下的眼神、停顿和临时反应，我更想去现场拍。'
  ],
  choices:{
   A:{label:'想象中的过去',text:'让想象延伸，把讲述中的过去化成画面。',response:'我比较在意画面能不能把听到的事讲清楚。有些过去没留下影像，我会想试着把它做出来，也会交代哪些地方是根据讲述想象的。',reply:'这个我也会想试。有时候脑子里已经有个场景，但根本搭不出来。做出来以后，我会先看它跟前后接不接得上。'},
   B:{label:'细节串起的记忆',text:'从眼前的细节出发，串起日常里零散的记忆。',response:'我比较想看看已有的材料里还能发现什么。有时候一个细节就够让人想起一件事，我会想顺着这些细节把片子串起来。',reply:'我也喜欢看这种小地方。有时候一句话说完，镜头没马上切走，我才注意到旁边还有个反应。'}
  }
 };
 // Both routes discuss the same creative focus; public commenters know no private story details.
 const routes={ai:{...discussion},onsite:{...discussion}};
 const montage=['productionContinue','productionMidday','productionAfternoon','deliveryPreparation'];
 function processRecord(s){return (s.nodeTwo.process||[]).map(p=>p?.title).filter(Boolean).join(' → ')||(s.nodeTwo.choice==='A'?'交给AI生成 → 对照已有材料 → 确认分镜脚本':'从细节联想 → AI辅助成稿 → 确认分镜脚本');}
 function reviewFrames(s){return window.VideoRecords?window.VideoRecords.frames(s):(s.nodeTwo.finalComposition?.length?s.nodeTwo.finalComposition:window.VideoNodeTwoContent.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto));}
 window.VideoNodeThreeContent={entry,routes,montage,processRecord,reviewFrames};
})();


;