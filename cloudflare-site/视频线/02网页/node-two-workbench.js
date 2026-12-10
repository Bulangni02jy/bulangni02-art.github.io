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
