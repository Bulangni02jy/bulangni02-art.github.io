(() => {
  const canvas = document.getElementById('actor'), ctx = canvas.getContext('2d');
  const paper = document.getElementById('paper'), playButton = document.getElementById('play');
  const scrub = document.getElementById('scrub'), replay = document.getElementById('replay');
  const guides = document.getElementById('guides'), caption = document.getElementById('caption');
  const glowEnabled = document.getElementById('glow-enabled'), lightPreview = document.getElementById('light-only');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const duration = 15.6;
  let elapsed = 0, last = null, frame = 0, playing = false, ready = false;
  let paperReady = false, paperShown = false, previousInk = -1;
  let spriteDraws = 0;
  let lightClock = 0, lightOnly = false;
  const glimmers = [
    [.49,.515,.88,3.4,.15,0], [.61,.565,.70,4.7,1.3,1],
    [.39,.605,.80,3.9,2.5,2], [.52,.665,1.0,5.2,.7,0],
    [.63,.72,.72,3.1,1.7,1], [.43,.77,.65,4.4,3.6,2],
    [.56,.825,.82,5.6,2.2,1], [.36,.705,.62,4.9,.5,2]
  ];
  const walk = new Image(), attention = new Image(), front = new Image(), frontWalk = new Image();
  const frontFoot = [.94019,.93541,.93301,.93301,.93301,.93062,.92823,.93062,.93780,.92344,.92344,.93541];
  const frontWalkFoot = [.90234,.90234,.90039,.89648,.89844,.89648,.89258,.89844];
  const frontWalkEyeX = [.50425,.50420,.50475,.50517,.50409,.50459,.50341,.50406];
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const mix = (a, b, n) => a + (b - a) * n;
  const post = message => paper.contentWindow.postMessage(message, '*');
  const imageLoaded = image => new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
  const walkLoaded = imageLoaded(walk), attentionLoaded = imageLoaded(attention), frontLoaded = imageLoaded(front), frontWalkLoaded = imageLoaded(frontWalk);
  walk.src = '吉祥物_步态无光底层_v06.png'; attention.src = '吉祥物_注视无光底层_v06.png';
  front.src = '吉祥物_回正无光底层_v06.png';
  frontWalk.src = '吉祥物_正向无光底层_v06.png';
  const paperLoaded = new Promise(resolve => {
    addEventListener('message', event => {
      if(event.source === paper.contentWindow && event.data?.type === 'cloud-paper-ready') {paperReady = true; resolve();}
    });
  });

  function sprite(image, index, x, foot, width, anchor) {
    const cw = image.naturalWidth / 4, ch = image.naturalHeight / (image === front ? 3 : 2);
    const scale = width / cw;
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    spriteDraws++;
    // Identical cell coordinates retain ear height and a fixed sole baseline.
    const rect = {x:x-width*(anchor?.eyeX??.5),
      y:foot-ch*(anchor?.footRatio??(image===front?frontFoot[index]:475/512))*scale,
      width,height:ch*scale};
    ctx.drawImage(image, (index % 4) * cw, Math.floor(index / 4) * ch, cw, ch,
      rect.x,rect.y,rect.width,rect.height);
    ctx.restore();
    return rect;
  }
  function drawGlimmers(rect, t) {
    const levels=[];
    if(!glowEnabled.checked){document.body.dataset.lightLevels='[]';return;}
    const palette=[[255,248,235],[230,243,255],[247,245,255]];
    const clock=reduce.matches?0:lightClock;
    const turn=smooth((t-10.5)/.5);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const [px,py,size,period,phase,color] of glimmers){
      const wave=(Math.sin(clock*Math.PI*2/period+phase)+1)/2;
      const alpha=.04+.80*wave**2.3;levels.push(Number(alpha.toFixed(4)));
      const x=rect.x+(px+(1-turn)*.02)*rect.width,y=rect.y+py*rect.height;
      const radius=rect.width*.044*size;
      const rgb=palette[color].join(',');
      const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
      glow.addColorStop(0,`rgba(${rgb},${alpha*.95})`);
      glow.addColorStop(.20,`rgba(${rgb},${alpha*.72})`);
      glow.addColorStop(.50,`rgba(${rgb},${alpha*.24})`);
      glow.addColorStop(1,`rgba(${rgb},0)`);
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();document.body.dataset.lightLevels=JSON.stringify(levels);
  }
  function curve(points, t) {
    const a=(1-t)**3,b=3*(1-t)**2*t,c=3*(1-t)*t*t,d=t**3;
    return {x:points[0][0]*a+points[1][0]*b+points[2][0]*c+points[3][0]*d,
      y:points[0][1]*a+points[1][1]*b+points[2][1]*c+points[3][1]*d};
  }
  const approach=[[.40,.493],[.52,.515],[.64,.565],[.64,.64]];
  const departure=[[.64,.64],[.67,.70],[.74,.81],[.86,.87]];
  function poseAt(t) {
    if(t < 4) {
      const u = clamp(t / 4), travel = 1 - (1-u) ** 1.6;
      return {...curve(approach,travel), scale: mix(.55,1,travel),
        walking: true, stride: travel * 5, label: t < 2.2 ? '沿路走近' : '注意到云中的草稿，逐渐放慢'};
    }
    if(t < 11) return {x:.64, y:.64, scale:1, walking:false, stride:5,
      label:t<4.8?'停稳，转头抬眼':t<10.1?'看着纸面，等待草稿逐渐形成':'收回视线，头部和身体逐渐回正'};
    const u = clamp((t - 11) / 4.6), travel = u*u*(3-2*u);
    return {...curve(departure,travel), scale:mix(1,1.14,travel),
      walking:u<1, stride:5 + travel * 4, label: u<1?'身体回正，面向你继续走近':'动作结束'};
  }
  function attentionFrame(t) {
    if(t < 4.20) return 0;
    if(t < 4.45) return 2;
    if(t < 4.8) return 3;
    if(t < 9.8) return 4;
    if(t < 10.1) return 5;
    if(t < 10.45) return 2;
    return 0;
  }
  function draw(t) {
    const W = canvas.width, H = canvas.height, pose = poseAt(t);
    const x = pose.x * W, foot = pose.y * H, width = W * .15 * pose.scale;
    ctx.clearRect(0,0,W,H);
    spriteDraws = 0;
    ctx.save(); ctx.translate(x,foot+2); ctx.scale(width*.42, width*.043);
    const gradient=ctx.createRadialGradient(0,0,.05,0,0,1);
    gradient.addColorStop(0,'#72658070'); gradient.addColorStop(.6,'#87718c35'); gradient.addColorStop(1,'#87718c00');
    ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
    let source = walk, index = 0, anchor;
    if(t >= 11) {
      if(pose.walking) {
        source = frontWalk;
        const phase = (pose.stride % 1) * 8;
        index = Math.floor(phase) % 8;
        const next = (index + 1) % 8, amount = smooth(phase % 1);
        // Interpolate registration only, never combine two character images.
        anchor = {footRatio:mix(frontWalkFoot[index],frontWalkFoot[next],amount),
          eyeX:mix(frontWalkEyeX[index],frontWalkEyeX[next],amount)};
      } else {source = front;index = 3;}
    } else if(t >= 10.5) {
      source = front;
      index = Math.min(3, Math.floor((t - 10.5) / .125));
    } else if(pose.walking) {
      const phase = (pose.stride % 1) * 8;
      // Nearest pose finishes on the grounded frame before the pause.
      index = Math.round(phase) % 8;
    } else {
      index = attentionFrame(t);
      // The same grounded drawing joins walking, stopping and restarting.
      source = index === 0 ? walk : attention;
    }
    // One opaque sprite per paint: never blend distinct faces or body outlines.
    const rect = sprite(source,index,x,foot,width,anchor);
    drawGlimmers(rect,t);
    if(guides.checked) {
      const looking = !pose.walking && attentionFrame(t)>=2 && attentionFrame(t)<=5;
      const eye={x:x+width*.045,y:foot-width*(looking?.74:.67)}, target={x:W*.852,y:H*.385};
      ctx.save();ctx.strokeStyle='#686b9b';ctx.fillStyle='#686b9b';ctx.lineWidth=2;
      ctx.setLineDash([7,7]);ctx.beginPath();ctx.moveTo(eye.x,eye.y);ctx.lineTo(target.x,target.y);ctx.stroke();
      ctx.setLineDash([]);ctx.beginPath();ctx.arc(target.x,target.y,7,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#637b9d88';ctx.setLineDash([4,9]);
      for(const points of [approach,departure]){
        ctx.beginPath();ctx.moveTo(points[0][0]*W,points[0][1]*H);
        ctx.bezierCurveTo(points[1][0]*W,points[1][1]*H,points[2][0]*W,points[2][1]*H,points[3][0]*W,points[3][1]*H);ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(x-width*.37,foot);ctx.lineTo(x+width*.37,foot);ctx.stroke();ctx.restore();
    }
    if(paperReady) {
      const shown=t>=2.2;
      if(shown!==paperShown){paperShown=shown;post({type:shown?'cloud-paper-show':'cloud-paper-hide'});previousInk=-1;}
      if(shown) {
        const amount=clamp((t-3.6)/6.8);
        if(Math.abs(amount-previousInk)>.001||amount===0&&previousInk!==0||amount===1&&previousInk!==1){
          post({type:'cloud-paper-seek',progress:amount});previousInk=amount;
        }
      }
    }
    caption.textContent=lightOnly?'身体保持静止，观察微光缓慢闪烁':pose.label;scrub.value=Math.round(t*1000);
    document.getElementById('time').textContent=t.toFixed(1)+'秒';
    document.body.dataset.phase=pose.walking?'walking':'observing';
    document.body.dataset.frame=String(index);
    document.body.dataset.spriteDraws=String(spriteDraws);
    document.body.dataset.spriteAsset=source===walk?'walk-v06':source===frontWalk?'front-walk-v06':source===front?'front-turn-v06':'attention-v06';
    document.body.dataset.facing=t>=11?'front':t>=10.5?'turning-to-front':'three-quarter';
    document.body.dataset.footX=String(x);document.body.dataset.footY=String(foot);
  }
  function tick(now) {
    if(last!==null){const delta=Math.min(60,now-last)/1000;lightClock+=delta;
      if(!lightOnly)elapsed=Math.min(duration,elapsed+delta);}
    last=now;draw(elapsed);
    if(lightOnly||elapsed<duration) frame=requestAnimationFrame(tick);
    else{playing=false;playButton.textContent='重播';}
  }
  function stop(){cancelAnimationFrame(frame);playing=false;last=null;playButton.textContent='继续';}
  function start(){if(!ready)return;if(elapsed>=duration)elapsed=0;playing=true;last=null;playButton.textContent='暂停';frame=requestAnimationFrame(tick);}
  function restart(){stop();lightOnly=false;lightClock=0;elapsed=0;previousInk=-1;draw(0);start();}
  playButton.addEventListener('click',()=>playing?stop():start());replay.addEventListener('click',restart);
  scrub.addEventListener('input',()=>{stop();lightOnly=false;elapsed=Number(scrub.value)/1000;lightClock=elapsed;draw(elapsed)});
  lightPreview.addEventListener('click',()=>{stop();lightOnly=true;elapsed=10.99;lightClock=0;draw(elapsed);if(!reduce.matches)start()});
  glowEnabled.addEventListener('change',()=>{if(ready)draw(elapsed)});
  guides.addEventListener('change',()=>{if(ready)draw(elapsed)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
  reduce.addEventListener('change',()=>{if(reduce.matches){stop();elapsed=6;draw(elapsed)}});
  Promise.all([walkLoaded,attentionLoaded,frontLoaded,frontWalkLoaded,paperLoaded]).then(()=>{
    ready=true;document.body.dataset.ready='true';document.getElementById('loading').hidden=true;
    playButton.disabled=false;replay.disabled=false;scrub.disabled=false;lightPreview.disabled=false;
    if(reduce.matches){elapsed=6;draw(elapsed)}else{draw(0);start()}
  }).catch(()=>{document.getElementById('loading').hidden=true;document.getElementById('error').hidden=false});
})();
