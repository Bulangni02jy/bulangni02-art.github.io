/* Shared runtime. Distributed verbatim to each independent story's web root. */
(() => {
 'use strict';
 const modes=['neutral','lively','entrained','mechanical','recovering'];
 const profile={neutral:[1,1,.45],lively:[1,1,.45],entrained:[.8,.8,.3],mechanical:[.42,.5,.12],recovering:[1,1,.45]};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function records(j){return [0,1].map(i=>{const r=j?.records?.[i];return r&&['self','recommended','continue'].includes(r.method)&&[0,1].includes(r.variant)?r:null;});}
 function mode(j){if(j?.appearance&&modes.includes(j.appearance.mode))return j.appearance.mode;return records(j).reduce((m,r)=>!r||r.method==='continue'?m:r.method==='self'?(['entrained','mechanical'].includes(m)?'recovering':'lively'):['entrained','mechanical'].includes(m)?'mechanical':'entrained','neutral');}
 function normalize(raw){const j={version:1,records:records(raw),revision:Number.isSafeInteger(raw?.revision)?raw.revision:0,motion:null,pending:null};const m=raw?.motion;if(m&&m.revision===j.revision&&modes.includes(m.target)&&Number.isFinite(m.elapsed)&&m.elapsed>=0&&Array.isArray(m.from)&&m.from.length===3&&m.from.every(Number.isFinite))j.motion={...m,elapsed:Math.min(12000,m.elapsed),from:m.from.map(x=>Math.max(0,Math.min(1,x)))};if(raw?.appearance&&modes.includes(raw.appearance.mode)&&Array.isArray(raw.appearance.values)&&raw.appearance.values.length===3&&raw.appearance.values.every(v=>Number.isFinite(v)&&v>=0&&v<=1))j.appearance=clone(raw.appearance);if([0,1].includes(raw?.pending))j.pending=raw.pending;return j;}
 function visual(j){const target=mode(j),values=j?.appearance?.values||profile[target],m=j?.motion;if(!m||m.revision!==j.revision||m.target!==target)return{values,pose:target==='recovering'?'lively':target,done:true};const duration=target==='recovering'?12000:2400,p=Math.min(1,m.elapsed/duration),t=target==='recovering'?Math.max(0,Math.min(1,(p-.25)/.58)):p,e=t*t*(3-2*t);return{values:values.map((v,i)=>m.from[i]+(v-m.from[i])*e),pose:p>=1?(target==='recovering'?'lively':target):target==='recovering'?(p<.3?m.fromMode:'lively'):target,done:p>=1};}
 function setAppearance(j,target,values){if(!modes.includes(target)||!Array.isArray(values)||values.length!==3||!values.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw new Error('Invalid character appearance');if(j.appearance?.mode===target&&j.appearance.values.every((v,i)=>v===values[i]))return false;const before=visual(j);j.appearance={mode:target,values:[...values]};j.revision=(j.revision||0)+1;j.motion={revision:j.revision,target,from:[...before.values],fromMode:before.pose,elapsed:matchMedia('(prefers-reduced-motion:reduce)').matches?12000:0};return true;}
 function commit(j,index,r){const before=visual(j),old=records(j)[index];j.pending=null;if(old&&old.method===r.method&&old.variant===r.variant)return false;j.records=records(j);j.records[index]=clone(r);j.revision=(j.revision||0)+1;const target=mode(j);j.motion={revision:j.revision,target,from:[...before.values],fromMode:before.pose,elapsed:matchMedia('(prefers-reduced-motion:reduce)').matches?12000:0};return true;}
 const lightPoints=[[366,437,16],[190,455,14],[294,467,16],[227,497,15],[347,513,16],[161,523,13],[279,550,17],[237,592,15],[342,605,16],[159,604,12],[405,635,18],[198,641,15],[271,662,15],[134,679,12],[368,695,18],[199,711,14],[300,715,17]];
 function createRoot(base){const root=document.createElement('aside');root.className='v-mascot';root.setAttribute('role','img');root.setAttribute('aria-label','陪伴这次创作的吉祥物');const layer=(name,c)=>`<img class="vm-part ${c}" src="${base}/mascot-${name}.png" alt="">`;root.innerHTML=`<div class="vm-breath">${layer('body-base','vm-body')}${layer('ear-left','vm-ear vm-ear-left')}${layer('ear-right','vm-ear vm-ear-right')}${layer('ear-joints','vm-joints')}<div class="vm-gaze"></div>${layer('mouth-neutral','vm-mouth')}<div class="vm-lights">${lightPoints.map(([x,y,r],i)=>`<i style="left:${x/543*100}%;top:${y/837*100}%;width:${r*2/543*100}%;--pc-duration:${3.4+i%5}s;--pc-delay:${-i*.4}s"></i>`).join('')}</div></div>`;return root;}
 const tracked=new Map();let last=performance.now(),lastSave=0;
 function decorate(root,j,save,paused=()=>false){if(!root||!j)return;if(!root.classList.contains('perception-character')){
   root.classList.add('perception-character');
   const aliases={'.mascot-breath-layer':'vm-breath','.mascot-body':'vm-body','.mascot-ear-left':'vm-ear vm-ear-left','.mascot-ear-right':'vm-ear vm-ear-right','.mascot-ear-joints':'vm-joints','.mascot-gaze-layer':'vm-gaze','.mascot-mouth':'vm-mouth','.mascot-lights':'vm-lights'};
   for(const [sel,cls]of Object.entries(aliases))root.querySelector(sel)?.classList.add(...cls.split(' '));
   const breath=root.querySelector('.vm-breath');if(!breath)return;const posture=document.createElement('div'),pigment=document.createElement('div');posture.className='pc-posture';pigment.className='pc-pigment';root.append(posture);posture.append(breath);breath.prepend(pigment);for(const n of [...breath.children])if(n.matches('.vm-body,.vm-ear,.vm-joints'))pigment.append(n);
   const gaze=root.querySelector('.vm-gaze');gaze.innerHTML='<svg class="vm-part vm-eyes" viewBox="0 0 543 837" aria-hidden="true"><ellipse cx="197" cy="361" rx="10" ry="13" fill="#6985c4"/><ellipse cx="333" cy="361" rx="10" ry="13" fill="#6985c4"/><g class="pc-eye-highlight" fill="#e9f1ff"><ellipse cx="194" cy="357" rx="2.5" ry="3"/><ellipse cx="330" cy="357" rx="2.5" ry="3"/></g></svg>';
   root.querySelectorAll('.vm-lights i').forEach((n,i)=>{n.style.setProperty('--pc-duration',`${3.4+i%5}s`);n.style.setProperty('--pc-delay',`${-i*.4}s`);});
  }tracked.set(root,{j,save,paused});paint(root,j);}
 function paint(root,j){const v=visual(j);root.dataset.trait=mode(j);root.dataset.pose=v.pose;root.style.setProperty('--pc-saturation',v.values[0]);root.style.setProperty('--pc-lights',v.values[1]);root.style.setProperty('--pc-highlight',v.values[2]);const fresh=(v.values[0]-.42)/.58;root.style.setProperty('--pc-flex',Math.max(.12,Math.min(1,fresh)));}
 function tick(now){const delta=Math.min(100,now-last);last=now;const sessions=new Map();for(const [root,t]of tracked){if(!root.isConnected){tracked.delete(root);continue;}if(!sessions.has(t.j))sessions.set(t.j,{...t,active:false});const entry=sessions.get(t.j);if(!document.hidden&&!root.hidden&&!root.closest('[hidden]')&&!t.paused())entry.active=true;root.dataset.motionPaused=String(!entry.active);}
  for(const [j,t]of sessions)if(t.active&&j.motion&&!visual(j).done){j.motion.elapsed+=delta;if(now-lastSave>1000||visual(j).done)t.save?.();}
  if(now-lastSave>1000)lastSave=now;for(const [root,t]of tracked)paint(root,t.j);requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
 function image(v){if(!v.image)return null;if(Array.isArray(v.crop)){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',v.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',v.title);for(const href of [v.image,v.clues].filter(Boolean)){const n=document.createElementNS(ns,'image');n.setAttribute('href',href);n.setAttribute('width',1672);n.setAttribute('height',940);svg.append(n);}return svg;}const n=element('img');n.src=v.image;n.alt=v.title;return n;}
 let review=null,reviewHost=null,closeReview=()=>{};
 function mountReview(target){if(!review||!target)return;if(reviewHost!==target){reviewHost?.classList.remove('pr-host');reviewHost=target;target.classList.add('pr-host');target.append(review);}}
 function isOpen(){return !!review;}
 function open(config){
  if(review||!config.host?.isConnected)return;
  const {journey:j,index,variants,save,onCommit,onDone}=config,prior=records(j)[index],current=prior?.variant??config.current??0;
  let selected=null,recommended=false;j.pending=index;save?.();const opener=document.activeElement;
  review=element('section','perception-review pr-embedded pr-editorial');review.setAttribute('role','region');review.setAttribute('aria-labelledby','pr-title');review.setAttribute('open','');review.dataset.mode='current';review.dataset.layout=config.layout||'text';
  const d=review;mountReview(config.host);if(config.controls)config.controls.inert=true;document.body.classList.add('perception-review-active');
  function button(text,fn,cls='pr-link'){const b=element('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function close(){if(review!==d)return;document.removeEventListener('keydown',escapeReview,true);reviewHost?.classList.remove('pr-host');reviewHost=null;review=null;closeReview=()=>{};d.remove();if(config.controls?.isConnected)config.controls.inert=false;config.onClose?.();document.body.classList.remove('perception-review-active');j.pending=null;save?.();if(opener?.isConnected)opener.focus({preventScroll:true});}
  function escapeReview(event){if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();}}
  closeReview=close;
  function submit(method,variant){const r={method,variant,previous:prior?.previous??current,title:variants[variant].title,source:variants[variant].source||'',snapshot:clone(variants[variant]),compared:method==='self',recommendationViewed:recommended};commit(j,index,r);onCommit?.(r);j.pending=null;save?.();close();onDone?.();}
  function paragraph(text){const p=element('p');let n=0;String(text).split(/(手机屏幕|水瓶|店员|外卖员|局部磨痕)/g).forEach(t=>{if(/^(手机屏幕|水瓶|店员|外卖员|局部磨痕)$/.test(t)&&n++<2)p.append(element('mark','',t));else p.append(document.createTextNode(t));});return p;}
  function blocks(v){return v.blocks?.length?v.blocks:[v.text||v.line||''];}
  const head=element('header','pr-head');head.append(element('small','',config.kicker||'版本确认'),button(config.returnLabel||'返回文稿',close));
  const paper=element('article','pr-paper'),paperHead=element('header','pr-paper-head');paperHead.append(element('strong','',config.projectTitle||'本次作品'),element('h2','',config.title));paperHead.querySelector('h2').id='pr-title';paper.append(paperHead);
  const instruction=element('p','pr-instruction');instruction.setAttribute('aria-live','polite');
  const workspace=element('div','pr-workspace');paper.append(instruction,workspace);d.append(head,paper);
  function guide(mode){instruction.textContent=mode==='compare'?'点击一版选中，再点击“确认选中的版本”。':mode==='recommend'?'先看看推荐理由，再决定是否采用；也可以返回比较两版。':config.layout==='shots'?'确认这一镜的取景：可以沿用当前版，也可以比较两版，或查看AI推荐。':config.layout==='quotes'?'确认这一镜搭配的讲述：可以沿用当前版，也可以比较两版，或查看AI推荐。':'确认句段的呈现顺序：可以沿用当前版，也可以比较两版，或查看AI推荐。';}
  function sourceNotes(v,{reason=false,comparison=false}={}){
   const aside=element('aside','pr-notes');aside.setAttribute('aria-label','来源批注与本次比较说明');
   if(comparison){const details=element('details','pr-evidence'),summary=element('summary','',config.note||'查看两版使用的材料');details.append(summary);if(config.layout==='shots')details.append(paragraph(v.line||v.text||''));for(const line of [...new Set(variants.flatMap(x=>[x.source,x.limit]).filter(Boolean))])details.append(element('p','',line));aside.append(details);return aside;}
   if(reason){aside.append(element('h3','','推荐理由'),element('p','',config.reason));}
   if(config.layout==='shots'){aside.append(element('h3','','对应讲述'),element('small','',v.speaker||''),paragraph(v.line||v.text||''));}
   else {aside.append(element('h3','','来源批注'));for(const n of config.notes||[{label:v.speaker||'本轮材料',text:comparison&&config.layout==='quotes'?'两段均为此前取得的讲述':v.source||''}]){const row=element('section','pr-source-note');row.append(element('strong','',n.label),element('p','',n.text));aside.append(row);}}
   if(config.note)aside.append(element('p','pr-scope',config.note));
   const details=element('details','pr-evidence'),summary=element('summary','','查看材料说明');details.append(summary);for(const line of [...new Set((comparison?variants:[v]).flatMap(x=>[x.source,x.limit]).filter(Boolean))])details.append(element('p','',line));aside.append(details);return aside;
  }
  function content(v,{recommendation=false}={}){
   const box=element('section','pr-current');box.append(element('small','pr-version',recommendation?'AI推荐 · '+v.title:v.title));
   const pic=image(v);if(pic)box.append(pic);
   if(config.layout==='shots')box.append(paragraph(v.caption||v.picture||''));else blocks(v).forEach(t=>box.append(paragraph(t)));
   if(v.blocks&&v.text!==v.blocks.join('')){const extra=element('details','pr-evidence');extra.append(element('summary','','查看完整节选'),paragraph(v.text));box.append(extra);}
   return box;
  }
  function currentView(){d.dataset.mode='current';guide('current');actions.querySelector('.pr-submit')?.remove();workspace.replaceChildren(content(variants[current]),sourceNotes(variants[current]));}
  function showCompare(){selected=null;d.dataset.mode='compare';guide('compare');const wrap=element('section','pr-compare'),confirm=button('确认选中的版本',()=>submit('self',selected),'pr-submit');confirm.disabled=true;
   variants.forEach((v,i)=>{const b=button('',()=>{selected=i;wrap.querySelectorAll('[data-pr-variant]').forEach(n=>n.setAttribute('aria-pressed',String(Number(n.dataset.prVariant)===i)));confirm.disabled=false;},'pr-variant');b.dataset.prVariant=i;b.setAttribute('aria-pressed','false');b.append(element('small','pr-version',v.title+(i===current?' · 当前':'')));if(config.layout==='shots'){const pic=image(v);if(pic)b.append(pic);b.append(paragraph(v.caption||v.picture||''));}else blocks(v).forEach(t=>b.append(paragraph(t)));wrap.append(b);});actions.querySelector('.pr-submit')?.remove();actions.append(confirm);
   if(config.layout==='quotes'){const layout=element('div','pr-quote-layout'),figure=element('figure','pr-shared-image'),pic=image(variants[current]);if(pic)figure.append(pic);figure.append(element('figcaption','','同一个空瓶'));layout.append(figure,wrap);workspace.replaceChildren(layout,sourceNotes(variants[current],{comparison:true}));}
   else workspace.replaceChildren(wrap,sourceNotes(variants[current],{comparison:true}));
  }
  function showRecommendation(){recommended=true;d.dataset.mode='recommend';guide('recommend');actions.querySelector('.pr-submit')?.remove();const area=element('section','pr-recommend');area.append(content(variants[config.recommend],{recommendation:true}));actions.append(button('按这份推荐继续',()=>submit('recommended',config.recommend),'pr-submit'));workspace.replaceChildren(area,sourceNotes(variants[config.recommend],{reason:true}));}
  const actions=element('nav','pr-actions');actions.setAttribute('aria-label','本次版本处理');actions.append(button('沿用当前方案继续',()=>{if(prior){j.pending=null;save?.();close();onDone?.();}else submit('continue',current);}),button('比较两版',showCompare),button('查看推荐',showRecommendation));d.append(actions);currentView();document.addEventListener('keydown',escapeReview,true);d.querySelector('button')?.focus({preventScroll:true});
 }
 function describe(j){return records(j).map((r,i)=>r?(i?'发送前确认：':'前期确认：')+(r.method==='continue'?'沿用当前方案继续，未新增判断方式。':(r.method==='self'?'比较后确认：':'按推荐继续：')+r.title+'。'):'').filter(Boolean);}
 window.PerceptionJourney={normalize,mode,visual,setAppearance,commit,records,createRoot,decorate,open,describe,mountReview,isOpen,closeReview:()=>closeReview()};
})();
