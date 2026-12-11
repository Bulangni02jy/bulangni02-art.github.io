// AI先提案直接显示草案；个人起步先保存一次真实的画面构思。
(()=>{
 const bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent,ns='http://www.w3.org/2000/svg';
 const groups=[[0],[1,2],[3]],labels=['进入老屋','空瓶 → 刻线','阳台椅子'];
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 function image(f){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',f.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',f.title);for(const href of [f.image,f.clues].filter(Boolean)){const i=document.createElementNS(ns,'image');i.setAttribute('href',href);i.setAttribute('width','1672');i.setAttribute('height','940');svg.append(i);}return svg;}
 function ideaOptions(s,id){
  const base=content.composition(s.route,content.shots(s.route,s.exploration.sawOldPhoto),s.exploration.sawOldPhoto).find(f=>f.id===id);
  if(!base)return [];
  const bottle=id==='bottle';
  return [
   {...base,variant:'context',title:bottle?'空瓶与台面':'刻线与门框',crop:[0,0,1672,940],picture:bottle?'保留整只空瓶和旁边的碗罐，让观众看见它还放在厨房里。':'保留门框、刻线和一侧的厨房，交代这些痕迹留在哪里。'},
   {...base,variant:'detail',title:bottle?'靠近瓶口':'靠近刻线',kind:'特写',crop:bottle?[610,65,470,264.375]:[480,155,300,168.75],picture:bottle?'靠近瓶口和瓶颈，把注意力停在物件的局部。':'靠近相邻的几道线，把注意力停在高低和重叠的痕迹。'}
  ];
 }
 function pendingIdea(s){return s.nodeTwo.choice==='B'&&s.nodeTwo.ideaVersion===1&&!s.nodeTwo.personalIdea?.confirmed&&!window.VideoRecords.hasSnapshot(s);}
 function applyIdea(frames,s){
  const idea=s.nodeTwo.personalIdea;if(!idea?.confirmed)return frames;
  const picked=ideaOptions(s,idea.material).find(v=>v.variant===idea.variant);if(!picked)return frames;
  return frames.map(f=>f.id===idea.material?{...f,crop:[...picked.crop],title:picked.title,kind:picked.kind,picture:picked.picture,intent:idea.note,personalIdea:true}:f);
 }
 function renderIdea(root,s){
  root.classList.add('pw-ideating');root.setAttribute('aria-label','先构思一个镜头');
  const saved=s.nodeTwo.personalIdea||{},head=node('header','pw-head');const heading=node('div');heading.append(node('small','','先有你的画面，再由AI整理'),node('h2','','你想先把哪一处放进画面？'));head.append(heading);root.append(head);
  const work=node('div','idea-work'),materials=node('section','idea-materials');materials.append(node('p','','从已经看过的材料里，选一处作为构思起点。'));
  for(const id of ['bottle','marks']){const f=ideaOptions(s,id)[0],b=node('button','idea-material');b.type='button';b.dataset.ideaMaterial=id;b.setAttribute('aria-pressed',String(saved.material===id));b.append(image(f),node('strong','',id==='bottle'?'厨房里的空瓶':'门边的刻线'));b.onclick=()=>{bridge.update({personalIdea:{material:id,variant:null,confirmed:false}});render(bridge.getState());};materials.append(b);}
  const editor=node('section','idea-editor');
  if(!saved.material){editor.append(node('div','idea-empty','你的画面构思'),node('p','','选一处材料，试着决定画面留下什么。'));}
  else{
   editor.append(node('h3','','同一处细节，你想怎样呈现？'));
   const options=node('div','idea-options');for(const v of ideaOptions(s,saved.material)){const b=node('button');b.type='button';b.dataset.ideaVariant=v.variant;b.setAttribute('aria-pressed',String(saved.variant===v.variant));b.append(node('strong','',v.title));b.onclick=()=>{bridge.update({personalIdea:{material:saved.material,variant:v.variant,confirmed:false}});render(bridge.getState());};options.append(b);}editor.append(options);
   const chosen=ideaOptions(s,saved.material).find(v=>v.variant===saved.variant);
   if(chosen){const preview=node('figure','idea-preview');preview.append(image(chosen),node('figcaption','',chosen.picture));editor.append(preview);const use=node('button','idea-confirm','确定这个画面，让AI整理分镜 →');use.type='button';use.dataset.ideaConfirm='';use.onclick=()=>{const note='你从'+(saved.material==='bottle'?'空瓶':'刻线')+'开始构思，选择“'+chosen.title+'”：'+chosen.picture;bridge.update({personalIdea:{material:saved.material,variant:saved.variant,confirmed:true,title:chosen.title,note},edits:[...(s.nodeTwo.edits||[]).filter(e=>e.kind!=='personal-idea'),{kind:'personal-idea',frame:saved.material,note}]});render(bridge.getState());window.MascotInteraction?.confirm('wink');};editor.append(use);}
   else {const reference=node('figure','idea-preview idea-source-reference');reference.append(image(ideaOptions(s,saved.material)[0]),node('figcaption','','材料原图 · 点选上方取景，比较画面保留的内容。'));editor.append(reference);}
  }
  work.append(materials,editor);root.append(work,node('footer','pw-foot','这次取景会保留在分镜草案中。讲述沿用已有材料。'));
  document.getElementById('storyboardProcessText').textContent='先选一处你想留下的细节，再试着安排它的画面。';
  const next=document.getElementById('storyboardProcessNext');next.disabled=true;next.hidden=true;
  window.VideoNodeTwo?.renderReadingSteps(s);
 }
 function render(s){
  let root=document.getElementById('processWorkbench');if(!root){root=node('section');root.id='processWorkbench';document.getElementById('storyboardStage').append(root);}
  root.classList.add('pw-simple');root.classList.remove('pw-ideating');root.setAttribute('aria-label','三段分镜草案');root.replaceChildren();root.dataset.revealed=3;root.dataset.choice=s.nodeTwo.choice;
  if(pendingIdea(s)){renderIdea(root,s);return;}
  const next=document.getElementById('storyboardProcessNext');next.disabled=false;next.hidden=false;
  const frames=window.VideoRecords.hasSnapshot(s)?window.VideoRecords.frames(s):applyIdea(content.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto),s);
  const head=node('header','pw-head'),title=node('div');title.append(node('small','',s.nodeTwo.choice==='A'?'AI根据已有材料拟出草案':'从你的画面思路出发，由AI整理'),node('h2','','分镜草案'));head.append(title);root.append(head);
  const body=node('div','pw-body'),timeline=node('section','pw-timeline'),pictures=node('div','pw-track pw-pictures'),voices=node('div','pw-track pw-voices');
  groups.forEach((indices,segment)=>{
   const card=node('div','pw-clip');card.dataset.processSegment=segment;const strip=node('div','pw-strip');
   indices.forEach((n,k)=>{const frame=frames[n];if(!frame)return;if(k){const arrow=node('span','pw-cut','→');arrow.setAttribute('aria-label','接着切到');strip.append(arrow);}const shot=node('span',frame.personalIdea?'pw-single-shot is-personal-idea':'pw-single-shot');shot.append(image(frame),node('small','pw-shot-number','镜头'+(n+1)+' · '+frame.title));strip.append(shot);});
   card.append(strip,node('span','pw-clip-title',String(segment+1).padStart(2,'0')+' '+labels[segment]));pictures.append(card);
   const sound=node('div','pw-voice');sound.dataset.segmentLabel=labels[segment];
   for(const n of indices){const f=frames[n];if(!f)continue;const part=node('div','pw-voice-part');part.append(window.VideoSpeakerIcons.render(node('small'),f.speaker||'声音安排'),node('p','',f.speaker?'“'+f.line+'”':f.line));sound.append(part);}
   const source=node('p','pw-source-summary',segment===0?'来源：老屋全景图 · 声音为制作安排':s.route==='ai'?'来源：委托照片与回复':'来源：现场观察与老人讲述');sound.append(source);voices.append(sound);
  });
  timeline.append(pictures,voices);body.append(timeline);const foot=node('footer','pw-foot');foot.append(node('span','','第二段先看空瓶，再切到刻线。'));const review=node('button','pw-source','回看材料 ↗');review.type='button';review.onclick=()=>bridge.openMaterial(null);foot.append(review);root.append(body,foot);
  document.getElementById('storyboardProcessText').textContent=s.nodeTwo.choice==='A'?'AI先把材料排成这组草案。你看过画面和讲述后，再决定最后一镜怎么取。':s.nodeTwo.personalIdea?.confirmed?'你选定的“'+s.nodeTwo.personalIdea.title+'”已放进草案。AI补齐其余镜头，接下来由你确定最后一镜。':'你先从细节联想画面，再让AI整理成这组草案。接下来，看看最后一镜怎么取。';
  document.getElementById('storyboardProcessNext').textContent='查看草案，确定最后一镜 ›';
  window.VideoNodeTwo?.renderReadingSteps(s);
 }
 window.VideoStoryboardProcess={render,pendingIdea,applyIdea};
})();

