(() => {
 'use strict';
 const api=()=>window.VIDEO_PERCEPTION_BRIDGE,base='../03素材与提示词/影像/';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const previewNotes = {
  'ai-room': '从室内望过去，能看到椅子在老屋里的位置。',
  'ai-window': '把椅子和窗外放进同一镜。',
  'ai-chair': '镜头靠近空椅，留下椅背、座面和一小片窗光。',
  'onsite-medium': '把整把椅子和窗边一起拍进去，交代它放在哪儿。',
  'onsite-close': '靠近椅背，拍旁边露出的那一小段墙面磨痕。'
 };
 const aiLimit='依据委托照片生成构图，不补充照片外的磨痕、人物活动或椅子的已确认用途。';
 function variants(s){
  if(s.route==='ai')return [
   {id:'ai-room',title:'从室内望向阳台',kind:'全景 · 交代椅子与老屋的位置关系',image:base+'阳台镜头版本20261104/ai_balcony_room_v02_layout.webp',crop:[0,0,1672,940],caption:'电视柜与原有墙柱留在近处，视线穿过白色阳台开口，停在窗边的椅子上。',picture:'你从室内望向阳台，保留电视柜、墙柱与阳台开口的位置关系，把视线引向窗边的椅子。',intent:'以与老屋全景一致的空间关系，让椅子作为屋中的一件物品出现。',connection:'从门框刻线转向阳台，沿原有室内空间把视线引向窗边。',speaker:'画面说明',line:'阳台墙边放着一把椅子。',source:'委托阳台照片与老屋全景；AI生成分镜预览',limit:aiLimit,feedbackLead:'片子里我从室内望向阳台，保留了椅子和老屋空间的关系。'},
   {id:'ai-window',title:'椅子与窗外',kind:'中景 · 兼顾椅子与窗边的环境',image:base+'阳台镜头版本20261104/ai_balcony_window_v01.webp',crop:[0,0,1672,940],caption:'椅子位于画面一侧，与窗台、窗外景物共同构图。',picture:'你让椅子与窗外景物一起入画，把停留的重点放在窗边的位置和光线。',intent:'以椅子与窗外的关系组织画面，不把“晒太阳”的猜测变成事实。',connection:'离开门边的局部，视线转向明亮的窗边。',speaker:'画面说明',line:'阳台墙边放着一把椅子。',source:'委托阳台照片；AI生成分镜预览',limit:aiLimit,feedbackLead:'片子里我把阳台椅子和窗外景物放在同一镜里。'},
   {id:'ai-chair',title:'靠近空椅',kind:'近景 · 将注意力集中在椅子的局部',image:base+'阳台镜头版本20261104/ai_balcony_chair_v01.webp',crop:[0,0,1672,940],caption:'靠近椅背和座面，以一小片窗光交代位置。',picture:'你靠近照片中的空椅，把视线停在椅背、座面与一小片窗光上。',intent:'用物件局部的停留结束这一段，不补写椅子背后的经历。',connection:'从刻线的局部接到椅子的局部，以物件之间的形状与停留衔接。',speaker:'画面说明',line:'阳台墙边放着一把椅子。',source:'委托阳台照片；AI生成分镜预览',limit:aiLimit,feedbackLead:'片子里我靠近了照片中的空椅，留下椅背、座面和窗光。'}
  ];
  return [
   {id:'onsite-medium',title:'中景：椅子与窗边',kind:'中景 · 保留完整椅子及周围环境',image:base+'阳台椅子修订20261104/C07_chair_wear_v01.webp',crop:[220,200,1300,731.25],caption:'保留完整椅子、窗户及周围空间，让讲述有具体的位置。',picture:'你用中景保留完整椅子和窗边位置，让同一句讲述先落在它长期占据的生活空间里。',intent:'先看到椅子长期占据的位置，再由讲述联系到反复使用留下的痕迹。',connection:'从门边刻线拉开视野，转向阳台的生活空间。',speaker:'老人',line:'一直放这儿，慢慢就磨出来了。',source:'阳台现场观察与老人讲述；搬家前的实拍取景计划',limit:'当前画面是取景参考，正式采集在第十天搬家前完成；不重演过去，不推断老人对搬家的态度。',feedbackLead:'片子里我用中景保留了老屋阳台的椅子和周围空间。'},
   {id:'onsite-close',title:'特写：椅背旁的磨痕',kind:'特写 · 突出容易被忽略的细节',image:base+'阳台椅子修订20261104/C07_chair_wear_v01.webp',crop:[475,260,210,118.125],caption:'靠近椅背旁露出的一小段磨痕，强调老人提到的碰墙动作。',picture:'你靠近椅背旁露出的局部磨痕，让老人讲起的碰墙动作与眼前的痕迹相互对应。',intent:'强调现场追问后确认的细节，让日常动作通过留下的痕迹被看见。',connection:'从门框刻线转向墙面磨痕，用两处不同来历的痕迹衔接。',speaker:'老人',line:'一直放这儿，慢慢就磨出来了。',source:'椅背旁磨痕的现场观察及老人解释；搬家前的实拍取景计划',limit:'只拍摄当下露出的局部磨痕，不画完整椅形轮廓，不重演过去。正式采集在第十天搬家前完成。',feedbackLead:'片子里我靠近了老屋阳台的椅背和墙面，留下老人提到的碰墙痕迹。'}
  ];
 }
 let root=null,methodRoot=null,host=null,opener=null,sceneReturn=null,onDone=null,serial=0,fromMethods=false;
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
 function image(v,alignment='xMidYMid meet'){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',v.crop.join(' '));svg.setAttribute('preserveAspectRatio',alignment);svg.setAttribute('role','img');svg.setAttribute('aria-label',v.title);const clip=document.createElementNS(ns,'clipPath'),rect=document.createElementNS(ns,'rect'),defs=document.createElementNS(ns,'defs'),g=document.createElementNS(ns,'g'),clipId='balcony-crop-'+(++serial);clip.id=clipId;['x','y','width','height'].forEach((k,i)=>rect.setAttribute(k,String(v.crop[i])));clip.append(rect);defs.append(clip);g.setAttribute('clip-path','url(#'+clipId+')');svg.append(defs,g);for(const href of [v.image,v.clues].filter(Boolean)){const i=document.createElementNS(ns,'image');i.setAttribute('href',href);i.setAttribute('width','1672');i.setAttribute('height','940');g.append(i);}return svg;}
 function close(){if(!root&&!methodRoot)return;document.removeEventListener('keydown',key,true);host?.classList.remove('balcony-host');root?.remove();methodRoot?.remove();sceneReturn?.remove();sceneReturn=null;root=null;methodRoot=null;fromMethods=false;host=null;document.body.classList.remove('balcony-shots-active');document.getElementById('deskPanel').inert=document.body.classList.contains('desk-paused');document.getElementById('finishStoryboard').hidden=false;const s=api().getState();s.nodeTwo.balconyDraft=null;api().save();if(opener?.isConnected)opener.focus({preventScroll:true});}
 function back(){const returnToMethods=fromMethods,done=onDone;close();if(returnToMethods)openMethods(done);else api().render();}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();back();}}
 function mount(target){const view=root||methodRoot;if(!view||!target)return;if(host!==target){host?.classList.remove('balcony-host');host=target;host.classList.add('balcony-host');host.append(view);}}
 function show(view,draft,hint){
  const s=api().getState();
  window.VideoWorkstationMonitor.sync(s);mount(document.querySelector('.monitor-display'));
  document.body.classList.add('balcony-shots-active');
  if(!window.VideoCaptionBacktrack)document.getElementById('deskPanel').inert=true;
  document.getElementById('storyboardResultHint').textContent=hint;document.getElementById('finishStoryboard').hidden=true;
  s.nodeTwo.balconyDraft=draft;api().save();document.addEventListener('keydown',key,true);
  window.VideoNodeTwo?.renderReadingSteps(s);
  sceneReturn=view.querySelector('.balcony-picker-head > button');
  sceneReturn.classList.add('scene-return');
  document.querySelector('#deskView .scene-window').append(sceneReturn);
  sceneReturn.focus({preventScroll:true});
  if(matchMedia('(max-width:1000px)').matches)view.scrollIntoView({block:'start'});
 }
 function openMethods(done){
  const s=api().getState(),frames=window.VideoRecords.frames(s);
  if(root||methodRoot||s.stage!=='storyboardResult'||!frames.some(f=>f.id==='wear')||window.VideoStoryboardOrder?.pending(s))return;
  onDone=done;opener=document.activeElement;
  methodRoot=node('section','balcony-shot-picker balcony-method-menu');methodRoot.setAttribute('aria-labelledby','balconyMethodTitle');
  const head=node('header','balcony-picker-head'),heading=node('h2','','阳台这一镜，由谁来选？');
  heading.id='balconyMethodTitle';
  const backButton=node('button','','返回分镜');backButton.type='button';backButton.onclick=back;head.append(heading,backButton);
  const sequence=node('ol','balcony-method-sequence');sequence.setAttribute('aria-label','当前分镜顺序');
  for(const [i,frame] of frames.entries()){
   const item=node('li');
   if(frame.id==='wear'&&!s.nodeTwo.balconySelection){item.setAttribute('aria-current','step');item.append(node('span','balcony-method-pending','取景待定'));}
   else item.append(image({...frame,crop:window.VideoRecords.crop(frame)}));
   const label={bottle:'空瓶',marks:'刻线',wear:'阳台'}[frame.id]||frame.title;
   item.append(node('span','',(i+1)+' · '+label));sequence.append(item);
  }
  const choices=node('div','balcony-method-options');
  const add=(title,copy,action)=>{
   const button=node('button');button.type='button';button.append(node('strong','',title),node('small','',copy));button.onclick=action;choices.append(button);
  };
  add('自己选一版','先比较几种画面，再确认用哪版。',()=>{close();open(done,true);});
  add('让 AI 选一版','由 AI 从备选画面里选一版，直接写入分镜。',delegate);
  methodRoot.append(head,sequence,choices);
  show(methodRoot,{open:true,method:true},'短片最后停在阳台。先决定由谁来选这一镜。');
 }
 function adopt(id,method='self'){const s=api().getState(),v=variants(s).find(x=>x.id===id),previous=window.VideoRecords.frames(s);if(s.stage!=='storyboardResult'||!v||!previous.some(f=>f.id==='wear')||s.nodeThree?.deliverySent||s.nodeThree?.deliverySending||window.VideoStoryboardOrder?.pending(s))return;
  if(!s.nodeTwo.initialComposition)s.nodeTwo.initialComposition=clone(previous);
  const patch={...clone(v),id:'wear',title:'阳台 · '+v.title,clues:v.clues||'',balconyVariant:v.id,materialText:v.source+'。'+v.limit};
  s.nodeTwo.finalComposition=previous.map(f=>f.id==='wear'?{...f,...patch}:f);s.nodeTwo.compositionVersion=1;
  if(Array.isArray(s.nodeTwo.finalShots))s.nodeTwo.finalShots=s.nodeTwo.finalShots.map(f=>f.id==='wear'?{...f,...patch}:f);
  s.nodeTwo.balconySelection={version:1,route:s.route,id:v.id,title:v.title,method,snapshot:clone(patch)};
  const edits=(s.nodeTwo.edits||[]).filter(x=>x?.kind!=='balcony-shot'&&x?.perceptionCheckpoint!==0);
  edits.push({kind:'balcony-shot',frame:'wear',note:(method==='delegated'?'交由AI代选阳台镜头：':'亲自确认阳台镜头：')+v.title});s.nodeTwo.edits=edits;s.nodeTwo.activeFrame=previous.findIndex(f=>f.id==='wear');s.nodeTwo.activeShot='wear';
  const expression=document.getElementById('videoMascot')?.dataset.expression;
  window.VideoMascotMotion?.decision(method,v);const done=root?onDone:null;close();api().save();api().render();done?.();
  window.MascotInteraction?.confirm('smile',expression);
 }
 function delegate(){
  adopt(api().getState().route==='ai'?'ai-window':'onsite-medium','delegated');
 }
 function open(done,viaMethods=false){const s=api().getState();if(root||methodRoot||s.stage!=='storyboardResult'||!window.VideoRecords.frames(s).some(f=>f.id==='wear'))return;
  onDone=done;fromMethods=viaMethods;opener=document.activeElement;const list=variants(s),saved=s.nodeTwo.balconyDraft;
  let selected=list.some(v=>v.id===saved?.id)?saved.id:list.some(v=>v.id===s.nodeTwo.balconySelection?.id)?s.nodeTwo.balconySelection.id:null;
  const initialFrame=window.VideoRecords.frames(s).find(f=>f.id==='wear');
  root=node('section','balcony-shot-picker');root.id='balconyShotPicker';root.setAttribute('role','region');root.setAttribute('aria-labelledby','balconyShotTitle');
  const header=node('header','balcony-picker-head'),headcopy=node('div');headcopy.append(node('small','',s.route==='ai'?'第四天 · AI生成分镜预览':'第四天 · 实拍取景计划'),node('h2','',s.route==='ai'?'选择阳台的画面版本':'确定阳台这一镜的取景'));headcopy.querySelector('h2').id='balconyShotTitle';const backButton=node('button','',viaMethods?'返回选择方式':'返回分镜');backButton.type='button';backButton.onclick=back;header.append(headcopy,backButton);
  const intro=node('p','balcony-picker-intro',s.route==='ai'?'AI 根据委托照片拟了三个构图。最后一镜，你想让观众看见什么？':'同一句讲述，可以配不同的画面：保留椅子和窗边的空间，或靠近椅背旁的磨痕。你想把这一镜的重点放在哪里？');
  const tabs=node('nav','balcony-options');tabs.setAttribute('aria-label','阳台镜头版本');
  const body=node('div','balcony-picker-body'),preview=node('figure','balcony-preview'),visual=node('div','balcony-visual'),caption=node('figcaption'),notes=node('aside','balcony-notes');notes.setAttribute('aria-live','polite');preview.append(visual,caption);body.append(preview,notes);
  const tools=node('div','balcony-choice-tools'),hint=node('p','balcony-choice-state'),confirm=node('button','balcony-adopt','先点选一种画面');confirm.type='button';confirm.onclick=()=>{if(selected)adopt(selected);};const delegateButton=node('button','balcony-delegate','让AI代选这一镜 →');delegateButton.id='balconyDelegate';delegateButton.type='button';delegateButton.title='把这一镜的取舍交给AI，直接采用它安排的版本';delegateButton.onclick=delegate;tools.append(node('span','','点选画面，自己比较后采用'),delegateButton);
  function paint(){const v=list.find(v=>v.id===selected);tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.balconyVariant===selected)));confirm.disabled=!v;confirm.textContent=v?'确认采用这一镜':'先点选一种画面';hint.textContent=v?'当前为预览，点击下方按钮后才会保存到分镜':'这一镜还没有定下';visual.replaceChildren(image(v||{...initialFrame,title:'当前分镜',crop:window.VideoRecords.crop(initialFrame)},'xMinYMid meet'));caption.textContent=v?(s.route==='ai'?'AI生成分镜预览 · ':'实拍取景参考 · ')+v.kind:'当前分镜 · 选择上方版本查看不同安排';notes.replaceChildren();
   if(!v)notes.append(node('h3','','先比较画面'),node('p','','点选上方任一版本，预览它保留了什么。'));
   else notes.append(node('h3','',v.title),node('p','',previewNotes[v.id]));
   notes.append(hint,confirm);
  }
  const draft=()=>({open:true,id:selected,viaMethods});
  list.forEach(v=>{const b=node('button');b.type='button';b.dataset.balconyVariant=v.id;b.append(image(v),node('strong','',v.title),node('small','',v.kind));b.onclick=()=>{selected=v.id;s.nodeTwo.balconyDraft=draft();api().save();paint();};tabs.append(b);});
  root.append(header,intro);if(!viaMethods)root.append(tools);root.append(tabs,body);
  show(root,draft(),'点选上方画面，比较取景差别。看好后，在预览旁确认采用。');paint();
 }
 window.VideoBalconyShots={variants,open,openMethods,close,mount,delegate,isOpen:()=>!!(root||methodRoot)};
})();
