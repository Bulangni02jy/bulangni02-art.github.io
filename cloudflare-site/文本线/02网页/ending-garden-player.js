(()=>{
 const $=id=>document.getElementById(id);let data=null,shown=0,elapsed=0,paused=false,last=performance.now(),saveClock=0,presented=false;
 const video=new URLSearchParams(location.search).get('line')==='video';
 const channel=video?'video-ending-garden':'text-ending-garden';
 document.documentElement.classList.toggle('garden-embedded', parent !== window);
 const send=(type,extra={})=>parent.postMessage({channel,type,...extra},location.protocol==='file:'?'*':location.origin);
 if(video){
  $('error').textContent='暂时无法打开尾页，请返回回顾后重试。';
 }
 const bubbleInterval=3;
 let speechAmount=0;
 // Each bubble gets a short phrase with rests between syllables.
 const syllables=[[.08,.28,.74],[.39,.31,1],[.76,.25,.72],[1.13,.31,.9],[1.5,.27,.76],[1.91,.32,1],[2.3,.23,.56],[2.58,.25,.72]];
 function updateInheritedSpeech(time){
  if(data.showFreshActor)return;
  const syllable=syllables.find(([start,length])=>time>=start&&time<start+length);
  const amount=syllable?Math.round(Math.sin(Math.PI*(time-syllable[0])/syllable[1])*syllable[2]*32)/32:0;
  if(amount===speechAmount)return;
  speechAmount=amount;
  send('speech',{amount});
 }
 function snapshot(){return {groupId:data.id,count:shown,elapsed,paused};}
 function save(){if(data)send('progress',{progress:snapshot()});}
 function fitDialogue(){
  const box=document.querySelector('.dialogue'),items=[...document.querySelectorAll('.bubble')];if(!items.length)return;
  items.forEach(p=>p.style.removeProperty('font-size'));
  let size=parseFloat(getComputedStyle(items[0]).fontSize);
  while(box.scrollHeight>box.clientHeight+1&&size>10.5){size-=.5;items.forEach(p=>p.style.fontSize=size+'px');}
  box.scrollTop=0;
 }
 function paint(){
  const host=$('bubbles');while(host.children.length>shown)host.lastElementChild.remove();data.messages.slice(host.children.length,shown).forEach(text=>{const p=document.createElement('p');p.className='bubble';p.textContent=text;host.append(p);});
  $('finished').hidden=shown<data.messages.length;$('pause').textContent=paused?'继续':'暂停';$('progress').textContent=shown+' / '+data.messages.length;
  document.querySelector('.actor').hidden=!data.showFreshActor;document.querySelector('.garden').classList.toggle('is-paused',paused);window.GardenWind?.setPaused(paused);requestAnimationFrame(fitDialogue);
 }
 addEventListener('message',e=>{
  if(e.source!==parent||(location.protocol!=='file:'&&e.origin!==location.origin)||e.data?.channel!==channel)return;
  if(e.data.type==='control'){
   const action=e.data.action;
   if(action==='back'||(data&&['pause','replay'].includes(action)))$(action).click();
   return;
  }
  if(e.data.type!=='init'||data)return;
  data=e.data.advice;
  const title=$('garden-advice-title');
  $('garden-advice-title-copy').textContent=data.title||'';
  title.hidden=!data.title;
  title.closest('.dialogue').classList.toggle('has-advice-title',!!data.title);
  shown=1;elapsed=0;paused=false;paint();save();
  const background=document.querySelector('.background');
  function present(){
   if(presented)return;
   clearTimeout(timer);presented=true;
   send('presented');
  }
  const timer=setTimeout(present,2400);
  background.decode().catch(()=>{}).then(present);
 });
 $('back').onclick=()=>{save();send('back');};$('pause').onclick=()=>{paused=!paused;paint();save();};$('replay').onclick=()=>{$('bubbles').replaceChildren();shown=1;elapsed=0;paused=false;updateInheritedSpeech(elapsed);window.GardenActor?.restart();window.GardenWind?.restart();paint();save();};
 addEventListener('keydown',e=>{if(e.key==='Escape')$('back').click();});
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const active=Boolean(data&&presented&&!paused&&!document.hidden);
  window.GardenActor?.setPaused(!active);
  window.GardenWind?.setPaused(!active);
  if(active){
   elapsed+=dt;
   window.GardenActor?.setSpeaking(elapsed<bubbleInterval);
   if(shown<data.messages.length){
    saveClock+=dt;
    if(elapsed>=bubbleInterval){shown++;elapsed=0;paint();save();fitDialogue();}
    else if(saveClock>=1){saveClock=0;save();}
   }
   updateInheritedSpeech(elapsed);
  }
  requestAnimationFrame(tick);
 }
 window.GardenPlayer={snapshot:()=>data?{...snapshot(),presented}:null};send('ready');requestAnimationFrame(tick);
 addEventListener('resize',()=>requestAnimationFrame(fitDialogue));
 document.fonts.ready.then(fitDialogue);
 setTimeout(()=>{if(!data){$('error').hidden=false;}},5000);
})();

