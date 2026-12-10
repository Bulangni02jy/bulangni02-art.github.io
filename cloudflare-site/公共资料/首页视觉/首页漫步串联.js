(() => {
  const run=document.getElementById('run'),canvas=document.getElementById('actor'),ctx=canvas.getContext('2d');
  const computer=document.getElementById('computer'),paper=document.getElementById('paper');
  const autoButton=document.getElementById('auto'),pauseButton=document.getElementById('pause'),restartButton=document.getElementById('restart');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)'),actor=new JourneyActor();
  const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
  const between=(p,a,b)=>ease((p-a)/(b-a));
  const curve=(points,t)=>{const a=(1-t)**3,b=3*(1-t)**2*t,c=3*(1-t)*t*t,d=t**3;return{x:points[0][0]*a+points[1][0]*b+points[2][0]*c+points[3][0]*d,y:points[0][1]*a+points[1][1]*b+points[2][1]*c+points[3][1]*d}};
  const paths=[[[.24,.465],[.30,.472],[.39,.485],[.43,.501]],[[.43,.501],[.54,.519],[.64,.565],[.64,.64]],[[.64,.64],[.67,.70],[.74,.81],[.86,.87]]];
  let progress=0,target=0,clock=0,last=null,paused=false,automatic=false,ready=false,visible=true;
  let computerAge=0,paperAge=0,computerLeftAge=0,paperLeftAge=0,computerSeen=false,paperSeen=false;
  let shownComputer=false,shownPaper=false,ink=0,lastInk=-1,vivid=1,gait=0,previousPoint=null,lastFrameAt=0,walkIndex=0,idleAge=0;
  const send=(element,message)=>element.contentWindow.postMessage(message,'*');
  const computerLoaded=new Promise(resolve=>addEventListener('message',e=>{if(e.source===computer.contentWindow&&e.data?.type==='road-computer-ready')resolve()}));
  const paperLoaded=new Promise(resolve=>addEventListener('message',e=>{if(e.source===paper.contentWindow&&e.data?.type==='cloud-paper-ready')resolve()}));
  function scrollRange(){return Math.max(1,run.offsetHeight-innerHeight)}
  function readScroll(){target=clamp((scrollY-run.offsetTop)/scrollRange())}
  function scrollToProgress(p){scrollTo(0,run.offsetTop+p*scrollRange())}
  function setPaused(value){paused=value;pauseButton.textContent=paused?'继续':'暂停';send(computer,{type:paused?'road-computer-pause':'road-computer-resume'});send(paper,{type:'cloud-paper-freeze',paused});}
  function pose(p){
    if(p<.16){const u=between(p,0,.16);return{...curve(paths[0],u),scale:mix(.30,.55,u),walking:true,zone:'approach-computer'}}
    if(p<=.32)return{x:.43,y:.501,scale:.55,walking:false,zone:'computer'};
    if(p<.49){const u=between(p,.32,.49);return{...curve(paths[1],u),scale:mix(.55,1,u),walking:true,zone:'between'}}
    if(p<=.79)return{x:.64,y:.64,scale:1,walking:false,zone:'paper'};
    const u=between(p,.79,1);return{...curve(paths[2],u),scale:mix(1,1.14,u),walking:p<.999,zone:'departure'};
  }
  function showFrame(kind,age){
    if(kind==='left'){if(age<.28)return{key:'turn',index:0};return{key:'left',index:age<.60?1:2}}
    if(age<.28)return{key:'turn',index:0};return{key:'look',index:age<.60?2:age<.95?3:4};
  }
  function update(dt){
    clock+=dt;
    if(automatic){target=clamp(target+dt/34);scrollToProgress(target);if(target>=1){automatic=false;autoButton.textContent='自动走一遍'}}
    progress=reduce.matches?target:mix(progress,target,1-Math.exp(-dt/0.16));if(Math.abs(progress-target)<.00002)progress=target;
    const current=pose(progress),atComputer=current.zone==='computer',atPaper=current.zone==='paper';
    if(atComputer){computerSeen=true;computerLeftAge=0}
    if(computerSeen&&progress>=.16&&progress<.49)computerAge+=dt;
    if(progress>.32)computerLeftAge+=dt;
    if(atPaper){paperSeen=true;paperLeftAge=0}
    if(paperSeen&&progress>=.49&&progress<.98)paperAge+=dt;
    if(progress>.79)paperLeftAge+=dt;
    const loss=ease((computerAge-1)/3),restore=ease((paperAge-1.8)/4.2);
    const desired=1-loss*(1-restore);
    vivid=mix(vivid,desired,1-Math.exp(-dt/.22));
    ink=Math.max(ink,clamp((paperAge-1.6)/6.8));
    const x=current.x*canvas.width,y=current.y*canvas.height,width=canvas.width*.15*current.scale;
    const distance=previousPoint?Math.hypot(x-previousPoint.x,y-previousPoint.y):0;
    idleAge=distance>.025?0:idleAge+dt;
    const walking=current.walking&&idleAge<.18;
    if(current.walking&&distance>.01){gait+=Math.min(distance/(width*.36),dt*1.3);if(clock-lastFrameAt>=.085){walkIndex=Math.round(gait%1*8)%8;lastFrameAt=clock}}
    previousPoint={x,y};
    let frame=walking?{key:'walk',index:walkIndex}:{key:'turn',index:0};
    if(atComputer)frame=showFrame('left',computerAge);
    else if(current.zone==='between'&&computerLeftAge<.55)frame=computerLeftAge<.25?{key:'left',index:1}:{key:'turn',index:0};
    else if(atPaper)frame=showFrame('right',paperAge);
    else if(current.zone==='departure'){
      frame=paperLeftAge<.22?{key:'look',index:2}:paperLeftAge<.38?{key:'turn',index:0}:paperLeftAge<.54?{key:'turn',index:1}:paperLeftAge<.70?{key:'turn',index:2}:paperLeftAge<.90?{key:'turn',index:3}:walking?{key:'front',index:walkIndex}:{key:'turn',index:3};
    }
    if(reduce.matches)frame=atComputer?{key:'left',index:2}:atPaper?{key:'look',index:4}:progress>.79?{key:'turn',index:3}:{key:'walk',index:0};
    ctx.clearRect(0,0,canvas.width,canvas.height);
    actor.draw(ctx,{...frame,x,y,width,vivid,clock,reduced:reduce.matches});
    const computerVisible=progress>=.055&&progress<.49;
    if(computerVisible!==shownComputer){shownComputer=computerVisible;send(computer,{type:computerVisible?'road-computer-show':'road-computer-hide'})}
    computer.style.opacity=String(1-between(progress,.39,.49));
    const paperVisible=progress>=.40&&progress<.985;
    if(paperVisible!==shownPaper){shownPaper=paperVisible;send(paper,{type:paperVisible?'cloud-paper-show':'cloud-paper-hide'});lastInk=-1}
    paper.style.opacity=String(1-between(progress,.94,.985));
    if(paperVisible&&Math.abs(ink-lastInk)>.001||paperVisible&&lastInk===-1){send(paper,{type:'cloud-paper-seek',progress:ink});lastInk=ink}
    document.getElementById('progress').style.width=progress*100+'%';
    document.getElementById('stop-computer').classList.toggle('active',atComputer);
    document.getElementById('stop-paper').classList.toggle('active',atPaper);
    document.getElementById('entrances').classList.toggle('visible',progress>.975);
    document.getElementById('status').textContent=paused?'已暂停':atComputer?'停步看看屏幕，回应逐渐减弱':atPaper?(ink<1?'停下来，看草稿逐渐形成':'草稿已写完，可以继续往前'):current.zone==='departure'?'回正，继续走近':current.zone==='between'?'离开屏幕，继续沿路走':'向下滚动，沿路向前';
    document.body.dataset.ready='true';document.body.dataset.zone=current.zone;document.body.dataset.progress=String(progress);
    document.body.dataset.vivid=String(vivid);document.body.dataset.ink=String(ink);document.body.dataset.actorFrame=frame.key+':'+frame.index;
    document.body.dataset.footX=String(x);document.body.dataset.footY=String(y);document.body.dataset.mouth=vivid<.2?'flat':vivid<.7?'round':'smile';
  }
  function tick(now){const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;if(ready&&!paused&&visible)update(dt);requestAnimationFrame(tick)}
  function reset(){automatic=false;setPaused(false);computerAge=paperAge=computerLeftAge=paperLeftAge=0;computerSeen=paperSeen=false;ink=0;lastInk=-1;vivid=1;gait=0;clock=0;idleAge=0;previousPoint=null;progress=target=0;walkIndex=0;scrollToProgress(0);autoButton.textContent='自动走一遍';send(computer,{type:'road-computer-hide'});send(paper,{type:'cloud-paper-hide'});shownComputer=shownPaper=false;update(0)}
  autoButton.addEventListener('click',()=>{if(automatic){automatic=false;autoButton.textContent='自动走一遍';return}if(progress>.98)reset();automatic=true;setPaused(false);autoButton.textContent='停止自动预览'});
  pauseButton.addEventListener('click',()=>{setPaused(!paused);document.getElementById('status').textContent=paused?'已暂停':'继续漫步'});
  restartButton.addEventListener('click',reset);
  addEventListener('scroll',()=>{if(!automatic)readScroll()},{passive:true});
  addEventListener('wheel',()=>{automatic=false;autoButton.textContent='自动走一遍';readScroll()},{passive:true});
  addEventListener('touchstart',()=>{automatic=false;autoButton.textContent='自动走一遍'},{passive:true});
  addEventListener('keydown',e=>{if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key)){automatic=false;autoButton.textContent='自动走一遍'}});
  addEventListener('resize',()=>{readScroll();if(ready)update(0)});
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;last=null});
  Promise.all([actor.ready,computerLoaded,paperLoaded]).then(()=>{ready=true;document.getElementById('loading').hidden=true;autoButton.disabled=pauseButton.disabled=restartButton.disabled=false;readScroll();update(0);requestAnimationFrame(tick)}).catch(error=>{console.error(error);document.getElementById('loading').hidden=true;document.getElementById('error').hidden=false});
})();
