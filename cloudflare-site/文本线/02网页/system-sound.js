/* Glass UI cues. Observe only transitions caused by trusted user gestures. */
(() => {
  const base = new URL('assets/audio/system-glass/', document.currentScript.src);
  const names = {open:'01-open',close:'02-close',click:'03-click',on:'04-sound-on',volume:'05-volume',back:'06-back',restart:'07-restart'};
  const cues = Object.fromEntries(Object.entries(names).map(([key,name]) => {
    const audio = new Audio(new URL(name+'.wav',base)); audio.preload='auto'; return [key,audio];
  }));
  let current=null, last=-Infinity, volumeTimer=0, gesture=0, dragging=false;
  function stop() { if(current){current.pause();current.currentTime=0;current=null;} }
  function play(kind) {
    const sound=window.MessageSound;
    if(!sound?.enabled() || sound.volume()===0 || document.hidden) {stop();return;}
    const now=performance.now(); if(now-last<80)return; last=now;
    stop(); current=cues[kind]; current.volume=.8*sound.volume()/100;
    current.currentTime=0; current.play().catch(()=>{});
  }
  function snapshot() {
    return {
      volume:!!document.querySelector('[data-scene-volume][open]'),
      gameplay:!!document.querySelector('dialog.gameplay-intro[open]'),
      enabled:window.MessageSound?.enabled()
    };
  }
  function react(event) {
    if(!event.isTrusted || (event.type==='keydown'&&event.key!=='Escape'))return;
    const target=event.target.closest?.('button,summary,input');
    if(target?.disabled)return;
    const before=snapshot();
    const id=++gesture;
    const action=target?.dataset.action;
    const navigation=event.type==='click'&&(action==='home'||action==='reset');
    const beforeView=typeof state!=='undefined'?state.view:null;
    setTimeout(()=>{
      if(id!==gesture)return;
      const after=snapshot();
      if(!after.enabled){stop();return;}
      if(navigation){
        // Text-line reset executes directly; do not invent a confirmation dialog.
        const afterView=typeof state!=='undefined'?state.view:null;
        if(action==='reset'||beforeView!==afterView)play(action==='home'?'back':'restart');
        return;
      }
      if(!before.enabled&&after.enabled){play('on');return;}
      const keys=['volume','gameplay'];
      if(keys.some(k=>!before[k]&&after[k]))play('open');
      else if(keys.some(k=>before[k]&&!after[k]))play('close');
    },0);
  }
  document.addEventListener('click',react,true);
  document.addEventListener('keydown',react,true);
  document.addEventListener('pointerdown',event=>{
    if(event.target.matches('[data-master-volume]')){dragging=true;clearTimeout(volumeTimer);}
  });
  document.addEventListener('pointerup',()=>{dragging=false;});
  document.addEventListener('pointercancel',()=>{dragging=false;clearTimeout(volumeTimer);});
  // A change event occurs on release; keyboard input is merged after a short pause.
  document.addEventListener('input',event=>{
    if(!event.isTrusted||!event.target.matches('[data-master-volume]'))return;
    clearTimeout(volumeTimer);
    if(!window.MessageSound?.volume())stop();
    if(!dragging)volumeTimer=setTimeout(()=>play('volume'),250);
  });
  document.addEventListener('change',event=>{
    if(!event.isTrusted||!event.target.matches('[data-master-volume]'))return;
    clearTimeout(volumeTimer);play('volume');
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(volumeTimer);stop();}});
  window.addEventListener('pagehide',()=>{clearTimeout(volumeTimer);stop();});
})();
