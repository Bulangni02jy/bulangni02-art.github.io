(() => {
  const $=id=>document.getElementById(id),run=$('run'),canvas=$('actor'),ctx=canvas.getContext('2d');
  const computer=$('computer'),paper=$('paper'),actor=new JourneyActor(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,t)=>a+(b-a)*t;
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n)},range=(p,a,b)=>smooth((p-a)/(b-a));
  const send=(el,data)=>el.contentWindow.postMessage(data,'*');
  function loaded(el,type){return new Promise(resolve=>addEventListener('message',e=>{if(e.source===el.contentWindow&&e.data?.type===type)resolve()}))}
  // Match the approved road. Shared tangents make both joins continuous.
  const segments=[[[.24,.465],[.30,.472],[.38,.478],[.43,.501]],[[.43,.501],[.48,.524],[.61,.56],[.64,.64]],[[.64,.64],[.67,.72],[.74,.81],[.86,.87]]];
  function bezier(a,t){const s=1-t;return{x:s*s*s*a[0][0]+3*s*s*t*a[1][0]+3*s*t*t*a[2][0]+t*t*t*a[3][0],y:s*s*s*a[0][1]+3*s*s*t*a[1][1]+3*s*t*t*a[2][1]+t*t*t*a[3][1]}}
  // Travel measured in apparent body widths: far-away steps stay small.
  const samples=[];let length=0,old=null;
  for(let j=0;j<3;j++)for(let i=0;i<=200;i++){
    if(j&&i===0)continue;
    const q=bezier(segments[j],i/200),scale=.30+.84*clamp((q.y-.465)/.405);
    if(old)length+=Math.hypot((q.x-old.x)*1672,(q.y-old.y)*941)/(1672*.15*scale);
    samples.push({...q,scale,length});old=q;
  }
  function pose(p){const d=p*length;let lo=0,hi=samples.length-1;while(lo<hi){const m=(lo+hi)>>1;if(samples[m].length<d)lo=m+1;else hi=m}const b=samples[lo],a=samples[Math.max(0,lo-1)],t=(d-a.length)/(b.length-a.length||1);return{x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),scale:mix(a.scale,b.scale,t)}}
  let progress=0,target=0,velocity=0,clock=0,last=null,paused=false,automatic=false,ready=false,visible=true,vivid=1,ink=0;
  let shownComputer=false,shownPaper=false,lastInk=-1,frameIndex=0,phase=0,previous=null;
  const scrollRange=()=>Math.max(1,run.offsetHeight-innerHeight);
  const readScroll=()=>target=clamp((scrollY-run.offsetTop)/scrollRange());
  const scrollToProgress=p=>scrollTo(0,run.offsetTop+p*scrollRange());
  function setPaused(value){paused=value;$('pause').textContent=value?'继续':'暂停';send(computer,{type:value?'road-computer-pause':'road-computer-resume'});send(paper,{type:'cloud-paper-freeze',paused:value})}
  function update(dt){
    clock+=dt;
    if(automatic){target=clamp(target+dt/34);scrollToProgress(target);if(target===1){automatic=false;$('auto').textContent='自动走一遍'}}
    const before=progress;
    if(reduce.matches)progress=target;
    else if(dt){
      const error=target-progress,wanted=Math.max(-.05,Math.min(.05,error*5));
      velocity=mix(velocity,wanted,1-Math.exp(-dt/.20));
      const next=progress+velocity*dt;
      if((target-progress)*(target-next)<=0){progress=target;velocity=0}else progress=clamp(next);
    }
    const q=pose(progress),width=1672*.15*q.scale,x=q.x*1672,y=q.y*941;
    const delta=Math.abs(progress-before);
    // Spatial influence; no wait timer, gaze state, or invisible stopping zone.
    const loss=range(progress,.13,.35),restore=range(progress,.51,.78);
    vivid=1-loss*(1-restore);
    ink=Math.max(ink,range(progress,.43,.79));
    const moving=delta>.000002;
    if(moving){phase+=delta*length/.24;frameIndex=Math.floor(phase*8)%8}
    else if(Math.abs(target-progress)<.0002&&Math.abs(velocity)<.001){frameIndex=phase%1<.5?0:4}
    const frame=reduce.matches?0:frameIndex;
    ctx.clearRect(0,0,1672,941);
    // A single atlas for the whole route prevents pose-set cuts and ghost faces.
    actor.draw(ctx,{key:'walk',index:frame,x,y,width,vivid,clock,reduced:reduce.matches});
    const cv=progress>=.025&&progress<.53,pv=progress>=.38&&progress<.99;
    if(cv!==shownComputer){shownComputer=cv;send(computer,{type:cv?'road-computer-show':'road-computer-hide'})}
    if(pv!==shownPaper){shownPaper=pv;send(paper,{type:pv?'cloud-paper-show':'cloud-paper-hide'});lastInk=-1}
    computer.style.opacity=String(1-range(progress,.40,.53));paper.style.opacity=String(1-range(progress,.93,.99));
    $('code-caption').style.opacity=String(range(progress,.04,.10)*(1-range(progress,.40,.53))*.85);
    $('ink-caption').style.opacity=String(range(progress,.40,.46)*(1-range(progress,.93,.99))*.85);
    if(pv&&(lastInk<0||Math.abs(ink-lastInk)>.001)){send(paper,{type:'cloud-paper-seek',progress:ink});lastInk=ink}
    const zone=progress<.13?'approach':progress<.40?'computer':progress<.51?'between':progress<.80?'paper':'departure';
    $('stop-computer').classList.toggle('active',zone==='computer');$('stop-paper').classList.toggle('active',zone==='paper');
    $('progress').style.width=progress*100+'%';$('entrances').classList.toggle('visible',progress>.975);
    $('status').textContent=paused?'已暂停':zone==='computer'?'经过运算代码，颜色与回应逐渐减弱':zone==='paper'?'经过手写草稿，边走边恢复鲜活':zone==='departure'?'继续沿路走近':'向下滚动，沿路前行';
    Object.assign(document.body.dataset,{ready:'true',zone,progress:String(progress),vivid:String(vivid),ink:String(ink),actorFrame:'walk:'+frame,footX:String(x),footY:String(y),moving:String(moving),mouth:vivid<.2?'flat':vivid<.7?'round':'smile'});
    previous=q;
  }
  function reset(){automatic=false;setPaused(false);progress=target=velocity=phase=clock=ink=0;vivid=1;lastInk=-1;frameIndex=0;previous=null;scrollToProgress(0);$('auto').textContent='自动走一遍';shownComputer=shownPaper=false;send(computer,{type:'road-computer-hide'});send(paper,{type:'cloud-paper-hide'});update(0)}
  function tick(now){const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;if(ready&&!paused&&visible)update(dt);requestAnimationFrame(tick)}
  $('auto').onclick=()=>{if(automatic){automatic=false;$('auto').textContent='自动走一遍';return}if(progress>.98)reset();automatic=true;setPaused(false);$('auto').textContent='停止自动预览'};
  $('pause').onclick=()=>setPaused(!paused);$('restart').onclick=reset;
  addEventListener('scroll',()=>{if(!automatic)readScroll()},{passive:true});
  const manual=()=>{automatic=false;$('auto').textContent='自动走一遍'};
  addEventListener('wheel',manual,{passive:true});addEventListener('touchstart',manual,{passive:true});
  addEventListener('keydown',e=>{if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))manual()});
  addEventListener('resize',readScroll);document.addEventListener('visibilitychange',()=>{visible=!document.hidden;last=null});
  Promise.all([actor.ready,loaded(computer,'road-computer-ready'),loaded(paper,'cloud-paper-ready')]).then(()=>{ready=true;$('loading').hidden=true;for(const id of ['auto','pause','restart'])$(id).disabled=false;readScroll();update(0);requestAnimationFrame(tick)}).catch(e=>{console.error(e);$('loading').hidden=true;$('error').hidden=false});
})();

