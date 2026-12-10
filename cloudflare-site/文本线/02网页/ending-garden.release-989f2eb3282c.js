// garden-actor.js
(()=>{
 const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d'),layer=document.createElement('canvas');layer.width=1086;layer.height=1448;
 const gl=layer.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});let speechEnabled=true;let image=new Image(),bg=new Image(),ready=false,t=0,last=performance.now(),playing=true,still=false,field=false,external=false;
 let touch, touchTime=0;
 const facePoses=[[0,0,1,4],[1,-.17,1,4],[1,.23,.055,0],[1,.10,.055,-6]];
 let faceTarget=facePoses[0],faceValues=[...faceTarget];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const vs='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
 const fs=`precision highp float;uniform sampler2D actor;uniform float time;uniform float still;uniform float talking;uniform float earTouch;uniform vec4 faceTouch;
 float blink(float t,float start){float p=(t-start)/.30;return p>=0.&&p<=1.?sin(p*3.14159265):0.;}
 vec2 closeEye(vec2 p,vec2 c,float b){float k=1.-.94*b,inner=24.*k,outer=42.,d=p.y-c.y,a=abs(d);float s=a<inner?a/k:24.+(a-inner)*(outer-24.)/(outer-inner);float w=(1.-smoothstep(16.,30.,abs(p.x-c.x)))*(1.-step(outer,a));p.y=mix(p.y,c.y+sign(d)*s,w);return p;}
 float phrase(float t,float a,float b){return smoothstep(a,a+.3,t)*(1.-smoothstep(b-.3,b,t));}
 void main(){vec2 p=vec2(gl_FragCoord.x,1448.-gl_FragCoord.y);float active=1.-still;float b=max(blink(mod(time,8.),2.4),blink(mod(time,8.),6.4))*active;b=mix(b,faceTouch.y,faceTouch.x);p=closeEye(p,vec2(443.,598.),b);p=closeEye(p,vec2(645.,588.),b);
 float speaking=max(max(phrase(time,1.,4.),phrase(time,5.3,7.8)),phrase(time,9.,11.8));
 // Irregular syllables include complete closures instead of a constantly open smile.
 float rhythm=sin(time*14.+.42*sin(time*3.7));
 float syllable=smoothstep(-.24,.77,rhythm);
 float opening=syllable*(.70+.28*(.5+.5*sin(time*8.3)));
 float k=mix(mix(1.,mix(.055,1.,opening*speaking*talking),active),faceTouch.z,faceTouch.x);
 vec2 c=vec2(548.,638.);vec2 mouthPoint=p-c;
 float closed=1.-smoothstep(.09,.24,k);
 float lipBend=mix(4.,faceTouch.w,faceTouch.x);
 float curve=lipBend*max(0.,1.-mouthPoint.x*mouthPoint.x/900.)*closed;
 float d=p.y-c.y-curve,a=abs(d),inner=23.*k,outer=48.;float mapped=a<inner?a/k:23.+(a-inner)*(outer-23.)/(outer-inner);float w=(1.-smoothstep(25.,45.,abs(p.x-c.x)))*(1.-step(outer,a));p.y=mix(p.y,c.y+sign(d)*mapped,w);
 // The ear roots stay pinned. The texture already has transparency around the ears.
 float earWeight=1.-smoothstep(250.,362.,p.y);
 p.x-=earTouch*earWeight*18.;
 p.y+=earTouch*earWeight*(2.*smoothstep(475.,680.,p.x)-1.)*13.;
 gl_FragColor=texture2D(actor,vec2(p.x/1086.,1.-p.y/1448.));
 // A rounded, gently smiling lip stays legible at the actual display size.
 float lipX=clamp(mouthPoint.x,-27.,27.);
 float lipY=lipBend*max(0.,1.-lipX*lipX/900.);
 float lipDistance=length(mouthPoint-vec2(lipX,lipY));
 float lip=(1.-smoothstep(1.35,2.25,lipDistance))*closed;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.32,.33,.67),lip*.95);
 gl_FragColor.rgb*=gl_FragColor.a;}`;
 let program,ut,us,utalk,uear,uface;
 if(gl){
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);gl.useProgram(program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);ut=gl.getUniformLocation(program,'time');us=gl.getUniformLocation(program,'still');utalk=gl.getUniformLocation(program,'talking');
  uear=gl.getUniformLocation(program,'earTouch');
  uface=gl.getUniformLocation(program,'faceTouch');
 }
 function draw(){
  if(!ready)return;const active=!still&&!reduced;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const response=active&&touch ? Math.sin(touchTime*4*Math.PI)*(1-touchTime) : 0;
  if(gl){gl.uniform1f(ut,t%13.5);gl.uniform1f(us,active?0:1);gl.uniform1f(utalk,speechEnabled?1:0);gl.uniform1f(uear,touch==='ears'?response:0);gl.uniform4fv(uface,faceValues);gl.drawArrays(gl.TRIANGLES,0,6);}
  ctx.save();ctx.translate(543,1350);const breath=active?Math.sin(t*2*Math.PI/4.8):0;
  const rock=touch==='belly'?-.14*response:!gl&&touch==='ears'?-.035*response:0;
  ctx.rotate((active?.010*Math.sin(t*2*Math.PI/6.5):0)+rock);
  ctx.scale(1-.0015*breath,1+.004*breath);ctx.drawImage(gl?layer:image,-543,-1350);ctx.restore();
 }
 function tick(now){const dt=Math.min(.06,(now-last)/1000);last=now;if(ready&&playing&&!canvas.parentElement.hidden&&!external&&!document.hidden&&!still){t+=dt;if(touch){touchTime+=dt;if(touchTime>=1)touch=null;}faceValues=faceValues.map((value,index)=>value+(faceTarget[index]-value)*(reduced?1:1-Math.exp(-dt*22)));draw();}requestAnimationFrame(tick);}
 const faceControl=window.MascotInteraction?.attachGarden(canvas.parentElement,
  part=>{if(ready&&playing){touch=part;touchTime=0;}},
  gl?level=>{faceTarget=facePoses[level];}:null);
 window.GardenActor={setPaused(value){playing=!value;},restart(){t=0;touch=null;faceControl?.reset();faceValues=[...faceTarget];last=performance.now();draw();},setSpeaking(value){speechEnabled=value;},snapshot:()=>({ready,t,playing,speechEnabled,webgl:!!gl})};
 window.ContinuousMascot={seek(value){external=true;t=value;draw();},resume(){external=false;playing=true;last=performance.now();},snapshot:()=>({ready,t,playing,still,webgl:!!gl,error:gl?gl.getError():0})};
 image.onload=()=>{if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true;canvas.parentElement.classList.add('live');draw();};image.src=window.ContinuousMascotSource||canvas.parentElement.querySelector('.actor-static').src;requestAnimationFrame(tick);
})();

;
// garden-wind.js
(()=>{
 const back=document.getElementById('garden-wind'),front=document.getElementById('garden-foreground'),garden=document.querySelector('.garden');
 const image=new Image(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let clock=0,last=performance.now(),lastPaint=0,paused=false,ready=false,clumps=[],width=1585,height=992;
 function layout(){
  const mobile=innerWidth<=700; width=mobile?390:1585;height=mobile?Math.round(390*innerHeight/innerWidth):992;
  for(const canvas of [back,front]){canvas.width=width;canvas.height=height;}
  const points=mobile?[[12,.86,90,49],[285,.88,80,45],[80,.94,105,58],[250,.95,90,50]]:
   [[75,610,155,94],[190,645,155,90],[80,705,180,112],[210,738,155,100],[1155,675,180,106],[1300,650,155,100],[1210,750,165,104],[1340,775,145,110],[70,830,180,122],[245,840,155,106],[1235,850,180,118],[1360,870,140,108],[360,795,140,70,1],[475,800,115,61,1],[130,904,180,112],[315,920,165,100],[1040,905,180,112],[1230,921,165,106],[490,918,155,100],[690,935,170,105],[875,920,155,100]];
  clumps=points.map((v,i)=>{const p={x:v[0],root:mobile?v[1]*height:v[1],w:v[2],h:v[3],front:!!v[4],phase:i*1.73};
   p.sprite=document.createElement('canvas');p.sprite.width=p.w*2;p.sprite.height=p.h*2;const ctx=p.sprite.getContext('2d');if(i%3===0){ctx.translate(p.sprite.width,0);ctx.scale(-1,1);}ctx.drawImage(image,0,0,p.sprite.width,p.sprite.height);return p;});
  draw();
 }
 function draw(){
  const contexts=[back.getContext('2d'),front.getContext('2d')];contexts.forEach(c=>c.clearRect(0,0,width,height));
  const states=[];
  for(const p of clumps){
   // Same wind profile as the homepage: a travelling breeze, fixed roots and curved stems.
   const local=clock-p.x/420,base=.42+.21*Math.sin(local*1.04)+.10*Math.sin(local*1.73+p.phase);
   const tip=reduced.matches?0:p.h*.52*Math.min(1,Math.max(.06,base+.055*Math.sin(clock*2+p.phase)));
   const ctx=contexts[p.front?1:0];ctx.globalAlpha=p.front?.85:.94;
   for(let y=0;y<p.h;y++){const shift=tip*Math.pow(1-y/p.h,1.65);ctx.drawImage(p.sprite,0,y*2,p.sprite.width,2,p.x+shift,p.root-p.h+y,p.w,1);}
   states.push({root:[p.x,p.root],tip:+tip.toFixed(4)});
  }
  garden.dataset.windTime=clock.toFixed(3);garden.dataset.windState=JSON.stringify(states);
 }
 function tick(now){if(now-lastPaint>=31){const dt=Math.min(.06,(now-last)/1000);last=now;lastPaint=now;if(ready&&!paused&&!document.hidden&&!reduced.matches){clock+=dt;draw();}}requestAnimationFrame(tick);}
 window.GardenWind={setPaused(value){paused=value;garden.classList.toggle('is-paused',value);},restart(){clock=0;draw();},snapshot:()=>({ready,clock,paused})};
 image.onload=()=>{ready=true;layout();};image.fetchPriority='low';image.src=window.GardenFlowerSource||'assets/images/ui/ending-garden/wind-flower-web-v1.webp';addEventListener('resize',()=>{if(ready)layout();});reduced.addEventListener('change',()=>{if(ready)draw();});requestAnimationFrame(tick);
})();

;
// ending-garden-player.js
(()=>{
 const $=id=>document.getElementById(id);let data=null,shown=0,elapsed=0,paused=false,last=performance.now(),saveClock=0,presented=false;
 const video=new URLSearchParams(location.search).get('line')==='video';
 const channel=video?'video-ending-garden':'text-ending-garden';
 document.documentElement.classList.toggle('garden-embedded', parent !== window);
 const send=(type,extra={})=>parent.postMessage({channel,type,...extra},location.protocol==='file:'?'*':location.origin);
 if(video){
  $('error').textContent='暂时无法打开尾页，请返回回顾后重试。';
 }
 function duration(){return 3;}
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
   if(action==='back'||(data&&['pause','replay','all'].includes(action)))$(action).click();
   return;
  }
  if(e.data.type!=='init'||data)return;
  data=e.data.advice;shown=1;elapsed=0;paused=false;paint();save();
  const background=document.querySelector('.background');
  function present(){
   if(presented)return;
   clearTimeout(timer);presented=true;
   send('presented');
  }
  const timer=setTimeout(present,2400);
  background.decode().catch(()=>{}).then(present);
 });
 $('back').onclick=()=>{save();send('back');};$('pause').onclick=()=>{paused=!paused;paint();save();};$('replay').onclick=()=>{$('bubbles').replaceChildren();shown=1;elapsed=0;paused=false;updateInheritedSpeech(elapsed);window.GardenActor?.restart();window.GardenWind?.restart();paint();save();};$('all').onclick=()=>{shown=data.messages.length;elapsed=duration(shown-1);updateInheritedSpeech(elapsed);window.GardenActor?.setSpeaking(false);paint();save();};
 addEventListener('keydown',e=>{if(e.key==='Escape')$('back').click();});
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const active=Boolean(data&&presented&&!paused&&!document.hidden);
  window.GardenActor?.setPaused(!active);
  window.GardenWind?.setPaused(!active);
  if(active){
   elapsed+=dt;
   window.GardenActor?.setSpeaking(elapsed<duration(shown-1));
   if(shown<data.messages.length){
    saveClock+=dt;
    if(elapsed>=duration(shown-1)){shown++;elapsed=0;paint();save();fitDialogue();}
    else if(saveClock>=1){saveClock=0;save();}
   }
   updateInheritedSpeech(elapsed);
  }
  requestAnimationFrame(tick);
 }
 window.GardenPlayer={snapshot:()=>data?snapshot():null};send('ready');requestAnimationFrame(tick);
 addEventListener('resize',()=>requestAnimationFrame(fitDialogue));
 setTimeout(()=>{if(!data){$('error').hidden=false;}},5000);
})();


;