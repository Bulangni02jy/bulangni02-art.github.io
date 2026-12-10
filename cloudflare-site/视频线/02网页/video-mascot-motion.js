(() => {
 'use strict';
 const P=window.PerceptionJourney,api=()=>window.VIDEO_PERCEPTION_BRIDGE;
 const shapes={smile:[0,-1,5,-1,10,-4,13,-4,16,2,9,9,0,9,-9,9,-16,2,-13,-4,-10,-4,-5,-1,0,-1],round:[0,-9,5,-9,7,-5,7,0,7,5,4,9,0,9,-4,9,-7,5,-7,0,-7,-5,-5,-9,0,-9],flat:[0,-1.5,4,-1.5,10,-1.5,12,-1.5,14,-1.5,14,1.5,12,1.5,4,1.5,-4,1.5,-12,1.5,-14,1.5,-14,-1.5,0,-1.5]};
 const looks={smile:[1.35,1,1,1,.55,0,0,.35,.45,1,.012,5,1,0,0],round:[1.08,1,1,.65,.45,0,0,.18,.22,.65,.01,5.8,.97,.15,.5],flat:[.95,1,1,.35,.35,0,0,.06,.08,.2,.007,6.8,.94,.35,1]};
 const items=new Map(),ns='http://www.w3.org/2000/svg';let serial=0,last=performance.now(),time=0,breath=0,saveElapsed=0;
 const level=(key,i)=>key==='smile'?1:key==='round'?(i%3===0?.85:.38):([2,7,12].includes(i)?.22:.015);
 const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 function path(a){let d='M'+a.slice(0,2).join(' ');for(let i=2;i<a.length;i+=6)d+=' C'+a.slice(i,i+6).join(' ');return d+' Z';}
 function data(s){
  const old=s.mascotMotion;
  if(old?.version===1&&shapes[old.state]&&valid(old.points,26)&&valid(old.look,15)&&valid(old.levels,17)){
   const m=old.motion;if(m&&(!shapes[m.target]||!valid(m.from,26)||!valid(m.fromLook,15)||!valid(m.fromLevels,17)||!Number.isFinite(m.elapsed)||!Number.isFinite(m.duration)||m.duration<=0))old.motion=null;
   if(!Array.isArray(old.events))old.events=[];if(!old.seen)old.seen={};return old;
  }
  const legacy=P.mode(s.perceptionJourney),state=legacy==='mechanical'?'flat':legacy==='entrained'?'round':'smile';
  return s.mascotMotion={version:1,state,points:[...shapes[state]],look:[...looks[state]],levels:Array.from({length:17},(_,i)=>level(state,i)),motion:null,cue:null,events:[],seen:{},legacyImported:!!s.perceptionJourney?.records?.some(Boolean)};
 }
 function save(){api()?.save();}
 function decisionTarget(s,balcony){const count=[s.nodeTwo?.orderDecision?.method,balcony].filter(method=>method==='delegated').length;return ['smile','round','flat'][count];}
 function transition(j,target){
  if((j.motion?.target||j.state)!==target)j.motion={target,from:[...j.points],fromLook:[...j.look],fromLevels:[...j.levels],elapsed:0,duration:target==='smile'||(target==='round'&&(j.motion?.target||j.state)==='flat')?4200:3000};
 }
 function decision(method,detail){const s=api().getState(),j=data(s),target=decisionTarget(s,method);
  j.events.push({kind:'balcony-decision',method,variant:detail.id,title:detail.title,stage:s.stage,target});
  transition(j,target);
  save();
 }
 function orderDecision(detail){const s=api().getState(),j=data(s),target=decisionTarget(s,s.nodeTwo.balconySelection?.method);
  j.events.push({kind:'storyboard-order',method:detail.method,first:detail.first,stage:s.stage,target});
  transition(j,target);
  save();
 }
 function rewindDecisions(kinds){
  const s=api().getState(),j=data(s);
  j.events=j.events.filter(event=>!kinds.includes(event.kind));
  transition(j,decisionTarget(s,s.nodeTwo.balconySelection?.method));
  save();
 }
 function attention(key){const s=api().getState(),j=data(s);if(j.seen[key])return;j.seen[key]=true;j.cue={elapsed:0,duration:1500};save();}
 function mount(root){if(items.has(root))return items.get(root);P.decorate(root,P.normalize(null),()=>{},()=>true);root.classList.add('video-state-motion');const svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path'),defs=document.createElementNS(ns,'defs'),filter=document.createElementNS(ns,'filter'),matrix=document.createElementNS(ns,'feColorMatrix'),id='video-state-color-'+(++serial);
  svg.setAttribute('viewBox','0 0 543 837');svg.classList.add('video-state-mouth');svg.setAttribute('aria-hidden','true');filter.id=id;filter.setAttribute('color-interpolation-filters','sRGB');matrix.setAttribute('type','matrix');filter.append(matrix);defs.append(filter);const anchor=document.createElementNS(ns,'g');anchor.setAttribute('transform','translate(265 379)');anchor.append(p);p.setAttribute('fill','#7086b8');svg.append(defs,anchor);root.querySelector('.vm-breath').append(svg);root.querySelector('.pc-pigment').style.setProperty('filter','url(#'+id+') saturate(var(--state-color,1))','important');const item={root,p,matrix};items.set(root,item);return item;
 }
 function paint(item,j,reduced){const {root,p,matrix}=item,v=j.look,t=reduced?0:time,br=reduced?0:Math.sin(breath),cue=j.cue?Math.sin(Math.PI*Math.min(1,j.cue.elapsed/j.cue.duration)):0;
  root.dataset.expression=j.motion?.target||j.state;root.dataset.motionPhase=j.motion?(j.motion.elapsed<1000?'waiting':'changing'):'held';p.setAttribute('d',path(j.points));
  const amount=v[14],luma=[.2126,.7152,.0722],scales=[1.8,1.12,.45],offset=[-.8,-.12,.55],values=[];for(let row=0;row<3;row++){for(let col=0;col<3;col++)values.push((row===col?1-amount:0)+amount*scales[row]*luma[col]);values.push(0,amount*offset[row]);}values.push(0,0,0,1,0);matrix.setAttribute('values',values.join(' '));root.style.setProperty('--state-color',v[0]);
  root.querySelector('.pc-eye-highlight').style.opacity=v[4];root.querySelector('.vm-ear-left').style.transform='rotate('+(v[7]*Math.sin(t*1.5))+'deg)';root.querySelector('.vm-ear-right').style.transform='rotate('+(v[8]*Math.sin(t*1.12+1.7*(1-v[13])))+'deg)';
  root.querySelector('.pc-posture').style.transform='rotate('+(-1.5*v[9]+.7*v[9]*Math.sin(t*.7)-cue)+'deg)';root.querySelector('.vm-breath').style.transform='scale('+(1-br*v[10]*.5)+','+(1+br*v[10])+')';root.querySelector('.vm-gaze').style.transform='translate('+(v[9]*Math.sin(t*.65))+'%,'+(.2*v[9]*Math.sin(t*.45)-cue*.5)+'%)';
  const cyc=t%7.4,idle=!reduced&&cyc>4.6&&cyc<4.9?1-.92*Math.sin((cyc-4.6)/.3*Math.PI):1,blink=j.motion&&!reduced&&j.motion.elapsed>=1000&&j.motion.elapsed<1300?1-.9*Math.sin((j.motion.elapsed-1000)/300*Math.PI):1;root.querySelector('.vm-eyes').style.transform='scaleY('+(v[12]*Math.min(idle,blink))+')';root.querySelectorAll('.vm-lights i').forEach((light,i)=>{const a=.6+.25*Math.sin(t*(.8+i%5*.12)+i*.9),b=.6+.25*Math.sin(t*.8);light.style.opacity=(a*(1-v[13])+b*v[13])*j.levels[i];light.style.transform='translate(-50%,-50%)';});
 }
 function sync(s,root){const j=data(s);if(root){paint(mount(root),j,matchMedia('(prefers-reduced-motion:reduce)').matches);window.MascotInteraction?.attach(root);}}
 function tick(now){const dt=Math.min(100,Math.max(0,now-last));last=now;const s=api()?.getState();if(!s){requestAnimationFrame(tick);return;}const j=data(s),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,paused=document.hidden||document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused')||document.body.classList.contains('materials-open')||!!document.querySelector('dialog[open]');let visible=false;for(const [root]of items){if(!root.isConnected){items.delete(root);continue;}if(!root.hidden&&!root.closest('[hidden]'))visible=true;}
  if(!paused&&visible){if(!reduced){time+=dt/1000;breath+=dt/1000*2*Math.PI/j.look[11];}if(j.cue){j.cue.elapsed+=dt;if(j.cue.elapsed>=j.cue.duration){j.cue=null;save();}}
   if(j.motion){const m=j.motion;m.elapsed+=dt;saveElapsed+=dt;if(m.elapsed>=1000){const p=Math.min(1,(m.elapsed-1000)/m.duration),v=p*p*(3-2*p);j.points=m.from.map((x,i)=>x+(shapes[m.target][i]-x)*v);j.look=m.fromLook.map((x,i)=>{const q=i===14?Math.max(0,Math.min(1,(p-.2)/.8)):p,w=q*q*(3-2*q);return x+(looks[m.target][i]-x)*w;});j.levels=m.fromLevels.map((x,i)=>{const q=Math.max(0,Math.min(1,(p-i%5*.1)/.6)),w=q*q*(3-2*q);return x+(level(m.target,i)-x)*w;});if(p>=1){j.state=m.target;j.points=[...shapes[m.target]];j.look=[...looks[m.target]];j.levels=j.levels.map((x,i)=>level(m.target,i));j.motion=null;save();}}
    if(saveElapsed>=250){saveElapsed=0;save();}
   }
  }for(const item of items.values())paint(item,j,reduced);requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);window.VideoMascotMotion={sync,decision,orderDecision,rewindDecisions,attention,snapshot:()=>JSON.parse(JSON.stringify(data(api().getState())))};
})();
