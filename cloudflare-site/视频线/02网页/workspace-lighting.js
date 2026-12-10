(() => {
 'use strict';
 const base='../03素材与提示词/影像/',order=['morning','noon','afternoon','evening','night'];
 const assets=window.VideoSceneAssets;
 // V04: per-period relighting calibrated against the user's full text-line frames.
 // Photographic evidence stays independent; only ambient studio/field surfaces use these.
 const workspace=[
  {image:'场景光照V04/studio_morning_v04.webp'},
  {image:'场景光照V04/studio_noon_v04.webp'},
  {image:'场景光照V04/studio_afternoon_v04.webp'},
  {image:'场景光照V04/studio_evening_v04b.webp'},
  {image:'场景光照V04/studio_night_v04.webp'}
 ];
 // Field observation ends at dusk; later reviews are captured records, never a night visit.
 const field=[
  {image:'阳台椅子修订20261104/house_morning_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_noon_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_afternoon_chair_v01.webp'},
  {image:'阳台椅子修订20261104/house_evening_chair_v01.webp'}
 ];
 let stacks=[],workspaceStacks=[],fieldStack=null,mounted=false,request=null,last=0;
 const surfaces=new WeakMap();
 const oneHot=(i,n)=>Array.from({length:n},(_,j)=>+(j===i));
 // Same-day work passes each intervening period. A new day cuts to its fixed opening.
 function periods(from,to,crossDay){return crossDay||to<=from?[to]:Array.from({length:to-from},(_,i)=>from+i+1);}
 // Each state is an opaque full-canvas plate. Convert desired weights to source-over alpha.
 function alphas(weights){let above=0;const result=Array(weights.length).fill(0);for(let i=weights.length-1;i>=0;i--){const remaining=1-above;result[i]=remaining>1e-8?Math.min(1,Math.max(0,weights[i]/remaining)):0;above+=weights[i];}return result;}
 function asset(file){return base+file;}
 function image(file,cls,opacity){const e=document.createElement('img');if(file)e.src=asset(file);e.alt='';if(cls)e.className=cls;if(opacity!==undefined)e.style.opacity=opacity;return e;}
 function loadLayer(stack,index){
  const layer=stack.layers[index],state=stack.states[index];
  const sources=[state.image,...(state.overlay?[state.overlay]:[])];
  const entries=stack.prepared[index]??=sources.map(file=>assets?.get(asset(file)));
  if(entries.some(entry=>entry&&!entry.ready))return false;
  if(!layer.firstChild){layer.append(image(state.image));if(state.overlay)layer.append(image(state.overlay,'environment-overlay',state.opacity??1));}
  return [...layer.children].every(child=>child.complete&&child.naturalWidth>0);
 }
 function paint(stack,weights){stack.weights=weights;const values=alphas(weights);stack.layers.forEach((layer,i)=>layer.style.opacity=values[i]);}
 function create(target,states,fieldMode=false){
  const root=document.createElement('div');root.className='workspace-lighting'+(fieldMode?' field-lighting':'');root.setAttribute('aria-hidden','true');const fallback=image(null,'environment-fallback');root.append(fallback);
  const layers=states.map((_,i)=>{const group=document.createElement('div');group.className='workspace-time-layer';group.dataset.workspaceLayer=order[i];root.append(group);return group;});target.prepend(root);
  const stack={root,layers,states,fallback,prepared:[],key:null,weights:oneHot(0,states.length),transition:null};paint(stack,stack.weights);stacks.push(stack);return stack;
 }
 function mount(){if(mounted)return;mounted=true;
  for(const target of [document.getElementById('deskImage')?.parentElement,document.querySelector('.explore-stage'),document.getElementById('materialsDrawer')])if(target)workspaceStacks.push(create(target,workspace));
  const fieldTarget=document.getElementById('background')?.parentElement;if(fieldTarget)fieldStack=create(fieldTarget,field,true);
 }
 function tick(now){const paused=document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused'),delta=paused?0:Math.min(100,Math.max(0,now-last));last=now;let active=false;
  for(const stack of stacks){
   const t=stack.transition;if(!t)continue;
   if(!loadLayer(stack,t.to)){
    if(now<t.deadline){active=true;continue;}
    stack.layers[t.to].replaceChildren();stack.prepared[t.to]=null;stack.transition=null;stack.key=null;continue;
   }
   stack.root.classList.add('is-ready');
   if(t.duration===0){paint(stack,oneHot(t.to,stack.layers.length));stack.transition=null;continue;}
   t.elapsed+=delta;const p=Math.min(1,t.elapsed/t.duration),e=p*p*(3-2*p);paint(stack,t.from.map((v,i)=>v*(1-e)+(i===t.to?e:0)));
   if(p===1)stack.transition=null;else active=true;
  }
  request=active?requestAnimationFrame(tick):null;
 }
 function set(stack,target){const to=Math.min(stack.layers.length-1,Math.max(0,order.indexOf(target.time))),key=target.day+':'+to;if(stack.key===key)return;const first=stack.key===null,crossDay=!first&&stack.key.split(':')[0]!==String(target.day);stack.key=key;
  const layerReady=loadLayer(stack,to);
  if(first)stack.fallback.src=asset(stack.states[to].image);
  const instant=target.instant||!stack.root.classList.contains('is-ready')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(instant&&layerReady){
   stack.transition=null;stack.root.classList.add('is-ready');paint(stack,oneHot(to,stack.layers.length));return;
  }
  stack.transition={from:[...stack.weights],to,elapsed:0,duration:instant?0:crossDay?500:740,deadline:performance.now()+12500};if(!request){last=performance.now();request=requestAnimationFrame(tick);}
  if(stack.states[to+1])assets?.get(asset(stack.states[to+1].image));
 }
 function setTime(target){mount();if(!order.includes(target.time))return;document.body.dataset.workspaceTime=target.time;for(const stack of workspaceStacks)set(stack,target);}
 // Shared by future story surfaces and the lighting acceptance page. Never attach
 // this compositor to a photograph, a UI panel or the outside blind frame.
 function setSurface(element,environment,timing){
  if(!element||!['workspace','field'].includes(environment))return;
  let entries=surfaces.get(element);if(!entries){entries={};surfaces.set(element,entries);}
  if(!entries[environment])entries[environment]=create(element,environment==='field'?field:workspace);
  Object.entries(entries).forEach(([kind,stack])=>stack.root.hidden=kind!==environment);
  const target={day:timing.day,time:environment==='field'&&timing.time==='night'?'evening':timing.time};
  set(entries[environment],target);element.dataset.environment=environment;element.dataset.time=target.time;
 }
 function resolve(s){return window.VideoSceneTimeline.resolve(s);}
 function update(s){const timing=resolve(s);setTime({...timing,instant:s.stage==='materialWrap'});
  if(fieldStack&&s.route==='onsite'){const time=timing.fieldTime==='night'?'evening':timing.fieldTime;document.body.dataset.fieldTime=time;if(['onsite','field-record'].includes(timing.scene))set(fieldStack,{day:timing.scene==='field-record'?3:timing.day,time});}
  if(s.route==='onsite'){
   const source=document.getElementById('source'),detail=document.getElementById('softSource');
   if(source)source.textContent=timing.scene==='field-record'?timing.fieldLabel:'老屋现场 · '+timing.label;
   if(detail&&s.exploration?.active&&!s.exploration.photo)detail.textContent=window.VideoSceneTimeline.media.fieldDetail.label+' · 老人讲述';
  }
 }
 function source(s){
  const timing=resolve(s);
  if(s.stage==='explore'){
   if(s.route==='ai')return document.getElementById('background').src;
   return asset(field[Math.max(0,Math.min(field.length-1,order.indexOf(timing.fieldTime)))].image);
  }
  return asset(workspace[Math.max(0,order.indexOf(timing.time))].image);
 }
 function warmReturn(){
  mount();
  const stack=workspaceStacks[0];
  if(!stack)return;
  const night=workspace.length-1,entry=assets?.get(asset(workspace[night].image));
  if(entry)entry.done.then(ready=>{if(ready)loadLayer(stack,night);});
 }
 window.VideoWorkspaceLighting={update,resolve,setTime,setSurface,source,warmReturn,alphas,periods};
})();
