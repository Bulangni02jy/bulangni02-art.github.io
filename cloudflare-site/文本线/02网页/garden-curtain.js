(() => {
  const garden=document.querySelector('.garden'),image=new Image();
  const canvas=document.createElement('canvas');canvas.className='garden-curtain';canvas.width=1585;canvas.height=992;canvas.setAttribute('aria-hidden','true');garden.append(canvas);
  const c=canvas.getContext('2d');
  const finale=document.querySelector('.garden-finale'),copy=finale.querySelector('.garden-finale-copy');
  const actions=finale.querySelector('.garden-finale-actions');
  const dialogue=document.querySelector('.dialogue');
  const finished=document.getElementById('finished'),countdown=document.getElementById('garden-countdown');
  const lines=[...copy.children];
  const channel=new URLSearchParams(location.search).get('line')==='video'?'video-ending-garden':'text-ending-garden';
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const readingSeconds=18,countdownSeconds=10;
  const firstLineDelay=.6,lineInterval=1.5,afterLastLine=.65;
  let phase='reading',wait=0,progress=0,last=null,ready=false;
  let finaleElapsed=0,lastLineAt=0,visibleLines=0,countdownValue=0;
  function send(type,details={}){parent.postMessage({channel,type,...details},location.protocol==='file:'?'*':location.origin);}
  function showCountdown(seconds){
    if(countdownValue===seconds)return;
    countdownValue=seconds;
    countdown.hidden=seconds===0;
    countdown.textContent=seconds?`${seconds} 秒后合帘`:'';
  }
  function showLines(count){
    if(visibleLines===count)return;
    visibleLines=count;
    lines.forEach((line,index)=>line.classList.toggle('is-visible',index<count));
  }
  function state(next){
    phase=next;
    showCountdown(0);
    finaleElapsed=0;
    showLines(next==='closed'&&reduced.matches?lines.length:0);
    actions.hidden=next!=='closed'||!reduced.matches;
    garden.classList.toggle('garden-curtain-active',next!=='reading');
    dialogue.inert=next!=='reading';
    finale.hidden=next!=='closed';
    garden.dataset.curtainPhase=next;
    send('curtain',{phase:next});
  }
  function paint(p){
    c.clearRect(0,0,1585,992);if(p<=0||!ready)return;
    const e=p*p*(3-2*p),w=762*(.10+.90*e);
    c.save();c.beginPath();c.roundRect(30,31,1526,889,13);c.clip();c.globalAlpha=Math.min(1,p/.3);
    const sx=image.naturalWidth/1585,sy=image.naturalHeight/992;
    c.drawImage(image,30*sx,31*sy,762*sx,889*sy,30,31,w,889);
    c.drawImage(image,792*sx,31*sy,764*sx,889*sy,1556-w,31,w,889);
    c.restore();
  }
  function reset(){wait=0;progress=0;state('reading');paint(0);}
  document.getElementById('garden-reread').onclick=()=>{
    wait=0;
    if(window.GardenPlayer?.snapshot()?.paused)document.getElementById('pause').click();
    state('opening');
  };
  document.getElementById('garden-home').onclick=()=>{
    if(parent===window){location.href='../../index.html#opened';return;}
    send('home');
  };
  document.getElementById('replay').addEventListener('click',reset);
  function frame(now){
    const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;
    const player=window.GardenPlayer?.snapshot();
    if(ready&&player?.presented&&!document.hidden&&(!player.paused||phase==='opening')){
      if(phase==='reading'){
        if(!finished.hidden&&(reduced.matches||player.elapsed>=.65)){
          wait+=dt;
          if(wait>=readingSeconds)state('closing');
          else if(wait>=readingSeconds-countdownSeconds)showCountdown(Math.ceil(readingSeconds-wait));
        }
      }else if(phase==='closing'){
        progress=reduced.matches?1:Math.min(1,progress+dt/2.6);paint(progress);
        if(progress===1){state('closed');copy.focus({preventScroll:true});}
      }else if(phase==='opening'){
        progress=reduced.matches?0:Math.max(0,progress-dt/2.2);paint(progress);
        if(progress===0){state('reading');dialogue.focus({preventScroll:true});}
      }else if(phase==='closed'&&actions.hidden){
        finaleElapsed+=dt;
        if(reduced.matches){showLines(lines.length);actions.hidden=false;}
        else if(visibleLines<lines.length&&finaleElapsed>=firstLineDelay+visibleLines*lineInterval){
          showLines(visibleLines+1);
          if(visibleLines===lines.length)lastLineAt=finaleElapsed;
        }else if(visibleLines===lines.length&&finaleElapsed-lastLineAt>=afterLastLine)actions.hidden=false;
      }
    }
    garden.dataset.curtainWait=wait.toFixed(3);garden.dataset.curtainProgress=progress.toFixed(4);requestAnimationFrame(frame);
  }
  image.onload=()=>{ready=true;garden.dataset.curtainReady='true';};
  image.fetchPriority='low';image.src='assets/images/ui/ending-garden/curtain-web-v1.webp';state('reading');requestAnimationFrame(frame);
})();
