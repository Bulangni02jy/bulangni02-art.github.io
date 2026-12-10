// perception-journey.js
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

;
// video-records.js
(() => {
 'use strict';
 const validFrame=f=>!!f&&typeof f==='object'&&!Array.isArray(f)&&['id','title','image'].some(k=>typeof f[k]==='string'&&f[k].length);
 const hasSnapshot=s=>Array.isArray(s.nodeTwo?.finalComposition)&&(s.nodeTwo.finalComposition.length>0||s.nodeTwo.compositionVersion>=1);
 function frames(s){
  if(hasSnapshot(s))return s.nodeTwo.finalComposition.filter(validFrame);
  const shots=s.nodeTwo?.finalShots;
  if(!Array.isArray(shots)||!shots.some(validFrame)||!['ai','onsite'].includes(s.route))return [];
  // Legacy compatibility is read-only: never write a reconstructed version back.
  return window.VideoNodeTwoContent.composition(s.route,shots.filter(validFrame),s.exploration?.sawOldPhoto);
 }
 function warning(s){const raw=s.nodeTwo?.finalComposition;return Array.isArray(raw)&&raw.some(f=>!validFrame(f))?'部分分镜暂时无法读取，其他记录仍可查看。原有记录已保留。':'';}
 function crop(f){return Array.isArray(f.crop)&&f.crop.length===4&&f.crop.every(Number.isFinite)&&f.crop[2]>0&&f.crop[3]>0?f.crop:[0,0,1672,940];}
 window.VideoRecords={frames,warning,crop,hasSnapshot};
})();

;
// node-four-content.js
(() => {
 'use strict';
 const photo='../03素材与提示词/影像/风格试图/C09_newhome_style_S01_softday.webp';
 const flowersImage='../03素材与提示词/影像/瓶身日期与小红花20261104/C06_flowers_film_frame_v06_award_20261126.webp';
 const responseVersion='remembered-scene-v3';
 const defaults=()=>({revealed:1,draft:null,choice:null,sentText:'',view:'desktop',noticeRead:false,scroll:0});
 function frames(s){return window.VideoRecords?window.VideoRecords.frames(s):(s.nodeTwo.finalComposition?.length?s.nodeTwo.finalComposition:window.VideoNodeThreeContent.reviewFrames(s));}
 function build(s){
  const list=frames(s),bottle=list.find(f=>f.id==='bottle'),balcony=list.find(f=>f.id==='wear');
  const flowers=s.route==='onsite'&&list.some(f=>f.id==='marks'&&/C06_heightmarks_flowers_/.test(f.image||''));
  const messages=[];
  const flowersAttachment=flowers?{index:messages.length,src:list.some(f=>f.id==='marks'&&/flowers_v04_award_20261126/.test(f.image||''))?flowersImage:flowersImage.replace('C06_flowers_film_frame_v06_award_20261126.webp','C06_flowers_film_frame_v05_left_background_20261117.webp')}:null;
  if(flowers)messages.push(
   '昨晚陪妈妈看片，我才看清门框边那几朵小红花还在。',
   '小时候在学校得了贴纸，我一回家就往那儿贴。没想到还留着。'
  );
  if(bottle){
   if(s.route==='ai')messages.push(
    '昨晚看到厨房那只空瓶，妈妈让我暂停一下。',
    '她说：「我好像又看见你爸坐在桌边吃饺子了。他总要先倒一小碟酱油，再慢慢吃。」',
    '她还指了指屏幕，说那是爸最后买的那瓶。'
   );
   else messages.push(
    '看到厨房那段，妈妈忽然问我：「你还记得我跟你爸常去的那家超市吗？」',
    '她说：「片子里那瓶酱油，就是你爸最后一次从那儿买回来的。」'
   );
   messages.push('爸是2022年下半年走的。那瓶酱油后来用完了，瓶子一直留着。');
  }
  if(!messages.length)messages.push('昨晚陪妈妈看完了。我们又聊了一会儿老屋。');
  const photoIndex=messages.length;
  messages.push('今天过来帮妈妈收拾，给你看看。东西还没归位，她先把椅子放到窗边了。',
   '我问她怎么先摆这个。她说，下午总得有个地方坐一会儿。');
  const disclosure='还有件事，之前没跟你说。妈妈得了阿尔茨海默病。';
  const disclosureFollowup='正好又要搬家，我就想把她和爸爸住过的地方留一份。以后她想看，我们就再一起看一遍。';
  const drafts={
   A:'谢谢您跟我说这些。要是能再看看过去的画面，您觉得妈妈最想看到什么？',
   B:balcony?'我更想让片子里这些熟悉的细节带出回忆。妈妈看到老屋阳台这一段时，有想起以前在那儿的什么日常吗？':
    '我更想让片子里这些熟悉的细节带出回忆。妈妈看到'+(bottle?'厨房的空瓶':'老屋的画面')+'时，有想起以前的什么日常吗？'
  };
  const choiceLabels={A:'从未被影像记录的往事出发，询问她希望重见的生活场景。',B:'从片中已有细节出发，问起被唤起的日常回忆。'};
  const viewingReply=balcony?'她认出了阳台，说椅子以前就摆在那里。看完以后，我们才聊起新家窗边的椅子。':
   '她说屋里的东西都很熟悉。看完以后，我们才聊起新家窗边的椅子。';
  const choice=s.nodeFour?.choice;
  const followsViewing=s.nodeFour?.responseVersion==='viewing-reaction';
  const followsFocus=['possibility-memory-v2',responseVersion].includes(s.nodeFour?.responseVersion);
  const replies={A:'这个我还真没问过她。等收拾得差不多了，我找个空慢慢问问她。',
   B:balcony?viewingReply:bottle?'她提起了以前吃饭的小习惯。就是前面说的，爸总要先倒一小碟酱油，再慢慢吃。':'她说屋里的东西都很熟悉。看完以后，我们又聊了一会儿以前住在那儿的日子。'};
  if(s.route==='onsite'&&!balcony&&bottle)replies.B='她提起了前面说的那家超市，还记得以前和爸爸一起去买东西的事。';
  const legacy=!!choice&&!followsViewing&&!followsFocus&&!s.nodeFour.replyText;
  const focusReply=s.nodeFour?.responseVersion==='possibility-memory-v2'&&choice==='A'?'如果以后再做，我想先听妈妈讲讲。好多以前的事，我们都没拍下来，得听她慢慢说，才知道她想留下哪一段。':replies[choice];
  const reply=s.nodeFour?.replyText||(followsFocus?focusReply:legacy&&balcony?'她指着画面说，椅子以前就在那儿。看完以后，我们才聊到新家这把椅子。':viewingReply);
  return {frames:list,balcony,messages,flowersAttachment,photoIndex,disclosure,disclosureFollowup,drafts,choiceLabels,replies,reply,legacy,followsViewing,followsFocus};
 }
 const analysis={
  route:{ai:'你选择AI制作进行本次的工作，通过委托照片和远程沟通了解老屋，再将获得的材料转化为影像。照片决定了最初能观察到的范围，委托方的说明补充了物件背景；未被记录或确认的部分仍然未知。制作重点在于核对材料，并区分已知信息与生成补充。',onsite:'你选择实拍进行本次的工作，通过现场观察和老人讲述了解老屋，再据此安排拍摄。到访让你能够调整观察角度、就细节追问，同时也受到现场状态和讲述内容的限制。制作重点在于整理现场记录，并区分观察所得、他人解释与尚未确认的内容。'},
  two:{A:'你把已有材料交给AI生成分镜脚本，借助工具推进工作，再确认实际采用的安排。',B:'你从细节出发先联想画面，再用AI辅助完成脚本。画面的串联从自己的想法开始，工具帮助它落地。'},
  three:{ai:{A:'你关注借助想象，把讲述中的过去化成画面。想象可以延伸表达，也需要与已经确认的经历区分。',B:'你关注从眼前的细节出发，串起日常里零散的记忆。细节提供联想的起点，尚未确认的联系仍保留为未知。'},onsite:{A:'你关注借助想象，把讲述中的过去化成画面。想象可以延伸表达，也需要与已经确认的经历区分。',B:'你关注从眼前的细节出发，串起日常里零散的记忆。细节提供联想的起点，尚未确认的联系仍保留为未知。'}},
 };
 function responseSummary(s){
  const choice=s.nodeFour?.choice;
  if(!choice)return '';
  const feedback=build(s);
  if(feedback.followsFocus&&s.nodeFour.responseVersion==='remembered-scene-v3'&&choice==='A')return '你问起妈妈最想再看到的往日画面，想听听那些未被拍下的经历里，她最惦记哪一段。';
  if(feedback.followsFocus)return choice==='A'?'你提出以后可以根据讲述，用AI呈现如今难以拍到的往事，并问起妈妈想看到哪一幕。当前交付版本没有因此改变。':'你从实际交付的'+(feedback.balcony?'阳台画面':feedback.frames.some(f=>f.id==='bottle')?'空瓶细节':'老屋画面')+'问起，想听听它唤起了哪些日常回忆。';
  if(feedback.followsViewing){
   const opening=choice==='A'?'你先说了自己对影片的处理':'你先回应了委托方分享的新家日常';
   return opening+(feedback.balcony?'，再问起妈妈看到老屋阳台那一段时的反应。':'，再问起妈妈看完片子后想到了老屋的哪些地方。');
  }
  if(feedback.legacy)return choice==='A'?'你先说明镜头处理，再询问观看反应。':'你先回应客户分享，再询问观看反应。';
  return choice==='A'?'你问起妈妈看片时说了什么。':'你问起妈妈搬家后在窗边的日常。';
 }
 function recap(s){return [analysis.route[s.route],analysis.two[s.nodeTwo.choice],analysis.three[s.route]?.[s.nodeThree.choice]||'本轮尚未记录热点观点。',responseSummary(s)];}
 function submit(s){
  if(s.nodeFour.choice||!['A','B'].includes(s.nodeFour.draft))return null;
  const feedback=build(s);
  if(s.nodeFour.revealed<feedback.messages.length)return null;
  return {choice:s.nodeFour.draft,sentText:feedback.drafts[s.nodeFour.draft],replyText:feedback.replies[s.nodeFour.draft],responseVersion,view:'chat'};
 }
 window.VideoNodeFourContent={photo,defaults,build,recap,submit,responseSummary};
})();

;
// speaker-icons.js
(() => {
 'use strict';
 const people=new Map([
  ['我',['我','self']],['你的询问',['我','self']],['我的询问',['我','self']],
  ['现场询问',['我','self']],['我的行动',['我','self']],['我的想法',['我','self']],
  ['老人',['老人','elder']],['委托方',['委托方','client']],['委托方说明',['委托方','client']]
 ]);
 const symbols={
  "elder": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22%23c296aa%22%3E%0A%3Cpath%20d%3D%22M5.4%2032.2A1.2%201.2%200%200%201%204.2%2031c0-3.9%203.2-5.9%207.8-7.1%201.4-.4%202.4-1%202.5-2.4v-.6c-1.2-.8-2.1-1.9-2.7-3.2-2.9.6-5.6-1.4-5.6-4.2a4.1%204.1%200%200%201%201.8-3.4%204.3%204.3%200%200%201%203.7-5.6%204.7%204.7%200%200%201%206.9-1.1%204.6%204.6%200%200%201%206.4%201.7%204.4%204.4%200%200%201%203.6%205.5%204.1%204.1%200%200%201%201.3%203.2c0%202.8-2.4%204.5-5.3%204.1-.6%201.3-1.5%202.3-2.8%203.1v.5c.1%201.5%201.2%202.1%202.7%202.5%204.7%201.2%207.4%203.4%207.4%207a1.2%201.2%200%200%201-1.2%201.2Z%22%2F%3E%0A%3C%2Fsvg%3E",
  "client": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22%238ba7c8%22%3E%0A%3Cpath%20d%3D%22M23%2016.5c4.4-.6%207.8%201.4%208.9%205%201%203.2.5%205.3%201.7%207%20.3.5-.1.9-.7.8-2.9-.8-4.6-2.8-5.6-5.4-.8-2.1-1.8-3.8-4.8-4.4Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M18%203.3c4.4%200%207.1%203.3%207.1%208.1%200%204-1.5%207-3.8%209-.8.7-.4%201.9.9%202.4%204.2%201.5%208.4%203.8%208.4%208.2%200%20.7-.5%201.2-1.2%201.2H6.6c-.7%200-1.2-.5-1.2-1.2%200-4.4%204.2-6.7%208.4-8.2%201.3-.5%201.7-1.7%20.9-2.4-2.3-2-3.8-5-3.8-9%200-4.8%202.7-8.1%207.1-8.1Z%22%2F%3E%0A%3C%2Fsvg%3E",
  "self": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%2272%2017%20420%20478%22%20fill%3D%22%23af97cb%22%3E%0A%3Cpath%20fill%3D%22%23af97cb%22%20fill-rule%3D%22evenodd%22%20d%3D%22M265%20484C201%20484%20131%20464%20107%20429C84%20394%2091%20337%20111%20286C132%20242%20168%20217%20217%20198C233%20191%20240%20181%20234%20159C213%2095%20267%2049%20321%2034C342%2028%20357%2024%20361%2039C369%2066%20347%20108%20320%20129C299%20146%20279%20151%20272%20170C266%20181%20272%20189%20286%20192C303%20197%20313%20195%20322%20177C343%20134%20379%20122%20420%20137C446%20147%20474%20160%20471%20178C465%20205%20419%20223%20383%20208C363%20200%20345%20194%20342%20205C340%20213%20351%20217%20363%20228C417%20266%20442%20324%20440%20385C439%20420%20424%20447%20395%20463C360%20482%20307%20484%20265%20484Z%22%2F%3E%0A%3C%2Fsvg%3E"
};
 function render(target,role,prefix=''){
  const person=people.get(role);
  if(!person){target.textContent=prefix+(role||'');return target;}
  const [name,key]=person, identity=document.createElement('span'), icon=document.createElement('img');
  identity.className='speaker-identity';
  identity.dataset.speaker=key;
  icon.className='speaker-icon';
  icon.src=symbols[key];
  icon.alt='';
  icon.draggable=false;
  identity.append(icon,document.createTextNode(name));
  target.replaceChildren(prefix,identity);
  return target;
 }
 window.VideoSpeakerIcons={render};
})();

;
// video-captions.js
(() => {
 'use strict';
 const process={
  A:[
   '你把已有的照片、说明和讲述交给AI，让它生成一版分镜脚本，先把制作推进下去。',
   'AI先安排全景，让厨房、门边和阳台一起出现。你对照材料，确认物件所在的位置。',
   '脚本把空瓶和刻痕接在中段。你核对每一段引用，记不清的部分继续保留。',
   '最后，脚本停在阳台的椅子。你确认这组安排，再用于后续制作。'
  ],
  B:[
   '你想先从自己注意到的细节联想画面，再用AI辅助，把脑海里的想法整理成分镜脚本。',
   '你先想象视线怎样进入老屋：从空间开始，再慢慢靠近物件。',
   '空瓶的停留、刻线的高低，让你想到几段画面之间的节奏。你把这些联想交给AI，辅助整理镜头与已有讲述的衔接。',
   '最后，你想让视线停在阳台的椅子与窗光上，再对照自己的想法确认AI整理后的脚本。'
  ]
 };
 const material={
  ai:{bottle:'委托方说明了空瓶和父亲的关系，也提到母亲想把它带走。瓶口的痕迹仍无法说明她留下它的全部原因。',marks:'照片里的刻线有了家人的说明，但每一道对应谁、画于哪一年，仍没有完全辨认清楚。',wear:'照片里，阳台墙边放着一把椅子。“也许是晒太阳坐的”是自己的想法，用途仍未确认。'},
  onsite:{bottle:'老人说起倒完后在锅边磕一下的动作，又说空瓶现在仍会被挪动。眼前的瓶子和她讲起的日常，留在同一份记录里。',marks:'量身高时踮脚的细节留了下来，另一道刻线却没有辨认清楚。记录里同时保留了这个片段和她的迟疑。',wear:'椅背旁露出的磨痕带来了询问。老人解释椅子日常碰墙的过程，又讲起下午坐着看楼下的人回来。'}
 };
 window.VideoCaptions={
  process(s,revealed,focus){
   const lines=process[s.nodeTwo.choice==='B'?'B':'A'];
   // Reopening an earlier segment describes that segment, not the last revealed one.
   if(revealed===0&&s.nodeTwo.choice==='B'&&s.route==='ai')return '虽然选择了AI制作，你仍想自己决定画面怎样串联。你先从照片中的细节联想，再让AI辅助完成脚本。';
   return lines[revealed===0?0:Math.max(1,Math.min(3,focus+1))];
  },
  plan:frame=>frame.balconyVariant?frame.picture:({space:'你先让厨房、门边和阳台一起入画，交代物件所在的位置。',bottle:'接着，你靠近厨房台面，保留空瓶和周围用品的关系。',marks:'你再转向门边，让刻线和相邻空间一起出现在画面里。',wear:Array.isArray(frame.crop)&&frame.crop[2]<=400?'最后，你靠近椅背与墙面，留下本轮记录中的细节。':'最后，你把阳台椅子与周围空间一起留下。'}[frame.id]||frame.picture),
  material:(route,id,details={})=>(material[route]?.[id]||'')+(route==='onsite'&&id==='bottle'&&details.date?' 瓶身的小字确认了2022年的生产时间，购买经过仍不知道。':route==='onsite'&&id==='marks'&&details.flowers?' 小红花又带出她童年得奖励、量身高时比较贴纸位置的片段。':''),
  topicEntry:'第八天晚上，制作暂时告一段落。点击电脑底栏的「创作话题」，看看大家怎么聊 AI 生成和现场实拍。',
  topicArticle:'点热点里的「评论」，展开讨论后，就可以在下方选择你的回应。',
  topicDiscussion:'是把讲述中的往事化成画面，还是从眼前的细节串起回忆？在下方选出你的回应。',
  topicResponse:'读完回复，你回到自己的短片，想再看看已经确定的镜头是怎么接在一起的。'
 };
})();

;
// scene-timeline.js
(() => {
 'use strict';
 const ids=['bottle','marks','wear'];
 // Story checkpoints, independent of route, tool choices and real reading time.
 // Later story panels consume these keys; their lighting can be verified before UI integration.
 const checkpoints=Object.freeze({
  topic:{day:8,time:'night',label:'第八天 19:30',countdown:'距离交片约六天',phase:'topic'},
  productionContinue:{day:9,time:'morning',label:'第九天 · 继续制作',countdown:'距离交片约五天',phase:'production-continue'},
  productionMidday:{day:10,time:'noon',label:'第十天 中午',countdown:'距离交片约四天',phase:'production-midday'},
  productionAfternoon:{day:12,time:'afternoon',label:'第十二天 下午',countdown:'距离交片约两天',phase:'production-afternoon'},
  deliveryPreparation:{day:14,time:'evening',label:'第十四天 · 交付前整理',countdown:'今晚 22:00 截止',phase:'delivery-preparation'},
  delivery:{day:14,time:'night',label:'第十四天 20:30',countdown:'已交付',phase:'delivery'},
  feedback:{day:15,time:'morning',label:'第十五天 10:00',countdown:'交付次日',phase:'feedback'},
  ending:{day:15,time:'morning',label:'第十五天 · 回顾',countdown:'交付次日',phase:'ending'}
 });
 const stages={production:'topic',topic:'topic',productionContinue:'productionContinue',productionMidday:'productionMidday',productionAfternoon:'productionAfternoon',deliveryPreparation:'deliveryPreparation',delivery:'delivery',feedback:'feedback',ending:'ending'};
 function resolve(s){
  const completed=ids.filter(id=>s.exploration?.completed?.includes(id)),count=completed.length;
  let stage=s.stage;
  if(stage==='desk'&&s.resumeStage)stage=s.resumeStage;
  if(stage==='explore'&&s.reviewReturnStage)stage=s.reviewReturnStage;
  if(stage==='storyboardReview')stage=s.storyboardReturnStage||'topic';
  let result;
  const checkpoint=checkpoints[s.lightingCheckpoint||stages[stage]];
  if(checkpoint){result={...checkpoint};if(stage==='delivery'&&!s.nodeThree?.deliverySent)result.countdown='交付邮件待发送';}
  else if(s.atNodeTwo){
   const step=stage==='storyboardResult'?2:stage==='storyboardProcess'?(s.nodeTwo?.step||0):0;
   const times=s.nodeTwo?.choice==='B'?['morning','afternoon','night']:s.route==='onsite'?['morning','afternoon','evening']:['morning','noon','afternoon'];
   const time=times[Math.min(2,step)],names={morning:'09:00',noon:'中午',afternoon:'下午',evening:'傍晚',night:'夜间'};
   result={day:4,time,label:'第四天 '+names[time],countdown:'距离交片约十一天',phase:'storyboard-'+Math.min(2,step)};
  }else{
   const onsite=s.route==='onsite',opening=['desk','choice','routeIntro'].includes(stage),phase=opening?{day:1,time:'morning',label:'第一天 08:10'}:[
    {day:onsite?2:1,time:'morning',label:onsite?'第二天 上午':'第一天 08:10'},
    {day:onsite?2:1,time:'noon',label:onsite?'第二天 中午':'第一天 中午'},
    {day:3,time:onsite?'afternoon':'noon',label:onsite?'第三天 下午':'第三天 中午'},
    {day:3,time:onsite?(stage==='explore'?'evening':'night'):'afternoon',label:onsite?(stage==='explore'?'第三天 傍晚':'第三天 夜间'):'第三天 下午'}
   ][count];
   result={...phase,countdown:{1:'距离交片约十四天',2:'距离交片约十三天',3:'距离交片约十二天'}[phase.day],phase:'exploration-'+count};
   // Let the final field reply take place at dusk before returning to the studio.
   if(onsite&&stage==='explore'&&!s.reviewReturnStage&&count===2&&s.exploration?.active&&s.exploration.step===(s.exploration.active==='wear'?4:3))result={...result,time:'evening',label:'第三天 傍晚',phase:'field-wrap'};
  }
  const review=s.route==='onsite'&&s.stage==='explore'&&!!(s.atNodeTwo||s.reviewReturnStage);
  const wrapped=s.route==='onsite'&&!s.atNodeTwo&&count===3&&stage!=='explore'&&!s.exploration?.active&&!review;
  const narrative=s.atNodeTwo?'':stage==='explore'&&s.route==='onsite'&&count===3?'现场记录已整理。你可以继续回看，或结束观察后回工作室。':stage==='materialWrap'||wrapped?'第三天傍晚，你结束了这次老屋探访。回到工作室时，天已经黑了，你开始整理拍下的照片和记下的讲述。':stage==='explore'&&count===2?(s.route==='ai'?'第二天，委托方陆续补充回复。第三天中午，你继续核对材料与仍未确认的问题。':'第二天完成一轮观察。第三天下午，你继续在老屋核对尚未整理的材料。'):stage==='explore'&&count===0&&s.route==='onsite'?'第一天协调好到访。第二天上午，你来到老屋，开始现场观察。':'';
  return {...result,narrative,completed,checkpoint:s.lightingCheckpoint||stages[stage]||null,scene:s.stage==='explore'&&!wrapped?(s.route==='ai'?'fixed-photos':review?'field-record':'onsite'):'workspace',fieldTime:review||wrapped?'evening':result.time,fieldLabel:review?'现场采集记录 · 第三天傍晚':result.label,clock:result.label+' · '+result.countdown};
 }
 // Photographic evidence keeps its captured light even while the studio changes time.
 const media=Object.freeze({
  clientPhoto:{kind:'fixed-photo',label:'委托照片 · 拍摄时光线'},
  fieldDetail:{kind:'fixed-record',label:'现场近景记录 · 采集时光线'},
  fieldRecord:{kind:'field-record',day:3,time:'evening',label:'现场全景记录 · 第三天傍晚'},
  oldBalcony:{kind:'fixed-photo',label:'老屋旧照片 · 拍摄时光线'},
  storyboard:{kind:'fixed-photo',label:'分镜构图参考 · 保留参考照片光线'},
  newHome:{kind:'fixed-photo',label:'客户分享的新家照片 · 拍摄时光线'},
  chairDetail:{kind:'fixed-photo',label:'新家照片局部 · 与原照片光线一致'}
 });
 window.VideoSceneTimeline={resolve,checkpoints,media};
})();

;
// exploration-guidance.js
(() => {
 'use strict';
 const items=['bottle','marks','wear'];
 let root,text,button,actions,begin;
 function albumAction(s){
  if(s.stage!=='explore'||s.route!=='ai'||s.exploration?.active)return null;
  const index=s.albumIndex??0;
  const unreadPositions=items.flatMap((id,position)=>s.exploration?.completed?.includes(id)?[]:[position+1]);
  if(unreadPositions.includes(index))return 'open';
  if(unreadPositions.some(position=>position>index))return 'next';
  return unreadPositions.length?'previous':null;
 }
 function describe(s,blocked=false){
  const d=s.exploration||{};
  const viewed=items.filter(id=>d.completed?.includes(id)).length;
  const done=viewed===items.length;
  if(!['explore','materialWrap'].includes(s.stage)||blocked)return {visible:false,text:'',materials:false};
  if(d.active){
   return {visible:false,text:'',materials:false};
  }
  if(s.route==='ai'&&s.stage==='explore'){
   const next={
    open:'点「查看这张照片」，进入后点击图中标记。',
    next:'点击右箭头 →，继续翻看照片。',
    previous:'点击左箭头 ←，回看还没读完的照片。'
   }[albumAction(s)]??'照片与说明已经整理好，可以开始安排镜头了。';
   return {visible:true,text:`已查看 ${viewed}/${items.length} · ${next}`,materials:done};
  }
  if(s.route==='onsite'&&s.stage==='explore'){
   const next=done
    ? (s.atNodeTwo||s.reviewReturnStage ? '打开材料面板，查看已整理的记录。' : '三处都已看完，可以结束现场观察，整理记录。')
    : '点击画面中的物件，读完讲述、看完细节后确认观察完成。';
   return {visible:true,text:`已观察 ${viewed}/${items.length} · ${next}`,materials:done};
  }
  if(done)return {visible:true,text:'现场记录已收好，可以开始安排镜头了。',materials:true};


  return {visible:false,text:'',materials:false};
 }
 function sync(s,blocked){
  if(!root){root=document.createElement('p');root.id='explorationGuidance';root.className='exploration-guidance';root.setAttribute('aria-live','polite');text=document.createElement('span');button=document.createElement('button');button.type='button';button.textContent='查看材料 ›';button.onclick=()=>document.getElementById('materialsToggle').click();actions=document.createElement('span');actions.className='exploration-actions';actions.append(button);root.append(text,actions);}
  if(!begin){begin=document.createElement('button');begin.id='beginStoryboardDirect';begin.type='button';begin.dataset.captionAdvance='';begin.onclick=()=>document.getElementById('openSummary').click();actions.append(begin);}
  const view=describe(s),finish=document.getElementById('finishFieldVisit');delete button.dataset.captionAdvance;root.hidden=!view.visible;const anchor=s.stage==='materialWrap'?document.getElementById('materialWrapText'):s.exploration.active?document.getElementById('readingPanel'):document.getElementById('intro');anchor.after(root);text.textContent=view.text;button.textContent='回看材料 ›';button.hidden=!view.materials;button.disabled=!!blocked;
  begin.hidden=!view.visible||!view.materials||(s.stage==='explore'&&s.route==='onsite'&&!s.atNodeTwo&&!s.reviewReturnStage);begin.disabled=!!blocked;begin.textContent=s.nodeTwo.complete?'继续制作 ›':s.nodeTwo.choice?'继续分镜设计 ›':'开始设计分镜 ›';
  if(s.stage==='explore'&&finish)actions.append(finish);
 }
 window.VideoExplorationGuidance={sync,describe,albumAction};
})();

;
// caption-backtrack.js
(() => {
  function focus(target) {
    if (!target) return;
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  }

  function paint(container, labels, current, rewind, locked = false) {
    container.querySelector(':scope > .video-reading-steps')?.remove();
    if (current < 0 || labels.length < 2) return;

    const steps = document.createElement('div');
    steps.className = 'video-reading-steps';
    steps.setAttribute('role', 'group');
    steps.setAttribute('aria-label', '本段阅读步骤');

    labels.forEach((label, index) => {
      const clickable = index < current && !locked;
      const mark = document.createElement(clickable ? 'button' : 'span');
      mark.className = 'video-reading-step';
      if (index <= current) mark.classList.add('is-reached');
      if (clickable) {
        mark.type = 'button';
        mark.dataset.captionRewind = index;
        mark.title = '返回' + label;
        mark.setAttribute('aria-label', mark.title);
        mark.onclick = () => {
          if (mark.closest('[inert]') || document.querySelector('dialog[open]')) return;
          rewind(index);
        };
      } else if (index === current) {
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', label);
        mark.setAttribute('aria-current', 'step');
      } else {
        mark.setAttribute('aria-hidden', 'true');
      }
      steps.append(mark);
    });
    container.append(steps);
  }

  window.VideoCaptionBacktrack = {paint, focus};
})();

;
// node-one.js
(() => {
 'use strict';
 const $=id=>document.getElementById(id),KEY='liuhen.video.node-one.v1';
 const empty=()=>({perceptionJourney:null,version:1,stage:'desk',deskOpened:false,route:null,exploration:{},atNodeTwo:false,albumIndex:0,resumeStage:null,summaryFrom:null,reviewReturnStage:null,storyboardReturnStage:null,nodeThree:{phase:'article',choice:null},nodeFour:window.VideoNodeFourContent.defaults(),nodeTwo:{choice:null,step:0,process:[],finalShots:[],finalComposition:[],compositionVersion:0,activeFrame:null,activeShot:null,detail:null,edits:[],complete:false}});
 const ids=['bottle','marks','wear'],names={bottle:'空酱油瓶',marks:'身高刻痕',wear:'阳台椅子'};
 const materials={
  ai:{bottle:{known:'它与已故丈夫有关；老人希望把瓶子带走。',source:'委托照片、材料附注及委托方回复'},marks:{known:'这里曾记录家人的成长。',source:'委托照片与委托方回复'},wear:{known:'照片中，阳台墙边放着一把椅子。',source:'委托阳台照片'}},
  onsite:{bottle:{known:'老人讲述了倒完后在锅边磕一下的动作；空瓶现在仍会被挪动。',source:'现场观察与老人讲述'},marks:{known:'得到量身高时踮脚的生活片段，以及辨认另一道线的过程。',source:'现场观察与老人讲述'},wear:{known:'老人解释了椅背碰墙留下磨痕的过程，并讲起下午坐着看楼下的人回来。',source:'现场观察与老人讲述'}}
 };
 let state=empty(),mounted=false,deskPaused=false,deskMoving=false,deskTimer,timeKey=null,timeHideTimer,timeEndTimer,materialSelection=null,materialStage=null,materialOpener=null;
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.version===1&&['desk','brief','choice','routeIntro','materialWrap','explore','summary','handoff','storyboardChoice','storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'].includes(saved.stage)){state={...empty(),...saved};if(!['ai','onsite'].includes(state.route))state.route=null;if(!state.route&&['routeIntro','materialWrap','explore','summary','handoff'].includes(state.stage))state.stage='choice';if(!state.exploration||typeof state.exploration!=='object')state.exploration={};if(['summary','handoff'].includes(state.stage)&&!ids.every(id=>state.exploration.completed?.includes(id)))state.stage='explore';}}
 catch{state=empty();}
 // Repair unfinished exploration saved before the two-part observation gate existed.
 if(state.route==='onsite'&&state.stage==='explore'&&!state.atNodeTwo){
  state.exploration.mainObserved={...state.exploration.mainObserved};
  state.exploration.completed=(state.exploration.completed||[]).filter(id=>{
   const detail={bottle:'date',marks:'flowers'}[id];
   if(detail&&!state.exploration.details?.[detail]){state.exploration.mainObserved[id]=true;return false;}return true;
  });
 }
 if(state.stage==='brief')state.stage='desk';if(state.stage==='summary')state.stage=state.atNodeTwo?'handoff':'explore';
 state.nodeThree={...empty().nodeThree,...state.nodeThree};
 if(!['A','B'].includes(state.nodeThree.choice))state.nodeThree.choice=null;
 if(!['article','discussion','result'].includes(state.nodeThree.phase))state.nodeThree.phase='article';
 if(state.nodeThree.choice)state.nodeThree.phase='result';
 if(state.nodeThree.phase==='result'&&!state.nodeThree.choice)state.nodeThree.phase='discussion';
 if(!['topic','delivery','production','feedback','ending'].includes(state.storyboardReturnStage))state.storyboardReturnStage='topic';
 state.nodeTwo={...empty().nodeTwo,...state.nodeTwo};
 if(!['A','B'].includes(state.nodeTwo.choice))state.nodeTwo=empty().nodeTwo;
 if(!Number.isInteger(state.nodeTwo.step)||state.nodeTwo.step<0||state.nodeTwo.step>2)state.nodeTwo.step=0;
 if(!Array.isArray(state.nodeTwo.process))state.nodeTwo.process=[];
 if(!Array.isArray(state.nodeTwo.finalShots))state.nodeTwo.finalShots=[];
 if(!Array.isArray(state.nodeTwo.finalComposition))state.nodeTwo.finalComposition=[];
 if(!Number.isInteger(state.nodeTwo.activeFrame)||state.nodeTwo.activeFrame<0||state.nodeTwo.activeFrame>=Math.max(1,state.nodeTwo.finalComposition.length))state.nodeTwo.activeFrame=null;
 const twoStages=['storyboardChoice','storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'];
 if(twoStages.includes(state.stage)&&(!state.route||!ids.every(id=>state.exploration.completed?.includes(id))))state.stage=state.route?'explore':'choice';
 if(['storyboardProcess','storyboardResult','production','topic','storyboardReview','productionContinue','productionMidday','productionAfternoon','deliveryPreparation','delivery','feedback','ending'].includes(state.stage)&&!state.nodeTwo.choice)state.stage='storyboardChoice';

 if(state.stage==='materialWrap'&&(state.route!=='onsite'||!ids.every(id=>state.exploration.completed?.includes(id))))state.stage=state.route?'explore':'choice';
 state.nodeFour={...window.VideoNodeFourContent.defaults(),...state.nodeFour};
 if(state.nodeFour.choice&&state.nodeFour.replyShown==null){
  state.nodeFour.replyShown=!(state.nodeFour.replyDueAt>Date.now());
 }
 if(!['A','B'].includes(state.nodeFour.choice))state.nodeFour.choice=null;
 if(!['A','B'].includes(state.nodeFour.draft))state.nodeFour.draft=null;
 state.nodeFour.revealed=Math.max(1,Math.floor(Number(state.nodeFour.revealed)||1));
 if(!['desktop','chat','photo','chair','balcony'].includes(state.nodeFour.view))state.nodeFour.view='desktop';
 if(state.stage==='ending'&&!state.nodeFour.choice)state.stage='feedback';
 if((['feedback','ending'].includes(state.stage)||(state.stage==='storyboardReview'&&['feedback','ending'].includes(state.storyboardReturnStage)))&&state.nodeThree.deliverySent===false){state.stage='delivery';state.resumeStage='delivery';state.deliveryRecovery=true;}
 if(state.stage!=='desk'||state.route||state.resumeStage)state.deskOpened=true;
 const isDeskOpening=()=>state.stage==='desk'&&!state.deskOpened;
 let materialReviewReturn=state.reviewReturnStage||null,summaryReturnStage=state.summaryFrom||null;
 state.perceptionJourney=window.PerceptionJourney.normalize(state.perceptionJourney);
 function save(){
  const musicStage=state.nodeFour.choice?4:state.nodeThree.choice?3:state.nodeTwo.choice?2:state.route?1:0;
  window.MessageSound?.setMusicStage?.(musicStage);
  try{localStorage.setItem(KEY,JSON.stringify(state));$('saveNotice').hidden=true;}catch{$('saveNotice').hidden=false;}
 }
 function allDone(){return ids.every(id=>state.exploration.completed?.includes(id));}
 function gate(){
  const data=state.exploration,blocked=deskPaused||deskMoving||data.paused||data.transitioning,missing=ids.filter(id=>!data.completed?.includes(id));
  const photoMode=state.route==='ai',viewingPhoto=!!data.active;
  let finishVisit=$('finishFieldVisit');if(!finishVisit){finishVisit=document.createElement('button');finishVisit.id='finishFieldVisit';finishVisit.className='story-text-link';finishVisit.textContent='结束现场观察，整理记录 ›';finishVisit.onclick=()=>finishFieldVisit(finishVisit);$('explorePanel').append(finishVisit);}finishVisit.hidden=state.stage!=='explore'||state.route!=='onsite'||state.atNodeTwo||!!state.reviewReturnStage||!!data.active||!allDone();finishVisit.disabled=!!blocked;
  if(photoMode&&viewingPhoto)state.albumIndex=['','bottle','marks','wear'].indexOf(data.active);
  document.body.dataset.route=state.route||'';
  $('photoCompactClock').textContent=state.atNodeTwo?'第四天':'第一至三天';
  $('photoHeading').hidden=!photoMode;$('photoActions').hidden=!photoMode||!viewingPhoto;
  $('photoHeading').textContent=viewingPhoto?(data.photo?'委托材料 · 阳台旧照片':'委托材料 · '+names[data.active]+'局部照片'):'委托材料 · 老屋照片';
  const localActions=$('softClose').parentElement;
  localActions.inert=!!blocked;
  if(photoMode)$('photoActions').append(localActions);else $('softView').querySelector('.soft-top').append(localActions);
  $('background').alt=photoMode?'委托方提供的老屋照片，可查看照片中的物件':'厨房、门框与阳台相连的老屋';
  $('materialsToggle').disabled=!state.route||!!blocked;$('materialsReady').hidden=!allDone();$('materialsSource').textContent=state.route==='onsite'?'现场观察与老人讲述':'委托照片、说明与消息';$('materialsTitle').textContent=state.route==='onsite'?'现场采集 · 选片台':'参考素材 · 选片台';
  $('home').disabled=!!blocked;
  $('openSummary').hidden=!allDone();$('openSummary').disabled=!!blocked;$('openSummary').textContent=state.nodeTwo.complete?'继续制作 ›':state.nodeTwo.choice?'继续分镜设计 ›':'开始设计分镜 ›';
  $('missingItems').textContent=missing.length?'还有'+missing.length+'项材料，等你慢慢整理。':'三项材料已整理。';
  $('materialsChecklist').replaceChildren();for(const id of missing){const row=document.createElement('div');row.className='material-pending';row.dataset.clue=id;row.dataset.number=String(ids.indexOf(id)+1).padStart(2,'0');row.textContent=names[id]+' · 待整理';$('materialsChecklist').append(row);}
  const completed=data.completed||[];[...$('records').children].forEach((record,i)=>{
   const id=record.dataset.clue||completed[i];record.dataset.clue=id;
   if(!record.querySelector('.material-photo')){
    const photo=document.createElement('button');photo.className='material-photo';photo.setAttribute('aria-label','查看'+names[id]+'材料');
    const image=document.createElement('img');image.src='../03素材与提示词/影像/风格试图/'+{bottle:state.route==='onsite'?'../瓶身日期与小红花20261104/C05_soybottle_date_v01.webp':'C05_soybottle_style_S07_bilateral.webp',marks:state.route==='onsite'?'../瓶身日期与小红花20261104/C06_heightmarks_flowers_v04_award_20261126.webp':'C06_heightmarks_style_S02_natural.webp',wear:state.route==='ai'?'C08_oldbalcony_style_S03_upright.webp':'../阳台椅子修订20261104/C07_chair_wear_v01.webp'}[id];image.alt=names[id];const caption=document.createElement('span');caption.textContent=names[id];const number=document.createElement('em');number.className='photo-index';number.textContent=String(ids.indexOf(id)+1).padStart(2,'0');const source=document.createElement('small');source.className='photo-origin';source.textContent=state.route==='ai'?'委托参考':'现场观察';photo.append(image,number,caption,source);record.replaceChildren(photo);
   }
   const button=record.querySelector('button');button.disabled=!!blocked;button.onclick=()=>selectMaterial(id);
  });
  paintBoard();window.VideoNodeTwo?.setPaused(!!blocked);window.VideoWorkspaceLighting?.update(state);if(window.VideoSceneTimeline){const timing=window.VideoSceneTimeline.resolve(state);$('chapterClock').textContent=timing.clock;if(state.stage==='explore'&&!data.active&&timing.narrative&&!state.reviewReturnStage)$('intro').textContent=timing.narrative;$('photoCompactClock').textContent=timing.label;if(state.stage==='explore'&&!data.active&&!blocked)announceBackground('explore:'+state.route+':'+timing.phase+':'+timing.day);}
  const viewing=state.stage==='explore'&&!!data.active;$('hints').hidden=state.stage!=='explore'||viewing||!!blocked||photoMode;
  $('album').hidden=!photoMode||viewingPhoto;$('album').inert=!!blocked;
  document.querySelector('.photo-sheet').inert=photoMode&&!viewingPhoto;
  window.VideoAlbum?.sync({index:state.albumIndex,active:data.active,completed:data.completed,visible:state.stage==='explore'&&photoMode&&!viewingPhoto});
  if(state.stage==='explore'){$('intro').hidden=viewing;$('chapterTitle').closest('.chapter-header').hidden=viewing;}
  window.VideoExplorationGuidance?.sync(state,!!blocked);window.VideoMascot?.sync(state);
 }
 function materialFor(id){const original=materials[state.route]?.[id];if(!original)return null;const m={...original},details=state.exploration.details||{};
  if(state.route==='onsite'&&id==='bottle'&&details.date)m.known+=' 仔细观察瓶身后，辨认到生产日期2022.03.16。';
  if(state.route==='onsite'&&id==='marks'&&details.flowers)m.known+=' 刻线旁的小红花是委托方童年上学得到的奖励贴纸；老人讲起量身高时比较超过哪一朵的习惯。';
  return m;
 }
 function paintBoard(){
  const selected=materialSelection,m=materialFor(selected);
  $('materialsDrawer').classList.toggle('has-selection',!!m);
  $('materialsDrawer').dataset.selected=selected||'';
  document.querySelectorAll('#records .record').forEach(row=>{const on=row.dataset.clue===selected;row.classList.toggle('selected',on);row.querySelector('button').setAttribute('aria-pressed',String(on));});
  $('materialDetails').hidden=!m;$('materialOverview').hidden=!m;$('materialReplay').hidden=!m;
  if(!m){$('materialReadingTitle').textContent='本轮材料';$('materialReadingText').textContent=state.exploration.completed?.length?(state.route==='ai'?'选一张照片，查看委托方的说明。':'选一件物品，查看现场记录。'):'这份记录还没有内容。老屋里的物件，需要从照片和说明中了解，或到现场听人讲起。';$('materialReadingSource').textContent='';}
 }
 function selectMaterial(id){materialSelection=id;paintBoard();showMaterialDetails();}
 function showMaterialDetails(){const m=materialFor(materialSelection);if(!m)return;
  $('materialKnownText').textContent=m.known;
  $('materialDetailSource').textContent='来源 · '+m.source;
  $('materialReadingTitle').textContent=names[materialSelection];$('materialReadingText').textContent=window.VideoCaptions.material(state.route,materialSelection,state.exploration.details);$('materialReadingSource').textContent='';
 }
 function closeMaterials(restore=true){
  const wasOpen=!$('materialsDrawer').hidden;$('materialsDrawer').hidden=true;$('materialReading').hidden=true;
  document.body.classList.remove('materials-open');$('materialsToggle').setAttribute('aria-expanded','false');
  const previous=materialStage;materialStage=null;materialSelection=null;
  if(wasOpen&&restore&&previous==='summary')go('summary');
  if(wasOpen)materialOpener?.focus({preventScroll:true});
 }
 $('photoActions').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.VideoExploration.close();}});
 $('materialsToggle').onclick=()=>{
  if(!$('materialsDrawer').hidden){closeMaterials();return;}
  materialOpener=document.activeElement;materialStage=state.stage;if(state.stage==='summary')go('explore');
  gate();materialSelection=null;paintBoard();
  const windowElement=state.stage==='ending'?document.body:$(state.stage==='explore'?'exploreView':'deskView').querySelector('.scene-window');windowElement.append($('materialsDrawer'));
  $(state.stage==='explore'?'explorePanel':'deskPanel').append($('materialReading'));
  $('materialsDrawer').hidden=false;$('materialReading').hidden=state.stage==='ending';document.body.classList.add('materials-open');$('materialsToggle').setAttribute('aria-expanded','true');$('materialsClose').focus({preventScroll:true});
 };
 $('materialsClose').onclick=()=>closeMaterials();
 $('materialOverview').onclick=()=>{materialSelection=null;paintBoard();};
 $('materialReplay').onclick=async()=>{const id=materialSelection;const previous=state.stage;closeMaterials(false);if(twoStages.includes(previous)||previous==='handoff'||previous==='materialWrap'){materialReviewReturn=previous;state.reviewReturnStage=previous;}await window.VideoExploration.close();go('explore');window.VideoExploration.review(id);};
 document.addEventListener('keydown',e=>{if($('materialsDrawer').hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMaterials();}else if(e.key==='Tab'){
  const items=[...$('materialsDrawer').querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled&&b.getClientRects().length);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }},true);
 function summary(){
  $('returnExplore').textContent=(twoStages.includes(summaryReturnStage)||summaryReturnStage==='handoff')?'返回分镜工作台':'返回材料回看';
  $('enterStoryboard').textContent=state.nodeTwo.complete?'返回制作':state.nodeTwo.choice?'继续分镜设计':'进入分镜设计';
  $('summaryHeading').textContent=state.route==='ai'?'来自照片与委托方说明的材料':'来自现场观察与老人讲述的材料';
  $('summaryIntro').textContent=state.route==='ai'?'空瓶、刻痕和阳台椅子的照片与委托方说明，整理在这里。':'这里汇总了三件物品的现场观察和老人讲述。';
  $('summaryCards').replaceChildren();for(const id of ids){const m=materialFor(id),source=m.source,card=document.createElement('article');card.className='summary-card';const h=document.createElement('h3');h.textContent=names[id];const dl=document.createElement('dl');for(const [label,text] of [['已确认',m.known],['信息来源',source]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=text;dl.append(dt,dd);}const b=document.createElement('button');b.textContent='回看这项材料';b.onclick=()=>{go('explore');window.VideoExploration.review(id);};card.append(h,dl,b);$('summaryCards').append(card);}
 }
 function announceBackground(key){
  if(key===timeKey)return;
  timeKey=key;clearTimeout(timeHideTimer);clearTimeout(timeEndTimer);
  const card=$('timeCard');card.classList.remove('is-time-fading');card.hidden=!key;
  if(!key)return;
  timeHideTimer=setTimeout(()=>{card.classList.add('is-time-fading');timeEndTimer=setTimeout(()=>{card.hidden=true;},450);},4000);
 }
 function render(){
  window.MessageSound?.setActive(true);
  if(['deliveryPreparation','delivery','feedback'].includes(state.stage))window.MessageSound?.warmChat();
  if(['productionAfternoon','deliveryPreparation','delivery'].includes(state.stage))window.MessageSound?.warmDelivery();
  window.MessageSound?.setOldHouse?.(state.stage==='explore'&&state.route==='onsite'&&!state.atNodeTwo&&!state.reviewReturnStage);
  const stage=state.stage,opening=isDeskOpening(),exploring=stage==='explore',summing=stage==='summary';$('deskView').hidden=exploring||summing;$('exploreView').hidden=!exploring;$('summaryView').hidden=!summing;
  document.body.dataset.stage=stage;let recovery=$('deliveryRecovery');if(!recovery){recovery=document.createElement('p');recovery.id='deliveryRecovery';recovery.setAttribute('role','status');document.querySelector('main').prepend(recovery);}recovery.hidden=!(state.deliveryRecovery&&stage==='delivery'&&state.nodeThree.deliverySent===false);recovery.textContent='交付状态尚未完成，已返回交付页面。之前的分镜和回应记录仍保留。';
  if(!summing)$(exploring?'exploreView':'deskView').querySelector('.scene-window').append($('timeCard'));
  document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=opening||p.dataset.panel!==stage);
  $('deskOpening').hidden=!opening;
  if(stage==='desk'&&!deskMoving){
   $('deskShutter').classList.toggle('is-active',opening||deskPaused);
   $('deskView').querySelector('.scene').inert=opening||deskPaused;
   $('deskCord').setAttribute('aria-label',opening?'拉动百叶窗，进入工作室':deskPaused?'拉动百叶窗，继续体验':'拉动百叶窗，暂停体验');
  }
  const header=$('chapterTitle').closest('.chapter-header');
  header.hidden=opening||stage==='routeIntro';
  if(exploring){$('narrator').after($('readingPanel'));$('explorePanel').prepend(header);header.after($('intro'));}
  else if(summing)$('summaryView').prepend(header);
  else $('deskPanel').prepend(header);
  const titles={desk:'一份老屋的委托',brief:'打开委托',choice:'决定制作路线',routeIntro:'开始了解老屋',materialWrap:'整理现场记录',explore:state.route==='ai'?'从委托材料中探索':'到老屋现场观察',summary:'把材料整理清楚',handoff:'节点二 · 分镜脚本设计',storyboardChoice:'节点二 · 分镜脚本设计',storyboardProcess:'节点二 · 分镜脚本设计',storyboardResult:'节点二 · 分镜脚本设计',production:'节点三 · 制作间隙',topic:'节点三 · 行业讨论',storyboardReview:'回看我的分镜',productionContinue:'制作继续',productionMidday:'制作继续',productionAfternoon:'制作继续',deliveryPreparation:'交付前整理',delivery:'影片交付',feedback:'交付次日 · 客户消息',ending:'本次创作路径'};$('chapterTitle').textContent=titles[stage];
  const timing=window.VideoSceneTimeline.resolve(state);$('chapterClock').textContent=timing.clock;
  announceBackground(opening||summing?null:(exploring?'explore:'+state.route:'workspace')+':'+timing.phase+':'+timing.day);
  if(stage==='desk')$('openCommission').textContent=state.route?'继续当前体验 ›':'继续 ›';
  if(stage==='routeIntro'){$('routeHeading').textContent=state.route==='ai'?'照片陆续发来':'约好一次到访';$('routeDescription').textContent=state.route==='ai'?'第一批照片和说明发来了。接下来的三天，你从这些材料里了解老屋，把不清楚的问题留在消息里，等待委托方回复。':'第一天，你和委托方协调好到访。第二天上午，你来到老屋，观察留下的物件，也向老人问起它们的来历。';$('enterExplore').textContent='继续 ›';
   const route=state.route;
   explorationImage()?.done.then(ready=>{if(ready&&state.route===route)window.VideoExploration.warm(route);});
   if(route==='onsite')window.VideoWorkspaceLighting.warmReturn();
  }
  if(exploring)$('softClose').textContent=state.route==='ai'?'返回照片':'返回全景';
  if(stage==='materialWrap')$('materialWrapText').textContent=timing.narrative;
  if(summing)summary();
  window.VideoNodeTwo?.render(state);window.VideoNodeThree?.render(state);window.VideoNodeFour?.render(state);window.VideoWorkstationMonitor?.sync(state);gate();window.VideoPerception?.sync(state);
 }
 // Move only far enough to reveal the current caption and its controls. Keep
 // the scene's original size and leave scrolling alone during ordinary renders.
 let readingFrame=0;
 function fitReadingPosition(){
  if(window.GameplayViewport){window.GameplayViewport.align();return;}
  cancelAnimationFrame(readingFrame);
  readingFrame=requestAnimationFrame(()=>{
   if(deskPaused||isDeskOpening())return;
   const panel=state.stage==='explore'?$('explorePanel'):$('deskPanel');
   if(!panel||panel.hidden||!panel.getClientRects().length)return;
   const bounds=panel.getBoundingClientRect(),margin=16;
   const delta=bounds.height>innerHeight-margin*2?bounds.top-margin:
    bounds.bottom>innerHeight-margin?bounds.bottom-innerHeight+margin:
    bounds.top<margin?bounds.top-margin:0;
   if(Math.abs(delta)>1)window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  });
 }
 function go(stage){state.stage=stage;if(stage!=='desk'&&stage!=='summary')state.resumeStage=stage;save();render();$('chapterTitle').setAttribute('tabindex','-1');(stage==='ending'?document.querySelector('#veReadingTitle'):$('chapterTitle'))?.focus({preventScroll:true});if(stage==='ending'||stage==='summary')window.scrollTo({top:0,behavior:'instant'});else fitReadingPosition();}
 $('openCommission').onclick=()=>{if(isDeskOpening()||deskPaused||deskMoving)return;go(state.route?(state.atNodeTwo?(twoStages.includes(state.resumeStage)?state.resumeStage:'handoff'):(state.route==='onsite'&&allDone()?'materialWrap':state.resumeStage==='routeIntro'?'routeIntro':'explore')):'choice');};
 $('home').onclick=async()=>{if($('home').disabled)return;closeMaterials(false);await window.VideoExploration.close();location.href='../../index.html#opened';};
 document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{if(state.route)return;state.route=b.dataset.route;state.exploration={route:state.route,completed:[],drafts:{},light:'day',active:null,step:-1,photo:false,busy:false};window.VideoExploration.load(state.exploration,state.route);go('routeIntro');window.MascotInteraction?.confirm('smile');});
 const assets=window.VideoSceneAssets;
 async function finishFieldVisit(button){
  if(!allDone()||state.exploration.active||state.stage!=='explore')return;
  const night=assets?.get(window.VideoWorkspaceLighting.source({...state,stage:'materialWrap'}),'high');
  if(night&&!night.ready){
   const scene=$('exploreView').querySelector('.scene-window');
   button.disabled=true;assets.status(scene,'正在准备工作室画面…');
   const ready=await night.done;button.disabled=false;
   assets.status(scene,ready?'':'工作室画面暂未加载成功，请再试一次。');
   if(!ready||state.stage!=='explore'||state.exploration.active)return;
  }
  go('materialWrap');
 }
 function explorationImage(){
  return assets?.get(window.VideoWorkspaceLighting.source({...state,stage:'explore'}),'high');
 }
 $('enterExplore').onclick=async()=>{
  const button=$('enterExplore'),scene=$('deskView').querySelector('.scene-window');
  const entry=explorationImage();
  if(entry&&!entry.ready){
   button.disabled=true;assets.status(scene,'正在加载老屋画面…');
   const ready=await entry.done;button.disabled=false;
   assets.status(scene,ready?'':'老屋画面暂未加载成功，请再点「继续」重试。');
   if(!ready||state.stage!=='routeIntro')return;
  }
  go('explore');
 };
 $('openSummary').onclick=async()=>{if(allDone()&&!$('openSummary').disabled){const continuation=state.reviewReturnStage||state.stage;closeMaterials(false);await window.VideoExploration.close();state.atNodeTwo=true;go(state.nodeTwo.complete?(twoStages.includes(continuation)?continuation:'production'):state.nodeTwo.choice?(state.nodeTwo.finalShots.length?'storyboardResult':'storyboardProcess'):'storyboardChoice');}};$('returnExplore').onclick=()=>go((twoStages.includes(summaryReturnStage)||summaryReturnStage==='handoff')?summaryReturnStage:'explore');
 $('enterStoryboard').onclick=()=>{if(allDone()){state.atNodeTwo=true;go(state.nodeTwo.complete?'production':state.nodeTwo.choice?(twoStages.includes(state.resumeStage)?state.resumeStage:state.nodeTwo.finalShots.length?'storyboardResult':'storyboardProcess'):'handoff');}};$('returnSummary').onclick=()=>$('materialsToggle').onclick();
 $('restart').onclick=()=>{closeMaterials();$('restartDialog').showModal();};$('cancelRestart').onclick=()=>$('restartDialog').close();$('confirmRestart').onclick=()=>{try{localStorage.removeItem(KEY);localStorage.removeItem('liuhen.video.commission.v1');}catch{}location.href='commission.html';};
 $('deskCord').onclick=async()=>{
  if(deskMoving)return;
  if(isDeskOpening()){
   const cord=$('deskCord');
   deskMoving=true;cord.disabled=true;
   const scene=$('deskView').querySelector('.scene-window');
   const sources=[window.VideoWorkspaceLighting.source(state),...Array.from(scene.querySelectorAll('.blind-layer,.blind-cord,#deskShutter img'),img=>img.src)];
   const pending=assets?sources.filter(Boolean).map(source=>assets.get(source,'high')).filter(entry=>!entry.ready):[];
   if(pending.length){
    assets.status(scene,'正在加载工作室画面…');
    const ready=(await Promise.all(pending.map(entry=>entry.done))).every(Boolean);
    assets.status(scene,ready?'':'工作室画面暂未加载成功，请再拉一次重试。');
    if(!ready){deskMoving=false;cord.disabled=false;return;}
   }
   $('deskShutter').classList.remove('is-active');
   window.MessageSound?.playBlind(true);
   const finishOpening=()=>{
    deskMoving=false;cord.disabled=false;
    state.deskOpened=true;save();render();
    $('openCommission').focus({preventScroll:true});
    fitReadingPosition();
   };
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)finishOpening();
   else deskTimer=setTimeout(finishOpening,760);
   return;
  }
  deskMoving=true;deskPaused=!deskPaused;$('deskCord').disabled=true;$('deskCord').setAttribute('aria-pressed',String(deskPaused));$('deskCord').setAttribute('aria-label',deskPaused?'拉动百叶窗，继续体验':'拉动百叶窗，暂停体验');$('deskShutter').classList.toggle('is-active',deskPaused);window.MessageSound?.playBlind(!deskPaused);$('deskPauseMessage').hidden=true;$('deskPanel').inert=deskPaused;$('deskView').querySelector('.scene').inert=deskPaused;document.body.classList.toggle('desk-paused',deskPaused);
  if(deskPaused){
   window.VideoNodeThree?.setDeliveryPaused(true);
   window.VideoNodeFour?.pauseReply();
  }
  gate();clearTimeout(deskTimer);
  const finish=()=>{
   deskMoving=false;$('deskCord').disabled=false;$('deskPauseMessage').hidden=!deskPaused;gate();
   if(!deskPaused){
    window.VideoNodeThree?.setDeliveryPaused(false);
    window.VideoNodeFour?.resumeReply();
   }
  };
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();else deskTimer=setTimeout(finish,760);
 };
 window.VIDEO_PERCEPTION_BRIDGE={getState:()=>state,save,render};
 window.VIDEO_NODE_TWO={getState:()=>state,go,update(patch){state.nodeTwo={...state.nodeTwo,...patch};save();},openMaterial(id){$('materialsToggle').onclick();selectMaterial(id);}};
 window.VIDEO_NODE_THREE={getState:()=>state,go,update(patch){state.nodeThree={...state.nodeThree,...patch};save();},review(){state.storyboardReturnStage=state.stage;save();go('storyboardReview');},returnReview(){go(state.storyboardReturnStage||'topic');}};
 window.VIDEO_NODE_FOUR={getState:()=>state,go,update(patch){if(state.nodeFour.choice&&patch.choice&&patch.choice!==state.nodeFour.choice)return;state.nodeFour={...state.nodeFour,...patch};save();},review(){state.storyboardReturnStage=state.stage;save();go('storyboardReview');}};
 window.VIDEO_NODE_ONE={albumChanged(index){state.albumIndex=index;save();window.VideoExplorationGuidance?.sync(state,deskPaused||deskMoving||state.exploration.paused||state.exploration.transitioning);},assetBase:'../03素材与提示词/影像/',onChange(data){if(!mounted||!state.route)return;state.exploration=data;save();gate();if(materialReviewReturn&&!data.active){const back=materialReviewReturn;materialReviewReturn=null;state.reviewReturnStage=null;go(back);}},mount(){
  const restored=window.VideoExploration.load(state.exploration,state.route||'ai');
  mounted=true;
  if(!restored){state.exploration=window.VideoExploration.snapshot();save();}
  render();
 }};
})();



;
// field-details.js
(() => {
 'use strict';
 const data={
  date:{clue:'bottle',label:'观察瓶身小字',region:[53,76,5,5],lines:[['观察','生产日期是2022.03.16，距离现在已经过去好几年了。']]},
  flowers:{clue:'marks',label:'走近观察刻线旁的贴纸',region:[38.5,21,7,28],lines:[['观察','刻线旁贴着几枚褪色的小红花，边缘已经翘起。'],['我的询问','旁边这些小红花，也是以前贴的吗？'],['老人','她小时候上学得的，回来就往这儿贴。量身高的时候，还要看看自己超过哪一朵了。']]}
 };
 let seen={},mainObserved={},view=null,current=null,repaint,buttons={},back,next,finish,mounted=false;
 function load(saved={},route){seen=route==='onsite'?{date:saved.details?.date===true,flowers:saved.details?.flowers===true}:{};const v=saved.detailView;view=route==='onsite'&&data[v?.id]&&data[v.id].clue===saved.active&&Number.isInteger(v.step)&&v.step>=0&&v.step<data[v.id].lines.length?{id:v.id,step:v.step}:null;}
 function snapshot(){return {details:{...seen},mainObserved:{...mainObserved},detailView:view?{...view}:null};}
 function mount(){if(mounted)return;mounted=true;const host=document.querySelector('.soft-image'),actions=document.querySelector('.soft-actions');
  for(const [id,d]of Object.entries(data)){const b=document.createElement('button');b.type='button';b.id='fieldInspect'+(id==='date'?'Date':'Flowers');b.className='field-detail-hotspot';b.setAttribute('aria-label',d.label);b.title=d.label;const [x,y,w,h]=d.region;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=()=>{
   if(current?.route!=='onsite'||current.active!==d.clue)return;
   const show=()=>{if(current?.active!==d.clue)return;view={id,step:0};if(id==='date')seen.date=true;repaint();back.focus();};
   if(id==='flowers')current.prepareFlowers(show);
   else show();
  };host.append(b);buttons[id]=b;}
  back=document.createElement('button');back.type='button';back.id='fieldDetailBack';back.textContent='返回物件观察';back.onclick=()=>{view=null;repaint();};
  next=document.createElement('button');next.type='button';next.id='fieldDetailNext';next.onclick=()=>{if(!view)return;if(view.step<data[view.id].lines.length-1){view.step++;if(view.id==='flowers'&&view.step===2)seen.flowers=true;}else view=null;repaint(true);};
  finish=document.createElement('button');finish.type='button';finish.id='fieldObservationFinish';finish.textContent='完成本处观察，返回全景';finish.onclick=()=>current?.finish();actions.append(back,next,finish);
 }
 function sync(context,render){mount();current=context;repaint=render;const {route,active}=context;
  if(route!=='onsite'||!active||view&&data[view.id].clue!==active)view=null;
  for(const [id,b]of Object.entries(buttons)){b.hidden=route!=='onsite'||active!==data[id].clue||!!view;b.classList.toggle('is-observed',!!seen[id]);b.classList.toggle('is-next-observation',!seen[id]&&!!mainObserved[active]);}
  document.getElementById('softTrace').classList.toggle('is-observed',!!mainObserved[active]);
  back.hidden=next.hidden=!view;
  const detailId=active==='bottle'?'date':active==='marks'?'flowers':null;
  finish.hidden=route!=='onsite'||!detailId||!!view||!mainObserved[active]||!seen[detailId]||context.completed;
  if(route==='onsite'&&detailId&&!view&&mainObserved[active]&&context.step<0){
   document.querySelector('.soft-caption').classList.remove('is-awaiting');
   const box=document.getElementById('softText'),p=document.createElement('p');
   p.textContent=seen[detailId]?'这处的细节都记下了，回到屋里继续看看吧。':active==='bottle'?'瓶身下方还有一行小字，点开看看写了什么。':'刻线旁边似乎还留着什么，靠近看看。';box.replaceChildren(p);
  }
  document.querySelector('.soft-image').classList.toggle('field-date-zoom',view?.id==='date');
  document.querySelector('.soft-image').classList.toggle('field-flowers-close',view?.id==='flowers');
  if(!view)return;
  for(const id of ['softTrace','softPrevious','softNext','softPhoto'])document.getElementById(id).hidden=true;
  const d=data[view.id],[who,text]=d.lines[view.step],box=document.getElementById('softText'),small=document.createElement('small'),p=document.createElement('p');window.VideoSpeakerIcons.render(small,who);p.textContent=text;box.replaceChildren(small,p);
  if(window.VideoCaptionBacktrack){
   const labels=['物件观察',...d.lines.map((_,index)=>'第'+(index+1)+'段补充观察')];
   window.VideoCaptionBacktrack.paint(box.closest('.soft-caption'),labels,view.step+1,index=>{
    if(!view)return;
    if(index===0)view=null;
    else view.step=index-1;
    repaint(true);
    const control=[next,back,document.getElementById('softNext'),document.getElementById('softTrace')].find(b=>!b.hidden);
    control?.focus({preventScroll:true});
   });
  }
  document.querySelector('.soft-caption').classList.remove('is-awaiting');
  next.hidden=view.id==='date';next.textContent=view.step===d.lines.length-1?'记下这段讲述，返回':'继续';
 }
 function resetView(){view=null;}
 window.VideoFieldDetails={load(saved={},route){load(saved,route);mainObserved=route==='onsite'?{...saved.mainObserved}:{};},snapshot,sync,resetView,finishMain(route,clue){if(route!=='onsite'||!['bottle','marks'].includes(clue))return false;mainObserved[clue]=true;return true;}};
})();

;