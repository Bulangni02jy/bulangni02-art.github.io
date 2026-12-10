(() => {
 'use strict';
 const E=window.VideoEndingContent;
 let root,dialog,garden,gardenTools,lastState,lastTab;
 const $=s=>root.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const btn=(label,fn,cls='ve-link')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
 function ui(s){const u=s.nodeFour.endingRead||{};return {tab:u.tab==='overview'?'overview':'trace',trace:Number.isInteger(u.trace)&&u.trace>=0&&u.trace<E.names.length?u.trace:null};}
 function change(patch,options){const api=window.VIDEO_NODE_FOUR,s=api.getState();api.update({endingRead:{...s.nodeFour.endingRead,...ui(s),...patch}});draw(api.getState(),options);}
 function frameImage(frame){
  if(!frame.image)return el('p','ve-empty','这张分镜没有保存图像。');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',window.VideoRecords.crop(frame).join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',frame.title||'已保存分镜');
  for(const href of [frame.image,frame.clues].filter(Boolean)){const n=document.createElementNS(ns,'image');n.setAttribute('href',href);n.setAttribute('width','1672');n.setAttribute('height','940');svg.append(n);}return svg;
 }
 function closeDialog(){dialog.close();}
 function openDialog(title,content,trigger){
  dialog.replaceChildren();const head=el('header','ve-modal-head');head.append(el('h2','',title),btn('关闭',closeDialog));dialog.append(head,content);dialog.onclose=()=>{if(trigger?.isConnected)trigger.focus({preventScroll:true});};dialog.showModal();
 }
 function attributedLine(frame,cls=''){const line=window.VideoSpeakerIcons.render(el('p',cls),frame.speaker||'声音／字幕');line.append('：'+frame.line);return line;}
 function showFrame(event,f){const body=el('div','ve-frame-detail');body.append(frameImage(f));if(f.picture)body.append(el('p','',f.picture));if(f.line)body.append(attributedLine(f));if(f.source)body.append(el('small','','来源：'+f.source));openDialog(f.title||'交付分镜',body,event.currentTarget);}
 function showRecords(){
  const s=lastState,data=E.build(s),body=el('div','ve-records');if(data.warning)body.append(el('p','ve-record-warning',data.warning));
  body.classList.add('ve-delivery-records');const gallery=el('div','ve-delivery-gallery');body.append(gallery);
  const audit=el('details','ve-delivery-audit');audit.append(el('summary','','查看制作与确认记录'));const logs=el('div','');audit.append(logs);
  const section=(title,text)=>{const n=el('section','');n.append(el('h3','',title),el('p','',text));logs.append(n);};
  data.frames.forEach(f=>{const card=el('article','ve-delivery-card');card.dataset.frameId=f.id;card.append(frameImage(f),el('h3','',f.title||'交付分镜'));if(f.line)card.append(attributedLine(f,'ve-delivery-line'));const details=el('details','ve-delivery-source');details.append(el('summary','','画面说明与来源'));if(f.picture)details.append(el('p','',f.picture));if(f.source)details.append(el('p','','来源：'+f.source));if(f.limit)details.append(el('p','',f.limit));card.append(details);gallery.append(card);});
  if(!data.frames.length)section('交付分镜','本轮没有保存的交付分镜。');
  (window.PerceptionJourney?.describe(s.perceptionJourney)||[]).forEach(text=>section('可选确认记录',text));
  if(data.orderNotes.length)section('中段顺序取舍',data.orderNotes.join('\n'));
  if(data.decisionNotes.length)section('阳台取景经过',data.decisionNotes.join('\n'));
  section('实际额外修改',data.edits.length?data.edits.map(x=>typeof x==='string'?x:x?.note||x?.text||JSON.stringify(x)).join('\n'):'本轮没有记录额外修改。');
  if(s.nodeTwo.process?.length)section('分镜形成过程 · 剧情记录',s.nodeTwo.process.map(p=>p.title).filter(Boolean).join(' → '));
  if(s.nodeFour.choice)section('交付后 · 已发送回应',s.nodeFour.sentText||'本轮记录了回应选择，但未保存发送正文。');
  if(s.nodeFour.replyText)section('交付后 · 对方回复',s.nodeFour.replyText);
  section('记录阶段','分镜与材料取舍属于交付版本。客户补充的记忆和新家近况发生在交付之后，不改写此前的版本；新家椅子也不据此认定为老屋的同一把椅子。');
  body.append(audit);openDialog('交付版本 · 图文回看',body,$('.ve-record-button'));
 }
 function openGarden(){
  const entry=$('.ve-garden-entry');
  if(!garden){
   garden=el('dialog','ve-garden garden-viewport');
   garden.setAttribute('aria-label','《留痕》尾页');
   const frame=el('iframe','ve-garden-frame');
   frame.title='《留痕》花田尾页';
   const tools=gardenTools=EndingGardenTools(frame,'video-ending-garden',{
    restart:()=>document.getElementById('restart').click(),
    home:()=>document.getElementById('home').click()
   });
   garden.append(frame,tools.overlay);
   garden.addEventListener('garden-cancel',()=>garden.close());
   addEventListener('message',event=>{
    if(!garden.open||event.source!==frame.contentWindow||event.data?.channel!=='video-ending-garden')return;
    if(location.protocol!=='file:'&&event.origin!==location.origin)return;
    if(event.data.type==='curtain')tools.setCurtain(event.data.phase);
    if(event.data.type==='speech')tools.setSpeech(event.data.amount);
    if(event.data.type==='home')tools.home();
    if(event.data.type==='back')garden.close();
    if(event.data.type==='presented'){tools.setReady(true);frame.focus({preventScroll:true});}
    if(event.data.type==='progress')tools.setPaused(Boolean(event.data.progress?.paused));
    if(event.data.type==='ready'){
     const motion=lastState.mascotMotion;
     const showFreshActor=!motion||motion.state==='smile'&&!motion.motion;
     const mascot=$('.ve-mascot');
     const advice=window.VideoEndingAdvice?.resolve(lastState)??{id:'video-farewell',messages:['谢谢你，陪我把这段故事走完。']};
     if(!showFreshActor&&mascot)tools.actorSlot.append(mascot);
     frame.contentWindow.postMessage({
      channel:'video-ending-garden',
      type:'init',
      advice:{...advice,showFreshActor}
     },location.protocol==='file:'?'*':location.origin);

    }
   });
   garden.addEventListener('close',()=>{
    if(garden.open)return;
    frame.src='about:blank';
    const mascot=garden.querySelector('.ve-mascot');
    if(mascot)root.append(mascot);
    if(!root.hidden)entry.focus({preventScroll:true});
   });
   document.body.append(garden);
  }
  gardenTools.setReady(false);
  garden.showModal();
  garden.querySelector('iframe').src='../../文本线/02网页/ending-garden.html?line=video&v=20261208-curtain-1500';
 }
 function mount(){
  if(root)return;
  root=el('section','ve-ending');root.id='videoEnding';root.setAttribute('aria-label','视频线结局回顾');root.hidden=true;
  root.innerHTML=`<div class="ve-stage">
   <article class="ve-slate">
    <div class="ve-clapper" aria-hidden="true"></div>
    <nav class="ve-tabs" aria-label="回顾内容"></nav>
    <div class="ve-paper">
     <aside class="ve-notice" aria-labelledby="veNoticeTitle">
      <h2 id="veNoticeTitle">关于这份回望</h2>
      <p>下面的内容，是对你这一次选择轨迹的解读。<strong>它不代表对你的性格或 AI 依赖程度作出判断。</strong> 这里回看工具如何参与这次创作，以及你如何根据材料和自己的观察作出选择。</p>
     </aside>
     <h2 id="veReadingTitle" tabindex="-1"></h2>
     <p class="ve-record-warning" role="status" hidden></p>
     <div class="ve-bubbles" role="region" aria-labelledby="veReadingTitle" tabindex="0"></div>
     <div class="ve-page-turn">
      <button class="ve-turn-button ve-next-overview" type="button">继续看创作回望 <span aria-hidden="true">↗</span></button>
      <button class="ve-turn-button ve-garden-entry" type="button" aria-haspopup="dialog" aria-label="翻到视频线尾页" hidden>听它再说几句 <span aria-hidden="true">↗</span></button>
     </div>
    </div>
   </article></div>
   <footer class="ve-footer"><button type="button" class="ve-link ve-back">返回客户聊天</button><button type="button" class="ve-link ve-record-button">查看本次记录 ↗</button><button type="button" class="ve-link ve-materials">回看探索记录 ↗</button><button type="button" class="ve-link ve-restart">重新体验 ↗</button></footer><img class="ve-mascot" src="assets/ending/mascot.png" loading="lazy" alt="陪你回看创作的吉祥物">`;
  document.querySelector('main').append(root);dialog=el('dialog','ve-modal');dialog.setAttribute('aria-label','结局详细记录');document.body.append(dialog);
  $('.ve-garden-entry').onclick=openGarden;
  $('.ve-next-overview').onclick=()=>{
   change({tab:'overview',trace:null});
   $('[data-ve-focus="tab-overview"]').focus({preventScroll:true});
  };
  $('.ve-back').onclick=()=>{window.VIDEO_NODE_FOUR.update({view:'chat'});window.VIDEO_NODE_FOUR.go('feedback');};$('.ve-materials').onclick=()=>document.getElementById('materialsToggle').click();$('.ve-restart').onclick=()=>document.getElementById('restart').click();$('.ve-record-button').onclick=showRecords;
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 }
 function highlighted({text,tool,actions=[]}){
  const p=el('p','');
  const keys=[{text:tool,tag:'strong'},...actions.map(text=>({text,tag:'em'}))]
   .filter(key=>key.text).map(key=>({...key,index:text.indexOf(key.text)}))
   .filter(key=>key.index>=0).sort((a,b)=>a.index-b.index);
  let end=0;
  for(const key of keys){
   if(key.index<end)continue;
   p.append(text.slice(end,key.index),el(key.tag,'',key.text));
   end=key.index+key.text.length;
  }
  p.append(text.slice(end));
  return p;
 }
 function photo(illustration){
  const figure=el('figure','ve-inline-photo'),picture=btn('',event=>showFrame(event,illustration.frame),'ve-photo-open');
  picture.setAttribute('aria-label','放大查看'+illustration.caption);
  picture.append(frameImage(illustration.frame));
  figure.append(picture,el('figcaption','',illustration.caption));
  return figure;
 }
 function draw(s,{reveal=false}={}){
  const focused=document.activeElement?.dataset?.veFocus;
  lastState=s;
  const data=E.build(s),u=ui(s);
  const isTrace=u.tab==='trace';
  const tabs=$('.ve-tabs');
  tabs.replaceChildren();
  for(const [id,title] of [['trace','选择轨迹'],['overview','创作回望']]){
   const b=btn(title,()=>{if(ui(lastState).tab!==id)change({tab:id,trace:null},{reveal:id==='trace'});},'ve-tab');
   b.dataset.veFocus='tab-'+id;
   b.setAttribute('aria-current',String(u.tab===id));
   tabs.append(b);
  }
  $('.ve-next-overview').hidden=!isTrace;
  $('.ve-garden-entry').hidden=isTrace;
  $('#veReadingTitle').textContent=isTrace?'这次创作，你怎样作出选择？':data.overview.title;
  const warning=$('.ve-record-warning');
  warning.textContent=data.warning;
  warning.hidden=!data.warning;
  const reading=$('.ve-bubbles'),scroll=lastTab===u.tab?reading.scrollTop:0;
  lastTab=u.tab;
  reading.classList.toggle('ve-trace',isTrace);
  reading.replaceChildren();
  const fields=el('div',isTrace?'ve-fields ve-fields-trace':'ve-fields ve-fields-overview');
  const photos=el('div','ve-photo-strip');
  if(isTrace){
   data.trace.forEach((item,i)=>{
    const field=el('section','ve-field');
    if(reveal){field.classList.add('ve-reveal');field.style.setProperty('--ve-delay',i*650+'ms');}
    field.append(el('h3','',item.title),highlighted(item.copy));
    fields.append(field);
    if(item.photo)photos.append(photo(item.photo));
   });
  }else{
   for(const [index,text] of data.overview.messages.entries()){
    const field=el('div','ve-field');
    field.append(highlighted({text,actions:data.overview.highlights[index]}));
    fields.append(field);
   }
   if(data.overview.photo)photos.append(photo(data.overview.photo));
  }
  reading.append(fields);
  if(photos.childElementCount)reading.append(photos);
  reading.scrollTop=scroll;
  if(focused){[...root.querySelectorAll('[data-ve-focus]')].find(b=>b.dataset.veFocus===focused)?.focus({preventScroll:true});}
 }
 function render(s){
  mount();
  const entering=root.hidden;
  root.hidden=s.stage!=='ending';
  if(!root.hidden)EndingGardenTools.warm('../../文本线/02网页/ending-garden.html');
  if(root.hidden){if(dialog.open)dialog.close();if(garden?.open)garden.close();return;}
  const reading=ui(s);
  draw(s,{reveal:entering&&reading.tab==='trace'&&reading.trace===null});
 }
 window.VideoEnding={render};
})();
