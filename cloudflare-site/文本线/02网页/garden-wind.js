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
