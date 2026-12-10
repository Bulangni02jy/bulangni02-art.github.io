// gameplay-viewport.js
/* Keep both story lines at the same caption edge instead of allowing focus to choose the crop. */
(()=>{
 let frame=0;
 function align(){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   const text=document.querySelector('.experience-page .scene-window');
   const view=[...document.querySelectorAll('#deskView,#exploreView')].find(e=>e.getClientRects().length);
   const scene=text||view?.querySelector('.scene-window');
   const panel=text?document.querySelector('.experience-page .interaction-panel'):view?.querySelector('.story-panel');
   if(!scene||!panel||!panel.getClientRects().length||panel.inert||scene.classList.contains('is-paused'))return;
   const pairedLayout=text?.closest('.story-layout')||view;
   if(pairedLayout&&getComputedStyle(pairedLayout).display==='grid'){
    if(window.scrollY)window.scrollTo({top:0,behavior:'instant'});
    return;
   }
   const rect=panel.getBoundingClientRect();
   const target=rect.height>innerHeight-32?rect.top+scrollY-16:rect.bottom+scrollY-innerHeight;
   window.scrollTo({top:Math.max(0,target),behavior:'instant'});
  });
 }
 window.GameplayViewport={align};
 addEventListener('resize',align);
 addEventListener('pageshow',align);
 align();
})();

;
// ../../公共资料/首页视觉/ending-garden-tools.js
window.EndingGardenTools = (frame, channel, { restart, home }) => {
  const overlay = document.createElement('div');
  overlay.className = 'centered-scene-frame garden-frame garden-overlay';
  const actorSlot = document.createElement('div');
  actorSlot.className = 'garden-actor-slot garden-inherited-mascot';
  const status = document.createElement('p');
  status.className = 'garden-opening-status';
  status.setAttribute('role','status');
  status.textContent = '正在打开建议…';
  const nav = document.createElement('nav');
  nav.className = 'home-functions garden-functions';
  nav.setAttribute('aria-label', '尾页功能');
  const sound = window.MessageSound;
  const volume = sound?.volume() ?? 100;
  nav.innerHTML = `
    <button type="button" data-message-sound aria-pressed="${Boolean(sound?.enabled())}" aria-label="背景音乐和提示音"></button>
    <details class="scene-volume" data-scene-volume><summary aria-label="调节音量">音量</summary><label class="scene-volume-panel"><span>总音量 <output data-volume-value>${volume}%</output></span><input type="range" min="0" max="100" step="1" value="${volume}" data-master-volume aria-label="总音量"></label></details>
    <button type="button" data-garden-action="pause" aria-pressed="false">暂停动效</button>
    <button type="button" data-garden-action="replay">重播</button>
    <button type="button" data-garden-action="all">直接看完</button>
    <button type="button" data-garden-action="back">返回回顾</button>
    <button type="button" data-garden-action="restart">重新开始</button>
    <button type="button" data-garden-action="home">返回入口</button>`;
  overlay.append(actorSlot, nav, status);

  const soundButton = nav.querySelector('[data-message-sound]');
  const setSoundLabel = () => {
    soundButton.textContent = soundButton.getAttribute('aria-pressed') === 'true' ? '声音开' : '声音关';
  };
  new MutationObserver(setSoundLabel).observe(soundButton, {attributeFilter: ['aria-pressed']});
  setSoundLabel();

  const pause = nav.querySelector('[data-garden-action="pause"]');
  function setPaused(paused) {
    overlay.dataset.paused = String(paused);
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? '继续动效' : '暂停动效';
  }
  nav.addEventListener('click', event => {
    const action = event.target.closest('[data-garden-action]')?.dataset.gardenAction;
    if (!action) return;
    if (action === 'restart') return restart();
    if (action === 'home') return home();
    if (action === 'back' && frame.parentElement.dataset.ready === 'false') return frame.parentElement.dispatchEvent(new Event('garden-cancel'));
    frame.contentWindow?.postMessage({channel, type: 'control', action}, location.protocol === 'file:' ? '*' : location.origin);
  });
  function setSpeech(amount) {
    actorSlot.style.setProperty('--garden-speech', String(amount));
  }
  function setCurtain(phase) {
    overlay.dataset.curtainPhase=phase;
    if (phase === 'closing' || phase === 'closed') setSpeech(0);
  }
  function setReady(ready) {
    frame.parentElement.dataset.ready=String(ready);
    frame.setAttribute('aria-hidden',String(!ready));
  }
  return {overlay, actorSlot, setPaused, setSpeech, setCurtain, setReady, home};
};

{
  const warmed = new Map();
  window.EndingGardenTools.warm = source => {
    const root = new URL('assets/images/ui/ending-garden/', new URL(source, location.href));
    for (const name of ['background-web-v1.webp','actor-web-v1.webp']) {
      const url = new URL(name,root).href;
      if (warmed.has(url)) continue;
      const image = new Image();
      image.fetchPriority = 'low';
      image.onerror = () => warmed.delete(url);
      image.src = url;
      warmed.set(url,image);
    }
  };
}

;
// ending-garden.js
window.TextGarden=(()=>{
 let root,iframe,tools,originalParent,mascot,previousTab='overview';
 function progress(){const advice=TextEndingAdvice.resolve(state);if(!state.endingGarden||state.endingGarden.groupId!==advice.id)state.endingGarden={groupId:advice.id,count:1,elapsed:0,paused:false,open:false};return state.endingGarden;}
 function close(){if(!root)return;progress().open=false;if(mascot&&originalParent)originalParent.prepend(mascot);mascot=null;originalParent=null;root.remove();root=null;iframe=null;document.getElementById('app').inert=false;state.finalTab=state.endingGarden?.returnTab||previousTab;TextPerception.save();document.querySelector('[data-action="final-tab-tips"]')?.focus({preventScroll:true});}
 function mount(){
  if(root||state.view!=='text'||state.storyStep!=='final')return;
  root=document.createElement('section');root.id='textGarden';root.className='garden-viewport';root.setAttribute('aria-label','花田中的写作建议');root.style.zIndex='9000';
  iframe=document.createElement('iframe');iframe.title='吉祥物的生活建议';iframe.src='ending-garden.html?v=20261208-responsive';
  const go=action=>{
   close();
   document.querySelector(`.final-review-footer [data-action="${action}"]`)?.click();
  };
  tools=EndingGardenTools(iframe,'text-ending-garden',{restart:()=>go('reset'),home:()=>go('home')});
  root.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)close();});
  root.addEventListener('garden-cancel',close);
  root.append(iframe,tools.overlay);tools.setReady(false);document.body.append(root);document.getElementById('app').inert=true;
 }
 function init(){
  const advice=TextEndingAdvice.resolve(state),look=TextPerception.resolve(state);const fresh=['lively','neutral'].includes(look.mode)&&!state.textMascotMotion?.motion;
  iframe?.contentWindow.postMessage({channel:'text-ending-garden',type:'init',advice:{...advice,showFreshActor:fresh},progress:progress()},location.protocol==='file:'?'*':location.origin);

  if(!fresh&&!mascot){mascot=document.querySelector('.final-presence [data-mascot-root]');if(mascot){originalParent=mascot.parentElement;tools.actorSlot.append(mascot);}}
 }
 addEventListener('message',e=>{if((location.protocol!=='file:'&&e.origin!==location.origin)||e.source!==iframe?.contentWindow||e.data?.channel!=='text-ending-garden')return;const msg=e.data;if(msg.type==='curtain')tools.setCurtain(msg.phase);else if(msg.type==='speech')tools.setSpeech(msg.amount);else if(msg.type==='home')tools.home();else if(msg.type==='ready')init();else if(msg.type==='presented'){tools.setReady(true);iframe.focus();}else if(msg.type==='back')close();else if(msg.type==='progress'&&msg.progress?.groupId===progress().groupId){const p=msg.progress;Object.assign(progress(),{count:Math.max(1,Math.min(3,Number(p.count)||1)),elapsed:Math.max(0,Number(p.elapsed)||0),paused:!!p.paused});tools.setPaused(!!p.paused);TextPerception.save();}});
 function sync(){if(state.view!=='text'||state.storyStep!=='final'){if(root)close();return;}EndingGardenTools.warm('ending-garden.html');if(state.endingGarden?.open)mount();}
 function open(){previousTab=state.finalTab==='tips'?'overview':state.finalTab;Object.assign(progress(),{open:true,returnTab:previousTab,count:1,elapsed:0,paused:false});TextPerception.save();mount();}
 sync();return {open,close,sync};
})();

;