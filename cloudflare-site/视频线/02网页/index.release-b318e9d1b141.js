// node-three.js
(() => {
 'use strict';
 const bridge=window.VIDEO_NODE_THREE,content=window.VideoNodeThreeContent,$=id=>document.getElementById(id);
 let root,frameRequest=null,last=0,elapsed=0,currentStage=null;
 let deliveryTimer,deliveryStartedAt,deliveryRemaining=0,deliveryPaused=false;
 const e=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 function action(label,callback,cls='topic-link'){const b=e('button',cls,label);b.type='button';b.onclick=callback;return b;}
 function closeTopic(){bridge.go('production');root.querySelector('[data-studio-app="topic"]').focus({preventScroll:true});}
 function open(){const s=bridge.getState();if(s.stage==='topic'){closeTopic();return;}bridge.update({noticeRead:true,phase:s.nodeThree.choice?'result':s.nodeThree.phase||'article'});bridge.go('topic');root.querySelector('.video-thread-close').focus({preventScroll:true});}
 function dock(s){
  const nav=e('nav','studio-taskbar');nav.setAttribute('aria-label','电脑应用');
  const apps=[['我的分镜','<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',review],['创作话题','<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',open]];
  apps.forEach(([label,icon,callback],i)=>{const unread=i===1&&s.stage==='production'&&!s.nodeThree.noticeRead,b=action('',callback,'studio-app');b.dataset.studioApp=i===1?'topic':'storyboard';b.setAttribute('aria-label',label+(unread?'，有未读消息':''));b.setAttribute('aria-pressed',String(i===1?s.stage==='topic':s.stage==='production'));b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';if(unread){const dot=e('i','studio-unread');dot.setAttribute('aria-hidden','true');b.append(dot);}const tip=e('span','studio-app-tooltip',label);tip.setAttribute('aria-hidden','true');b.append(tip);nav.append(b);});root.append(nav);
 }
 function scrollThreadTo(target){const card=target.closest('.video-thread-card');card.scrollTop+=target.getBoundingClientRect().top-card.getBoundingClientRect().top-card.firstElementChild.offsetHeight;}
 function discuss(){
  const s=bridge.getState();
  if(s.stage!=='topic'||s.nodeThree.phase!=='article'||s.nodeThree.choice)return;
  bridge.update({phase:'discussion'});bridge.go('topic');
  scrollThreadTo(root.querySelector('[aria-controls="videoTopicComments"]'));
  const instruction=$('topicCaption');
  instruction.tabIndex=-1;
  instruction.focus({preventScroll:true});
 }
 function choose(choice){const s=bridge.getState();if(s.nodeThree.choice)return;bridge.update({choice,phase:'result'});window.VideoMascotMotion?.attention('topic-response');bridge.go('topic');scrollThreadTo(root.querySelector('.topic-my-response'));window.MascotInteraction?.confirm('smile');}
 const readingPhases=['article','discussion','result'];
 function renderReadingSteps(s){
  const panel=$('topicPanel');
  const supported=s.stage==='production'||s.stage==='topic';
  const index=s.stage==='production'?0:readingPhases.indexOf(s.nodeThree.phase)+1;
  window.VideoCaptionBacktrack?.paint(panel,['工作室','热点报道','评论讨论','回应'],supported?index:-1,target=>{
   const current=bridge.getState();
   if(current.stage!=='topic'||current.nodeThree.deliverySent||current.nodeThree.deliverySending)return;
   const phase=readingPhases[target-1]||'article';
   const reactions={...current.nodeThree.reactions};
   delete reactions['film-reply-'+current.nodeThree.choice];
   bridge.update({phase,choice:null,reactions});
   bridge.go(target===0?'production':'topic');
   if(phase==='discussion')scrollThreadTo(root.querySelector('[aria-controls="videoTopicComments"]'));
   window.VideoCaptionBacktrack.focus($('topicCaption'));
  },!!s.nodeThree.deliverySent);
 }
 function review(){bridge.review();}
 function caption(main,label,callback){document.querySelectorAll('.topic-caption-guidance').forEach(n=>n.remove());$('topicCaption').textContent=main;const next=$('topicNext');next.textContent=label||'';next.hidden=!label;next.onclick=callback||null;}
 function labelBlock(label,text,cls='topic-source'){const box=e('section',cls);box.append(e('small','',label),e('p','',text));return box;}
 const thumbPath='M7 10H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3z M7 10l4-7a2 2 0 0 1 3 2l-1 5h5.5a2.5 2.5 0 0 1 2.4 3.1l-1.5 6A2.5 2.5 0 0 1 17 21H7';
 function topicIcon(path){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';}
 function reactionButtons(id){
  const row=e('div','topic-comment-reactions');
  row.setAttribute('role','group');
  row.setAttribute('aria-label','评论互动');
  row.dataset.topicReactionFor=id;
  const buttons=[];
  for(const [kind,label] of [['like','点赞'],['dislike','踩']]){
   const button=action('',()=>{
    const s=bridge.getState();
    if(s.stage!=='topic'||document.body.classList.contains('desk-paused'))return;
    const reactions={...s.nodeThree.reactions};
    if(reactions[id]===kind)delete reactions[id];
    else reactions[id]=kind;
    bridge.update({reactions});
    paint();
   },'topic-reaction');
   button.dataset.reaction=kind;
   button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+thumbPath+'"/></svg>';
   buttons.push({kind,label,button});
   row.append(button);
  }
  function paint(){
   const selected=bridge.getState().nodeThree.reactions?.[id];
   for(const {kind,label,button} of buttons){
    const pressed=selected===kind;
    button.setAttribute('aria-pressed',String(pressed));
    button.setAttribute('aria-label',label);
   }
  }
  paint();
  return row;
 }
 function mount(){if(root)return;root=e('section','topic-surface');root.id='topicSurface';root.setAttribute('aria-label','创作话题与制作衔接');$('deskView').querySelector('.scene-window').append(root);}
 function commentRow(author,initial,text,id){
  const row=e('article','video-thread-comment'),avatar=e('span','video-thread-avatar',initial),copy=e('div');
  avatar.setAttribute('aria-hidden','true');
  row.dataset.author=author;
  copy.append(e('b','',author),e('p','',text));
  if(id)copy.append(reactionButtons(id));
  row.append(avatar,copy);
  return row;
 }
 function showTopic(s){
  if(!s.nodeThree.noticeRead)bridge.update({noticeRead:true});
  const data=content.routes[s.route],phase=s.nodeThree.choice?'result':s.nodeThree.phase;
  document.body.dataset.topicPhase=phase;
  const reader=e('article','topic-reader video-hot-topic'),card=e('section','video-thread-card');
  const header=e('header','video-thread-header');
  const close=action('×',closeTopic,'video-thread-close');
  close.setAttribute('aria-label','关闭创作热议');
  card.setAttribute('role','dialog');card.setAttribute('aria-label','创作热议');
  card.addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();closeTopic();}});
  header.append(e('strong','','创作热议'),close);
  const body=e('div','video-thread-body'),post=e('article','video-thread-post'),copy=e('div');
  const first=e('p');first.append(e('span','video-thread-tags','#AI视频# #实拍#'),document.createTextNode(' '+content.entry.report));
  copy.append(e('strong','','匿名用户'),e('h2','',content.entry.title),first,e('p','',content.entry.prompt));
  post.append(e('span','video-thread-avatar video-thread-avatar--post','话'),copy);
  const actions=e('div','video-thread-actions'),comments=e('section','video-thread-comments');
  comments.id='videoTopicComments';comments.hidden=phase==='article';
  const toggle=action('',()=>{
   if(phase==='article'){discuss();return;}
   if(phase==='discussion'){bridge.update({phase:'article'});bridge.go('topic');root.querySelector('[aria-controls="videoTopicComments"]').focus({preventScroll:true});return;}
   comments.hidden=!comments.hidden;
   toggle.setAttribute('aria-expanded',String(!comments.hidden));
  },'video-thread-action');
  toggle.innerHTML=topicIcon('M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-5l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8 11h2m4 0h2')+' 评论';
  toggle.setAttribute('aria-controls',comments.id);
  toggle.setAttribute('aria-expanded',String(!comments.hidden));
  if(phase==='article')toggle.setAttribute('aria-describedby','topicCaption');
  const like=action('',()=>{bridge.update({postLiked:!bridge.getState().nodeThree.postLiked});paintLike();},'video-thread-action');
  function paintLike(){const liked=!!bridge.getState().nodeThree.postLiked;like.setAttribute('aria-pressed',String(liked));like.innerHTML=topicIcon(thumbPath)+(liked?' 已赞':' 赞');}
  paintLike();actions.append(toggle,like);
  const compose=e('div','video-thread-compose'),draft=e('textarea'),feed=e('div','video-thread-feed');
  draft.rows=1;draft.placeholder='写下你的评论，按回车发送';draft.setAttribute('aria-label',draft.placeholder);draft.setAttribute('enterkeyhint','send');
  const ownComments=Array.isArray(s.nodeThree.postComments)?s.nodeThree.postComments.filter(text=>typeof text==='string'):[];
  for(const text of ownComments)feed.append(commentRow('我','我',text));
  data.comments.forEach((text,i)=>feed.append(commentRow('用户0'+(i+1),String(i+1),text,'film-comment-'+i)));
  draft.addEventListener('keydown',event=>{
   if(event.key!=='Enter'||event.shiftKey||event.isComposing||event.keyCode===229)return;
   event.preventDefault();
   const text=draft.value.trim();if(!text)return;
   ownComments.unshift(text);
   bridge.update({postComments:ownComments});
   const comment=commentRow('我','我',text);
   comment.tabIndex=-1;
   feed.prepend(comment);
   draft.value='';
   comment.focus({preventScroll:true});
   comment.scrollIntoView({block:'nearest'});
  });
  compose.append(e('span','video-thread-avatar video-thread-avatar--self','我'),draft);
  comments.append(compose,e('h3','','评论'),feed);
  body.append(post,actions);
  if(phase==='article'){
   const preview=e('section','video-thread-comment-preview');
   preview.setAttribute('aria-label','评论预览');
   preview.append(commentRow('用户01','1',data.comments[0]));
   body.append(preview);
   caption(window.VideoCaptions.topicArticle,'展开评论 ›',discuss);
  }
  body.append(comments);
  if(phase==='discussion'){
   caption(window.VideoCaptions.topicDiscussion);
   const choices=e('div','choice-list route-options topic-choices');for(const key of ['A','B']){const b=action('',()=>choose(key),'choice-button');b.dataset.topicChoice=key;b.append(e('span','choice-key',key),e('span','choice-label',data.choices[key].text),e('span','choice-arrow','›'));choices.append(b);}$('topicChoices').append(choices);
  }else if(phase==='result'){
   const selected=data.choices[s.nodeThree.choice];
   const reply=labelBlock((s.nodeThree.choice==='A'?'用户02':'用户01')+' 回复了我',selected.reply,'topic-response-reply');
   reply.append(reactionButtons('film-reply-'+s.nodeThree.choice));
   const response=labelBlock('我',selected.response||selected.text,'topic-my-response');
   window.VideoSpeakerIcons.render(response.firstElementChild,'我');
   comments.append(response,reply);

   caption(window.VideoCaptions.topicResponse,'回到工作室 ›',()=>bridge.go('productionContinue'));
  }
  card.append(header,body);reader.append(card);root.append(reader);
 }
 function stopDeliveryTimer(){
  clearTimeout(deliveryTimer);
  deliveryTimer=null;
 }
 function scheduleDelivery(){
  if(deliveryPaused)return;
  deliveryStartedAt=performance.now();
  deliveryTimer=setTimeout(()=>{
   stopDeliveryTimer();
   const s=bridge.getState();
   if(s.stage!=='delivery'||!s.nodeThree.deliverySending||s.nodeThree.deliverySent)return;
   bridge.update({deliverySending:false,deliverySent:true});
   bridge.go('delivery');
   window.MessageSound?.playDeliverySent();
  },deliveryRemaining);
 }
 function setDeliveryPaused(paused){
  deliveryPaused=paused;
  root?.classList.toggle('delivery-paused',paused);
  if(paused&&deliveryTimer!=null){
   deliveryRemaining=Math.max(0,deliveryRemaining-(performance.now()-deliveryStartedAt));
   stopDeliveryTimer();
  }else if(!paused&&root?.querySelector('.delivery-mail.is-sending')){
   scheduleDelivery();
  }
 }
 function render(s){
  stopDeliveryTimer();
  mount();const active=['production','topic',...content.montage,'delivery'].includes(s.stage);
  root.hidden=!active;$('topicPanel').hidden=!active;$('topicChoices').replaceChildren();delete document.body.dataset.topicPhase;
  renderReadingSteps(s);
  if(!active){if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=null;currentStage=null;if(s.stage==='storyboardReview'){
   document.querySelector('[data-panel="storyboardReview"]>p').textContent=s.storyboardReturnStage==='delivery'?(s.nodeThree.deliverySent?'这是交付时保存的分镜版本。画面和引用的讲述，都留在这份记录中。':'这是当前准备交付的分镜。画面和讲述沿用本次保存的版本。'):s.storyboardReturnStage==='production'?'这些是前几天确认的关键分镜示例。老屋的几处物件和讲述，已经有了对应的画面安排。':'画面和讲述仍是上次确认的版本。带着刚读到的讨论，你重新看向这些取舍。';
   $('reviewProcessRecord').textContent='形成记录：'+content.processRecord(s);
   $('returnToDiscussion').textContent=s.storyboardReturnStage==='delivery'?(s.nodeThree.deliverySent?'返回交付记录 ›':'返回交付邮件 ›'):'返回讨论 ›';
  }return;}
  root.replaceChildren();root.dataset.mode=s.stage;
  if(s.stage==='production'){
   caption(window.VideoCaptions.topicEntry);
  }else if(s.stage==='topic')showTopic(s);
  else if(s.stage==='delivery'){
    const sent=s.nodeThree.deliverySent,card=e('article','delivery-mail');root.append(card);
    card.append(e('small','','工作室邮箱 · 第十四天 20:30'),e('h2','',sent?'已发送':'交付老屋纪念短片'));
    const meta=e('div','delivery-mail-meta');meta.append(e('p','','收件人　委托方'),e('p','','主题　　老屋纪念短片 · 交付版本'));card.append(meta);
    card.append(e('p','delivery-mail-copy','您好，老屋纪念短片已完成，交付版本随信附上。感谢您在制作期间提供的材料与确认。'));
    const attachment=e('div','delivery-attachment');attachment.append(e('span','delivery-file-icon','▤'),e('span','','老屋纪念短片 · 交付版本'),action(sent?'回看已交付的画面':'回看将要交付的画面',review,'delivery-preview'));card.append(attachment);
    const envelope=e('div','delivery-envelope');envelope.setAttribute('aria-hidden','true');envelope.innerHTML='<svg viewBox="0 0 100 72" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="10" width="84" height="54" rx="6"/><path d="m10 14 40 30 40-30M10 62l27-24m53 24L63 38"/></svg>';card.append(envelope);
    if(sent){const status=e('div','delivery-sent');status.setAttribute('role','status');status.append(e('span','','✓ 邮件已发送'));card.append(status);caption('第十四天20:30，交付邮件已发送。第二天上午，委托方又发来了一条消息。','查看次日消息 ›',()=>window.VIDEO_NODE_FOUR.go('feedback'));}
    else{
     const sending=!!s.nodeThree.deliverySending;
     const send=action('发送交付邮件',()=>{
      bridge.update({deliverySending:true});
      render(bridge.getState());
     },'delivery-send');
     send.disabled=sending;
     const actions=e('footer','delivery-actions');actions.append(send);card.append(actions);
     if(sending){
      card.classList.add('is-sending');
      caption('确认过的画面与声音，随这封邮件一起送到委托方手中。');
      deliveryRemaining=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1250;
      scheduleDelivery();
     }else{
      caption('第十四天晚上，你完成最后核对，把交付版本附在邮件中。距离22:00的截止时间，还有一个半小时。');
     }
    }
  }else{
   const copies={productionContinue:s.route==='onsite'?'搬家前，你完成正式采集，回到工作室整理画面与声音。':'你继续依据已确认的委托材料制作画面，整理声音与字幕。',productionMidday:'第十天，老人搬离老屋。你继续整理已经取得的材料。',productionAfternoon:'你调整镜头衔接，逐一检查画面和字幕。',deliveryPreparation:'交付前，你最后检查了一遍影片。'};
   root.hidden=true;caption(copies[s.stage],'直接查看交付 ›',()=>bridge.go('delivery'));
  }
  if(['production','topic'].includes(s.stage))dock(s);
  if(currentStage!==s.stage){currentStage=s.stage;elapsed=0;last=performance.now();}
  if(content.montage.includes(s.stage)&&!frameRequest)frameRequest=requestAnimationFrame(advance);
  if(!content.montage.includes(s.stage)&&frameRequest){cancelAnimationFrame(frameRequest);frameRequest=null;}
 }
 function advance(now){frameRequest=null;const s=bridge.getState(),index=content.montage.indexOf(s.stage);if(index<0)return;
  const paused=document.hidden||document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused')||document.body.classList.contains('materials-open');
  elapsed+=paused?0:Math.min(100,Math.max(0,now-last));last=now;
  if(elapsed>=3800){bridge.go(content.montage[index+1]||'delivery');return;}
  frameRequest=requestAnimationFrame(advance);
 }
 $('returnToDiscussion').onclick=()=>bridge.returnReview();
 window.VideoNodeThree={render,setDeliveryPaused};
})();

;
// ending-content.js
(() => {
 'use strict';
 const names=['制作路线','分镜起步','讨论关注'];
 const balconyImages={
  'ai-room':'你从屋里望向阳台，把椅子留在老屋的空间里。',
  'ai-window':'你把椅子和窗外的光留在同一镜里。',
  'ai-chair':'你把最后一镜靠近空椅，留下椅背、座面与窗光。',
  'onsite-medium':'你留下了完整椅子和窗边的空间。',
  'onsite-close':'你靠近椅背，让旁边的局部磨痕进入画面。'
 };
 const brief=text=>(String(text||'').match(/[^。！？!?]+[。！？!?]?/g)||[]).slice(0,2).join('').trim();
 function passage(text,tool='',...actions){return {text,tool,actions};}
 function build(s){
  const two=s.nodeTwo||{},three=s.nodeThree||{},four=s.nodeFour||{};
  const frames=window.VideoRecords.frames(s),ai=s.route==='ai',validRoute=['ai','onsite'].includes(s.route);
  const balcony=frames.find(f=>f.id==='wear'),lastFrame=balcony||frames.at(-1),space=frames.find(f=>f.id==='space');
  const topic=window.VideoNodeThreeContent.routes[s.route]?.choices[three.choice];
  const decisions=(Array.isArray(s.mascotMotion?.events)?s.mascotMotion.events:[])
   .filter(e=>e?.kind==='balcony-decision'&&e.title&&['self','delegated'].includes(e.method))
   .filter((e,i,list)=>!i||e.method!==list[i-1].method||e.variant!==list[i-1].variant);
  const decisionNotes=decisions.map(e=>'阳台这一镜，你'+(e.method==='delegated'?'交给 AI 代选了':'亲自确认了')+'「'+e.title+'」。');
  const shotNames={bottle:'空瓶',marks:'刻线'};
  const orderHistory=(Array.isArray(two.orderHistory)?two.orderHistory:[]).filter(e=>shotNames[e?.first]&&['self','delegated'].includes(e.method));
  const orderLine=entry=>'中段镜头，你'+(entry.method==='delegated'?'沿用 AI 的顺序':'亲自确认了顺序')+'，先看'+shotNames[entry.first]+'，再切到'+shotNames[entry.first==='bottle'?'marks':'bottle']+'。';
  const latest=decisions.at(-1),selection=two.balconySelection;
  const choiceFrame=two.personalIdea?.confirmed?frames.find(f=>f.id===two.personalIdea.material):balcony;
  const observed=s.exploration?.details||{};
  const fullReply=four.choice&&four.replyShown!==false?String(four.replyText||''):'';
  const replySummary=fullReply?'委托方说：“'+brief(fullReply)+'”':four.choice?'你的回应已经发送。完整对话可以返回客户聊天查看。':'本轮没有保存客户回应。';
  const sourcePhoto=validRoute&&space?{frame:{...space,crop:[0,0,1672,940],title:'老屋全景'},caption:ai?'委托照片 · 老屋全景':'现场记录 · 老屋全景'}:null;
  const imageLine=balcony&&balconyImages[balcony.balconyVariant]?balconyImages[balcony.balconyVariant]:
   lastFrame?'你最后留下了「'+lastFrame.title+'」这张画面。':'本轮没有保存可回看的交付画面。';
  const focusSummary=four.responseVersion==='remembered-scene-v3'&&four.choice==='A'?'你问起妈妈最想再看到的往日画面。':
   brief(window.VideoNodeFourContent.responseSummary(s));
  const fieldDetail=observed.flowers?'你问过刻线旁的贴纸，听到了小时候得奖励的故事。':
   observed.date?'你读到了瓶身的日期，把当时还不知道来历的细节记了下来。':'物件的细节和老人当场的讲述，一起进入了你的材料。';
  const idea=two.personalIdea?.confirmed?two.personalIdea.title:'';
  const start=two.choice==='A'?'你让 AI 先把材料排成分镜草案。':
   two.choice==='B'?(idea?'你先选定「'+idea+'」的取景，再请 AI 整理分镜。':'你先从细节联想画面，再请 AI 整理分镜。'):'本轮没有保存分镜起步方式。';
  const candidate=latest||selection;
  const candidateVariant=latest?.variant||selection?.id;
  const decision=candidateVariant&&balcony?.balconyVariant&&candidateVariant!==balcony.balconyVariant?null:candidate;
  const action=decision?.title?(decision.method==='delegated'?'交给 AI 代选':'亲自确认')+'了「'+decision.title+'」':'';
  const balconyLine=action?'阳台这一镜，你'+action+'。':'';
  const composed=three.choice==='A'?'让讲述中的过去成为画面':'从眼前的细节出发';
  const focusKey=four.choice==='A'?'最想再看到的往日画面':'日常回忆';
  const routeCopy=!validRoute?'本轮没有保存制作路线。':ai?
   '你以委托照片和远程回复了解老屋，再借助 AI 完成呈现。你通过照片和讲述认识这个空间，从其中的细节展开联想，逐步形成自己的创作思路。':
   '你到现场观察物件、听取讲述，再选择实拍的内容。对老屋的理解在具体接触中逐步形成，观察到的细节也成为构思的起点。';
  const personallyConfirmed=decision?.method==='self',delegated=decision?.method==='delegated';
  const reclaimed=personallyConfirmed&&decisions.some(e=>e.method==='delegated');
  const operation=reclaimed?'阳台取景曾交由 AI 代选，随后你重新介入并亲自确认了采用的版本。':
   personallyConfirmed?'阳台的取景由你亲自确认，进一步确定了这一镜的表达重点。':
   delegated?'阳台的取景交由 AI 从备选版本中代选，这一环节沿用了工具给出的决定。':'';
  const startCopy=two.choice==='A'?'你让 AI 先整理分镜草案，把零散内容组织成可继续推进的方案。这一步借助工具建立初稿。':
   two.choice==='B'?'你先从自己注意到的细节展开联想，再借助 AI 整理分镜。表达先有了个人构思的起点，工具随后帮助你把想法组织得更清楚。':'本轮没有保存分镜起步方式。';
  const trace=[
   {title:names[0],photo:sourcePhoto,copy:!validRoute?passage('本轮没有保存制作路线。'):
    passage(routeCopy,ai?'AI 完成呈现':'',ai?'委托照片和远程回复':'到现场观察物件、听取讲述')},
   {title:names[1],photo:choiceFrame?{frame:choiceFrame,caption:'分镜取景 · '+choiceFrame.title}:null,
    copy:passage(startCopy+(orderHistory.length?orderLine(orderHistory.at(-1)):'')+operation,two.choice==='A'?'AI 先整理分镜草案':two.choice==='B'?'AI 整理分镜':'',
     two.choice==='B'?'从自己注意到的细节展开联想':'',personallyConfirmed?'亲自确认':delegated?'AI 从备选版本中代选':'')},
   {title:names[2],copy:topic?passage(three.choice==='A'?'你更关注根据讲述展开想象，让未被影像记录的经历获得表达。':'你更关注从眼前的细节展开联想，让具体的生活线索串起记忆。','',three.choice==='A'?'根据讲述展开想象':'从眼前的细节展开联想'):passage('本轮没有保存讨论中的选择。')}
  ];
  const openings={ai:{A:'你借助 AI 整理分镜',B:'你从委托资料中注意到的细节开始构思，再借助 AI 整理分镜'},onsite:{A:'你先通过现场观察和讲述获取内容，再借助 AI 整理分镜',B:'你从现场观察到的细节开始构思，再借助 AI 整理分镜'}};
  const opening=openings[s.route]?.[two.choice];
  const step=reclaimed?'，取景曾交由 AI 代选，随后由你重新确认。':personallyConfirmed?'，再亲自确定取景。':delegated?'，关键取景由 AI 从备选版本中代选。':'。';
  const features={
   'ai-room':'这个选择保留了物件与周围空间的联系，也让表达更关注细节所处的日常情境。',
   'ai-window':'这个选择保留了物件与周围空间的联系，也让表达更关注细节所处的日常情境。',
   'onsite-medium':'这个选择保留了物件与周围空间的联系，也让表达更关注细节所处的日常情境。',
   'ai-chair':'这一取景更集中于物件本身，强调形态与局部细节。',
   'onsite-close':'这一取景更集中于局部磨痕，强调物件与日常使用留下的痕迹。'
  };
  const feature=features[balcony?.balconyVariant]||'';
  const division=personallyConfirmed?(two.choice==='A'?'工具帮助你梳理思路，你再决定哪些值得保留、怎样组织表达。':two.choice==='B'?'你先形成构思，再借助工具整理，并通过亲自确认取景延续表达方向。':''):
   delegated?'这一过程中，工具参与了分镜整理，也承担了关键取景的选择。':'';
  const core=opening?opening+step+feature+division:'本轮记录不足，暂时无法回看完整的创作过程。';
  const aligned=four.choice===three.choice&&!!four.sentText&&four.responseVersion==='remembered-scene-v3';
  const reflection=three.choice==='A'?
   (aligned?'你在讨论和追问中，都更关注尚未留下影像的往日经历。':'你在讨论中更关注通过想象表达未被记录的经历。')+'这可能意味着，面对不完整的信息，你更愿意尝试建立一种具体情境，借此展开联想、理解其中的经历。':
   three.choice==='B'?(aligned?'你在讨论和追问中都关注具体细节与日常记忆。':'你在讨论中更关注具体细节与日常记忆。')+'这可能意味着，面对尚不了解的事情，你更愿意从已有线索出发，通过观察和追问逐步形成理解，让判断与实际经历保持联系。':'';
  const overview={title:'这一次，你怎样完成创作？',photo:lastFrame?{frame:lastFrame,caption:'实际交付画面 · '+lastFrame.title}:null,messages:[(lastFrame?'':'本轮没有保存可回看的交付画面。')+core,reflection].filter(Boolean)};
  return {frames,warning:window.VideoRecords.warning(s),trace,overview,decisionNotes,orderNotes:orderHistory.map(orderLine),edits:Array.isArray(two.edits)?two.edits:[]};
 }
 window.VideoEndingContent={build,names};
})();

;
// ../../公共资料/首页视觉/ending-garden-tools.js
window.EndingGardenTools = (frame, channel, { restart, home }) => {
  const overlay = document.createElement('div');
  overlay.className = 'centered-scene-frame garden-frame garden-overlay';
  const actorSlot = document.createElement('div');
  actorSlot.className = 'garden-actor-slot garden-inherited-mascot';
  const status = document.createElement('p');
  status.className = 'garden-opening-status';
  status.setAttribute('role','status');
  status.textContent = '正在打开建议…';
  const nav = document.createElement('nav');
  nav.className = 'home-functions garden-functions';
  nav.setAttribute('aria-label', '尾页功能');
  const sound = window.MessageSound;
  const volume = sound?.volume() ?? 100;
  nav.innerHTML = `
    <button type="button" data-message-sound aria-pressed="${Boolean(sound?.enabled())}" aria-label="背景音乐和提示音"></button>
    <details class="scene-volume" data-scene-volume><summary aria-label="调节音量">音量</summary><label class="scene-volume-panel"><span>总音量 <output data-volume-value>${volume}%</output></span><input type="range" min="0" max="100" step="1" value="${volume}" data-master-volume aria-label="总音量"></label></details>
    <button type="button" data-garden-action="pause" aria-pressed="false">暂停动效</button>
    <button type="button" data-garden-action="replay">重播</button>
    <button type="button" data-garden-action="all">直接看完</button>
    <button type="button" data-garden-action="back">返回回顾</button>
    <button type="button" data-garden-action="restart">重新开始</button>
    <button type="button" data-garden-action="home">返回入口</button>`;
  overlay.append(actorSlot, nav, status);

  const soundButton = nav.querySelector('[data-message-sound]');
  const setSoundLabel = () => {
    soundButton.textContent = soundButton.getAttribute('aria-pressed') === 'true' ? '声音开' : '声音关';
  };
  new MutationObserver(setSoundLabel).observe(soundButton, {attributeFilter: ['aria-pressed']});
  setSoundLabel();

  const pause = nav.querySelector('[data-garden-action="pause"]');
  function setPaused(paused) {
    overlay.dataset.paused = String(paused);
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? '继续动效' : '暂停动效';
  }
  nav.addEventListener('click', event => {
    const action = event.target.closest('[data-garden-action]')?.dataset.gardenAction;
    if (!action) return;
    if (action === 'restart') return restart();
    if (action === 'home') return home();
    if (action === 'back' && frame.parentElement.dataset.ready === 'false') return frame.parentElement.dispatchEvent(new Event('garden-cancel'));
    frame.contentWindow?.postMessage({channel, type: 'control', action}, location.protocol === 'file:' ? '*' : location.origin);
  });
  function setSpeech(amount) {
    actorSlot.style.setProperty('--garden-speech', String(amount));
  }
  function setCurtain(phase) {
    overlay.dataset.curtainPhase=phase;
    if (phase === 'closing' || phase === 'closed') setSpeech(0);
  }
  function setReady(ready) {
    frame.parentElement.dataset.ready=String(ready);
    frame.setAttribute('aria-hidden',String(!ready));
  }
  return {overlay, actorSlot, setPaused, setSpeech, setCurtain, setReady, home};
};

{
  const warmed = new Map();
  window.EndingGardenTools.warm = source => {
    const root = new URL('assets/images/ui/ending-garden/', new URL(source, location.href));
    for (const name of ['background-web-v1.webp','actor-web-v1.webp']) {
      const url = new URL(name,root).href;
      if (warmed.has(url)) continue;
      const image = new Image();
      image.fetchPriority = 'low';
      image.onerror = () => warmed.delete(url);
      image.src = url;
      warmed.set(url,image);
    }
  };
}

;
// ending-advice.js
(() => {
  'use strict';

  const groups = {
    organize: {
      id: 'video-organize-v1',
      messages: [
        '整理资料、安排日程时，可以把时间、预算和重点事项告诉 AI，请它归纳清单或计划，再根据实际情况确认和调整。',
        '把工具利用起来，你的效率也能大大提高。减少重复事务的消耗，也能把更多精力留给真正需要自己思考和参与的事情。'
      ]
    },
    describe: {
      id: 'video-describe-v1',
      messages: [
        '向 AI 说明自己的情况、尝试和困难，也可以补充照片、截图或实例，指出希望它重点关注的部分。',
        '把需求告诉 AI 之前，也给自己一点观察和思考的时间。先听听自己的想法，再去看工具会给出怎样的回答。'
      ]
    },
    tryIdea: {
      id: 'video-try-idea-v1',
      messages: [
        '有想法却不知道怎样开始时，可以请 AI 根据现有条件提供几种具体方案，帮助你看清不同做法。',
        '正式投入之前，先选一个小部分试做，再根据效果调整；涉及尺寸、费用或材料的内容，需要另行核实。',
        '有了工具的帮助，那些曾经觉得难以实现的想法，也可以离你更近一点。'
      ]
    },
    budget: {
      id: 'video-budget-v1',
      messages: [
        '制作 AI 视频前，可以先明确镜头内容、人物动作和预期效果，选择一个短镜头测试，再决定是否继续制作。',
        '反复生成会消耗时间，也可能产生费用。可以提前设定尝试次数和预算，每次根据具体问题调整要求，减少只靠“抽卡”碰运气。',
        'AI 视频背后，也有反复尝试、筛选和修改的付出。工具让一些想法更容易实现，但一段满意的画面，依然需要创作者花心思去完成。'
      ]
    }
  };

  function resolve(state) {
    const two = state?.nodeTwo;
    const order = two?.orderDecision?.method;
    const balcony = two?.balconySelection?.method;

    if (order === 'delegated' || balcony === 'delegated') return groups.describe;
    if (two?.choice === 'B' && two.personalIdea?.confirmed === true && balcony === 'self') return groups.tryIdea;
    if (state?.route === 'ai' && two?.choice === 'A' && order === 'self' && balcony === 'self') return groups.budget;
    return groups.organize;
  }

  window.VideoEndingAdvice = { resolve };
})();

;
// ending.js
(() => {
 'use strict';
 const E=window.VideoEndingContent;
 let root,dialog,garden,gardenTools,lastState,lastTab;
 const $=s=>root.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const btn=(label,fn,cls='ve-link')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
 function ui(s){const u=s.nodeFour.endingRead||{};return {tab:u.tab==='overview'?'overview':'trace',trace:Number.isInteger(u.trace)&&u.trace>=0&&u.trace<E.names.length?u.trace:null};}
 function change(patch,options){const api=window.VIDEO_NODE_FOUR,s=api.getState();api.update({endingRead:{...s.nodeFour.endingRead,...ui(s),...patch}});draw(api.getState(),options);}
 function frameImage(frame){
  if(!frame.image)return el('p','ve-empty','这张分镜没有保存图像。');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',window.VideoRecords.crop(frame).join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',frame.title||'已保存分镜');
  for(const href of [frame.image,frame.clues].filter(Boolean)){const n=document.createElementNS(ns,'image');n.setAttribute('href',href);n.setAttribute('width','1672');n.setAttribute('height','940');svg.append(n);}return svg;
 }
 function closeDialog(){dialog.close();}
 function openDialog(title,content,trigger){
  dialog.replaceChildren();const head=el('header','ve-modal-head');head.append(el('h2','',title),btn('关闭',closeDialog));dialog.append(head,content);dialog.onclose=()=>{if(trigger?.isConnected)trigger.focus({preventScroll:true});};dialog.showModal();
 }
 function attributedLine(frame,cls=''){const line=window.VideoSpeakerIcons.render(el('p',cls),frame.speaker||'声音／字幕');line.append('：'+frame.line);return line;}
 function showFrame(event,f){const body=el('div','ve-frame-detail');body.append(frameImage(f));if(f.picture)body.append(el('p','',f.picture));if(f.line)body.append(attributedLine(f));if(f.source)body.append(el('small','','来源：'+f.source));openDialog(f.title||'交付分镜',body,event.currentTarget);}
 function showRecords(){
  const s=lastState,data=E.build(s),body=el('div','ve-records');if(data.warning)body.append(el('p','ve-record-warning',data.warning));
  body.classList.add('ve-delivery-records');const gallery=el('div','ve-delivery-gallery');body.append(gallery);
  const audit=el('details','ve-delivery-audit');audit.append(el('summary','','查看制作与确认记录'));const logs=el('div','');audit.append(logs);
  const section=(title,text)=>{const n=el('section','');n.append(el('h3','',title),el('p','',text));logs.append(n);};
  data.frames.forEach(f=>{const card=el('article','ve-delivery-card');card.dataset.frameId=f.id;card.append(frameImage(f),el('h3','',f.title||'交付分镜'));if(f.line)card.append(attributedLine(f,'ve-delivery-line'));const details=el('details','ve-delivery-source');details.append(el('summary','','画面说明与来源'));if(f.picture)details.append(el('p','',f.picture));if(f.source)details.append(el('p','','来源：'+f.source));if(f.limit)details.append(el('p','',f.limit));card.append(details);gallery.append(card);});
  if(!data.frames.length)section('交付分镜','本轮没有保存的交付分镜。');
  (window.PerceptionJourney?.describe(s.perceptionJourney)||[]).forEach(text=>section('可选确认记录',text));
  if(data.orderNotes.length)section('中段顺序取舍',data.orderNotes.join('\n'));
  if(data.decisionNotes.length)section('阳台取景经过',data.decisionNotes.join('\n'));
  section('实际额外修改',data.edits.length?data.edits.map(x=>typeof x==='string'?x:x?.note||x?.text||JSON.stringify(x)).join('\n'):'本轮没有记录额外修改。');
  if(s.nodeTwo.process?.length)section('分镜形成过程 · 剧情记录',s.nodeTwo.process.map(p=>p.title).filter(Boolean).join(' → '));
  if(s.nodeFour.choice)section('交付后 · 已发送回应',s.nodeFour.sentText||'本轮记录了回应选择，但未保存发送正文。');
  if(s.nodeFour.replyText)section('交付后 · 对方回复',s.nodeFour.replyText);
  section('记录阶段','分镜与材料取舍属于交付版本。客户补充的记忆和新家近况发生在交付之后，不改写此前的版本；新家椅子也不据此认定为老屋的同一把椅子。');
  body.append(audit);openDialog('交付版本 · 图文回看',body,$('.ve-record-button'));
 }
 function openGarden(){
  const entry=$('.ve-garden-entry');
  if(!garden){
   garden=el('dialog','ve-garden garden-viewport');
   garden.setAttribute('aria-label','《留痕》尾页');
   const frame=el('iframe','ve-garden-frame');
   frame.title='《留痕》花田尾页';
   const tools=gardenTools=EndingGardenTools(frame,'video-ending-garden',{
    restart:()=>document.getElementById('restart').click(),
    home:()=>document.getElementById('home').click()
   });
   garden.append(frame,tools.overlay);
   garden.addEventListener('garden-cancel',()=>garden.close());
   addEventListener('message',event=>{
    if(!garden.open||event.source!==frame.contentWindow||event.data?.channel!=='video-ending-garden')return;
    if(location.protocol!=='file:'&&event.origin!==location.origin)return;
    if(event.data.type==='curtain')tools.setCurtain(event.data.phase);
    if(event.data.type==='speech')tools.setSpeech(event.data.amount);
    if(event.data.type==='home')tools.home();
    if(event.data.type==='back')garden.close();
    if(event.data.type==='presented'){tools.setReady(true);frame.focus({preventScroll:true});}
    if(event.data.type==='progress')tools.setPaused(Boolean(event.data.progress?.paused));
    if(event.data.type==='ready'){
     const motion=lastState.mascotMotion;
     const showFreshActor=!motion||motion.state==='smile'&&!motion.motion;
     const mascot=$('.ve-mascot');
     const advice=window.VideoEndingAdvice?.resolve(lastState)??{id:'video-farewell',messages:['谢谢你，陪我把这段故事走完。']};
     if(!showFreshActor&&mascot)tools.actorSlot.append(mascot);
     frame.contentWindow.postMessage({
      channel:'video-ending-garden',
      type:'init',
      advice:{...advice,showFreshActor}
     },location.protocol==='file:'?'*':location.origin);

    }
   });
   garden.addEventListener('close',()=>{
    if(garden.open)return;
    frame.src='about:blank';
    const mascot=garden.querySelector('.ve-mascot');
    if(mascot)root.append(mascot);
    if(!root.hidden)entry.focus({preventScroll:true});
   });
   document.body.append(garden);
  }
  gardenTools.setReady(false);
  garden.showModal();
  garden.querySelector('iframe').src='../../文本线/02网页/ending-garden.html?line=video&v=20261208-responsive';
 }
 function mount(){
  if(root)return;
  root=el('section','ve-ending');root.id='videoEnding';root.setAttribute('aria-label','视频线结局回顾');root.hidden=true;
  root.innerHTML=`<div class="ve-stage"><aside class="ve-left"><button type="button" class="ve-camera" aria-label="查看我的分镜"><svg viewBox="0 0 220 105" aria-hidden="true"><defs><linearGradient id="veCamera" x2="0.3" y2="1"><stop stop-color="#d5dce9"/><stop offset="1" stop-color="#8993af"/></linearGradient></defs><rect x="25" y="27" width="112" height="63" rx="12" fill="url(#veCamera)" stroke="#8c94ad"/><rect x="43" y="20" width="50" height="10" rx="5" fill="#a0a8bd"/><path d="M25 48Q4 45 13 91" fill="none" stroke="#8d94af" stroke-width="5"/><rect x="130" y="34" width="76" height="55" rx="5" fill="#929db8" stroke="#7f8aa8"/><rect x="137" y="41" width="62" height="40" rx="2" fill="#e0e0f4"/><circle cx="41" cy="42" r="5" fill="#818ba7"/><path d="M56 43h52M56 50h35" stroke="#bec6d8" stroke-width="2"/></svg><span>我的分镜 ↗</span></button><nav class="ve-film" aria-label="选择轨迹"></nav></aside>
   <article class="ve-folder">
    <nav class="ve-tabs" aria-label="回顾内容"></nav>
    <div class="ve-paper">
     <aside class="ve-notice" aria-labelledby="veNoticeTitle">
      <h2 id="veNoticeTitle">关于这份回望</h2>
      <p>下面的内容，是对你这一次选择轨迹的解读。<strong>它不代表对你的性格或 AI 依赖程度作出判断。</strong> 这里回看工具如何参与这次创作，以及你如何根据材料和自己的观察作出选择。</p>
     </aside>
     <h2 id="veReadingTitle" tabindex="-1"></h2>
     <p class="ve-record-warning" role="status" hidden></p>
     <div class="ve-bubbles" role="region" aria-labelledby="veReadingTitle" tabindex="0"></div>
     <div class="ve-page-turn">
      <button class="ve-turn-button ve-next-overview" type="button">继续看创作回望 <span aria-hidden="true">↗</span></button>
      <button class="ve-turn-button ve-garden-entry" type="button" aria-haspopup="dialog" aria-label="翻到视频线尾页" hidden>听它再说几句 <span aria-hidden="true">↗</span></button>
     </div>
    </div>
   </article></div>
   <footer class="ve-footer"><button type="button" class="ve-link ve-back">返回客户聊天</button><button type="button" class="ve-link ve-record-button">查看本次记录 ↗</button><button type="button" class="ve-link ve-materials">回看探索记录 ↗</button><button type="button" class="ve-link ve-restart">重新体验 ↗</button></footer><img class="ve-mascot" src="assets/ending/mascot.png" loading="lazy" alt="陪你回看创作的吉祥物">`;
  document.querySelector('main').append(root);dialog=el('dialog','ve-modal');dialog.setAttribute('aria-label','结局详细记录');document.body.append(dialog);
  $('.ve-garden-entry').onclick=openGarden;
  $('.ve-next-overview').onclick=()=>{
   change({tab:'overview',trace:null});
   $('[data-ve-focus="tab-overview"]').focus({preventScroll:true});
  };
  $('.ve-camera').onclick=()=>window.VIDEO_NODE_FOUR.review();$('.ve-back').onclick=()=>{window.VIDEO_NODE_FOUR.update({view:'chat'});window.VIDEO_NODE_FOUR.go('feedback');};$('.ve-materials').onclick=()=>document.getElementById('materialsToggle').click();$('.ve-restart').onclick=()=>document.getElementById('restart').click();$('.ve-record-button').onclick=showRecords;
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 }
 function highlighted({text,tool,actions=[]}){
  const p=el('p','');
  const keys=[{text:tool,tag:'strong'},...actions.map(text=>({text,tag:'em'}))]
   .filter(key=>key.text).map(key=>({...key,index:text.indexOf(key.text)}))
   .filter(key=>key.index>=0).sort((a,b)=>a.index-b.index);
  let end=0;
  for(const key of keys){
   if(key.index<end)continue;
   p.append(text.slice(end,key.index),el(key.tag,'',key.text));
   end=key.index+key.text.length;
  }
  p.append(text.slice(end));
  return p;
 }
 function photo(illustration){
  const figure=el('figure','ve-inline-photo'),picture=btn('',event=>showFrame(event,illustration.frame),'ve-photo-open');
  picture.setAttribute('aria-label','放大查看'+illustration.caption);
  picture.append(frameImage(illustration.frame));
  figure.append(picture,el('figcaption','',illustration.caption));
  return figure;
 }
 function draw(s,{reveal=false,locate=null}={}){
  const focused=document.activeElement?.dataset?.veFocus;
  lastState=s;
  const data=E.build(s),u=ui(s);
  const isTrace=u.tab==='trace';
  const tabs=$('.ve-tabs');
  tabs.replaceChildren();
  for(const [id,title] of [['trace','选择轨迹'],['overview','创作回望']]){
   const b=btn(title,()=>{if(ui(lastState).tab!==id)change({tab:id,trace:null},{reveal:id==='trace'});},'ve-tab');
   b.dataset.veFocus='tab-'+id;
   b.setAttribute('aria-current',String(u.tab===id));
   tabs.append(b);
  }
  $('.ve-next-overview').hidden=!isTrace;
  $('.ve-garden-entry').hidden=isTrace;
  const film=$('.ve-film');
  film.replaceChildren();
  E.names.forEach((name,i)=>{
   const b=btn(name,()=>change({tab:'trace',trace:i},{locate:i}),'ve-film-frame');
   b.dataset.veFocus='trace-'+i;
   b.setAttribute('aria-current',String(isTrace&&u.trace===i));
   film.append(b);
  });
  $('#veReadingTitle').textContent=isTrace?'这次创作，你怎样作出选择？':data.overview.title;
  const warning=$('.ve-record-warning');
  warning.textContent=data.warning;
  warning.hidden=!data.warning;
  const reading=$('.ve-bubbles'),scroll=lastTab===u.tab?reading.scrollTop:0;
  lastTab=u.tab;
  reading.classList.toggle('ve-trace',isTrace);
  reading.replaceChildren();
  if(isTrace){
   data.trace.forEach((item,i)=>{
    const entry=el('section',item.photo?'ve-trace-entry has-photo':'ve-trace-entry');
    entry.id='veTrace-'+i;
    if(reveal){entry.classList.add('ve-reveal');entry.style.setProperty('--ve-delay',i*650+'ms');}
    const bubble=el('div','ve-bubble');
    bubble.classList.toggle('is-selected',u.trace===i);
    bubble.style.setProperty('--ve-bubble-width',Math.min(96,57+item.copy.text.length*.35)+'%');
    bubble.append(el('h3','',item.title),highlighted(item.copy));
    entry.append(bubble);
    if(item.photo)entry.append(photo(item.photo));
    reading.append(entry);
   });
  }else{
   const overview=el('div',data.overview.photo?'ve-overview has-photo':'ve-overview');
   const messages=el('div','ve-overview-messages');
   messages.append(...data.overview.messages.filter(Boolean).map(text=>{
    const bubble=el('div','ve-bubble');
    bubble.append(el('p','',text));
    return bubble;
   }));
   overview.append(messages);
   if(data.overview.photo)overview.append(photo(data.overview.photo));
   reading.append(overview);
  }
  reading.scrollTop=scroll;
  if(locate!==null){
   const target=$('#veTrace-'+locate);
   reading.scrollTop+=target.getBoundingClientRect().top-reading.getBoundingClientRect().top-5;
  }
  if(focused){[...root.querySelectorAll('[data-ve-focus]')].find(b=>b.dataset.veFocus===focused)?.focus({preventScroll:true});}
 }
 function render(s){
  mount();
  const entering=root.hidden;
  root.hidden=s.stage!=='ending';
  if(!root.hidden)EndingGardenTools.warm('../../文本线/02网页/ending-garden.html');
  if(root.hidden){if(dialog.open)dialog.close();if(garden?.open)garden.close();return;}
  const reading=ui(s);
  draw(s,{reveal:entering&&reading.tab==='trace'&&reading.trace===null});
 }
 window.VideoEnding={render};
})();

;
// node-four.js
(() => {
 'use strict';
 const api=window.VIDEO_NODE_FOUR,C=window.VideoNodeFourContent;
 let root,chat,scrollTimer,replyTimer;
 let replyPaused=false;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const button=(label,fn,cls='n4-link')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
 function update(patch, timedReply=false){
  const before=api.getState().nodeFour;
  if(patch.view==='chat'&&!before.noticeRead)window.VideoMascotMotion?.attention('feedback-open');
  if(patch.revealed===2&&before.revealed===1)window.VideoMascotMotion?.attention('feedback-memory');
  api.update(patch);
  const state=api.getState(),after=state.nodeFour;
  const audible=state.stage==='feedback'&&after.view==='chat'&&!document.body.classList.contains('desk-paused');
  if(audible&&!before.choice&&after.choice)window.MessageSound?.playCustomerSend();
  else if(audible&&(timedReply||(!before.noticeRead&&after.noticeRead)||after.revealed>before.revealed||(!before.disclosureRead&&after.disclosureRead)))window.MessageSound?.play();
  render(state);
  if(!audible)return;
  if(!before.choice&&after.choice){
   window.MascotInteraction?.confirm('wink');
  }
 }
 function view(mode){if(chat)api.update({scroll:chat.scrollTop});update({view:mode});}
 function renderReadingSteps(s,count){
  const n=s.nodeFour,panel=document.getElementById('feedbackPanel');
  const labels=['客户消息入口',...Array.from({length:count},(_,i)=>'第'+(i+1)+'段客户消息')];
  window.VideoCaptionBacktrack?.paint(panel,labels,n.view==='desktop'?0:Math.min(count,n.revealed),index=>{
   if(api.getState().stage!=='feedback'||api.getState().nodeFour.choice)return;
   update({view:index===0?'desktop':'chat',revealed:Math.max(1,index),draft:null,scroll:1e7});
   window.VideoCaptionBacktrack.focus(document.getElementById('feedbackCaption'));
  },!!n.choice);
 }
 function image(src,alt,cls){const n=el('img',cls);n.src=src;n.alt=alt;return n;}
 function frameImage(frame){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',window.VideoRecords.crop(frame).join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label','已交付分镜：'+frame.title);for(const href of [frame.image,frame.clues].filter(Boolean)){const n=document.createElementNS(ns,'image');n.setAttribute('href',href);n.setAttribute('width','1672');n.setAttribute('height','940');svg.append(n);}return svg;}
 function row(text,self=false){const r=el('div','n4-message'+(self?' is-self':'')),avatar=el('span','n4-avatar'),bubble=el('div','n4-bubble');avatar.setAttribute('aria-hidden','true');r.setAttribute('aria-label',self?'我发送的消息':'委托方发来的消息');r.append(avatar,bubble);if(text)bubble.append(el('p','',text));return r;}
 function voiceRow(text){
  const item=row(),bubble=item.lastChild;
  const player=el('audio','n4-voice-player');
  player.src='assets/audio/customer-disclosure-voice-v03.mp3';
  player.controls=true;
  player.preload='metadata';
  player.volume=(window.MessageSound?.volume()??100)/100;
  player.setAttribute('aria-label','播放委托方的语音消息');
  const transcript=el('details','n4-voice-transcript');
  transcript.append(el('summary','','查看文字'),el('p','',text));
  bubble.append(player,transcript);
  return item;
 }
 function mount(){if(root)return;root=el('section','n4-surface');root.id='nodeFourSurface';root.setAttribute('aria-label','交付后的客户消息');document.querySelector('#deskView .scene-window').append(root);}
 function caption(s,text,next,fn){const panel=document.getElementById('feedbackPanel');panel.hidden=false;document.getElementById('feedbackCaption').textContent=text;const b=document.getElementById('feedbackNext');b.hidden=!next;b.textContent=next||'';b.onclick=fn||null;document.getElementById('feedbackChoices').replaceChildren();}
 function dock(s){
  const nav=el('nav','studio-taskbar n4-dock');nav.setAttribute('aria-label','电脑应用');
  const apps=[['我的分镜','<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',()=>api.review()],['客户聊天','<path d="M21 11a9 9 0 0 1-9 9H8l-5 2 1-6a9 9 0 1 1 17-5Z"/><path d="M8 10h8M8 14h5"/>',()=>update({view:'chat',noticeRead:true})]];
  apps.forEach(([label,icon,fn],i)=>{const unread=i===1&&!s.nodeFour.noticeRead,b=button('',fn,'studio-app');b.setAttribute('aria-label',label+(unread?'，有未读消息':''));b.setAttribute('aria-pressed',String(i===1&&s.nodeFour.view!=='desktop'));b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';if(unread)b.append(el('i','studio-unread'));const tip=el('span','studio-app-tooltip',label);tip.setAttribute('aria-hidden','true');b.append(tip);nav.append(b);});root.append(nav);
 }
 function showDesktop(s){const box=el('div','n4-desktop');box.append(el('small','','第十五天 · 上午10:00'),el('p','','交付次日'));root.append(box);caption(s,'昨晚发出的影片已经被打开。第二天上午，委托方发来和母亲一起看片后的消息。');}
 function pauseReply(){
  replyPaused=true;
  root?.querySelector('.n4-voice-player')?.pause();
  clearTimeout(replyTimer);
  const s=api.getState(),n=s.nodeFour;
  if(s.stage==='feedback'&&n.choice&&n.replyShown===false&&n.replyRemainingMs==null){
   api.update({replyRemainingMs:Math.max(0,n.replyDueAt-Date.now())});
  }
 }
 function resumeReply(){
  replyPaused=false;
  const s=api.getState();
  if(s.stage==='feedback'&&s.nodeFour.view==='chat'&&s.nodeFour.replyShown===false)render(s);
 }
 function scheduleReply(n){
  if(replyPaused)return;
  let dueAt=n.replyDueAt;
  if(n.replyRemainingMs!=null){
   dueAt=Date.now()+n.replyRemainingMs;
   api.update({replyDueAt:dueAt,replyRemainingMs:null});
  }
  replyTimer=setTimeout(()=>{
   update({replyShown:true,scroll:1e7},true);
  },Math.max(0,dueAt-Date.now()));
 }
 function showChat(s,data){
  const n=s.nodeFour,head=el('header','n4-head');head.append(el('strong','','委托方'),el('small','','交付次日 · 客户消息'));root.append(head);
  const pending=n.choice&&n.replyShown===false;
  const finalVisible=!n.replyDueAt||n.disclosureRead;
  chat=el('div','n4-chat');chat.setAttribute('role','log');chat.setAttribute('aria-label','与委托方的聊天');
  data.messages.slice(0,n.choice?data.messages.length:n.revealed).forEach((text,i)=>{
   const item=row(text),bubble=item.lastChild;
   if(i===data.flowersAttachment?.index){
    const frame=image(data.flowersAttachment.src,'影片中木门框刻线旁的两枚褪色小红花','n4-film-still');
    frame.width=1672;
    frame.height=941;
    bubble.append(frame);
   }
   if(i===data.photoIndex){
    const photo=button('',()=>view('photo'),'n4-photo-thumb');photo.setAttribute('aria-label','打开客户分享的新家照片');photo.append(image(C.photo,'新家窗边的椅子与尚未拆完的纸箱'),el('span','','查看新家照片 ↗'));bubble.append(photo);
   }
   chat.append(item);
  });
  if(n.choice){
   chat.append(row(n.sentText,true));
   if(pending){
    const typing=row('正在输入…');
    typing.setAttribute('role','status');
    chat.append(typing);
    scheduleReply(n);
   }else{
    chat.append(row(data.reply));
    if(finalVisible)chat.append(voiceRow(data.disclosure),row(data.disclosureFollowup));
   }
  }
  root.append(chat);chat.scrollTop=n.scroll||0;const mountedChat=chat;requestAnimationFrame(()=>{if(mountedChat.isConnected)mountedChat.scrollTop=n.scroll||0;});
  mountedChat.onscroll=()=>{if(!mountedChat.isConnected||chat!==mountedChat)return;clearTimeout(scrollTimer);const position=mountedChat.scrollTop;scrollTimer=setTimeout(()=>{const s=api.getState();if(mountedChat.isConnected&&chat===mountedChat&&s.stage==='feedback'&&s.nodeFour.view==='chat')api.update({scroll:position});},150);};
  if(!n.choice&&n.revealed<data.messages.length){
   const note=n.revealed===1?'第十五天上午，委托方发来昨晚看片的消息。':
    n.revealed>data.photoIndex?'新家的东西还没有归位，窗边已经摆好了一把椅子。':
    '委托方接着说起昨晚的事。';
   caption(s,note,'继续消息 ›',()=>update({revealed:n.revealed+1,scroll:1e7}));
  }
  else if(!n.choice){caption(s,'看到新家窗边的照片，你想怎么回？');
   const choices=el('div','choice-list route-options');for(const [key,label]of Object.entries(data.drafts)){const b=button('',()=>{update({draft:key});if(chat)chat.scrollTop=chat.scrollHeight;},'choice-button');b.setAttribute('aria-pressed',String(n.draft===key));b.append(el('span','choice-key',key),el('span','choice-label',data.choiceLabels?.[key]||label),el('span','choice-arrow','›'));choices.append(b);}document.getElementById('feedbackChoices').append(choices);
   const composer=el('section','n4-composer');composer.setAttribute('aria-label','回应草稿');composer.append(el('small','','回应草稿'),el('p','',n.draft?data.drafts[n.draft]:'选择下方的回应方式，在这里预览完整消息。'));const send=button('发送',()=>{const patch=C.submit(api.getState());if(patch)update({...patch,replyDueAt:Date.now()+1600,replyShown:false,disclosureRead:false,scroll:1e7});},'n4-send');send.disabled=!n.draft;composer.append(send);root.append(composer);
  }else if(pending)caption(s,'消息已发送。');
  else if(!finalVisible)caption(s,'委托方还有一条消息。','继续消息 ›',()=>update({disclosureRead:true,scroll:1e7}));
  else caption(s,'这时，你才得知这份老屋影像对她们意味着什么。','查看本次路径回顾 ›',()=>api.go('ending'));
 }
 function showPhoto(s,data){
  const mode=s.nodeFour.view,head=el('header','n4-head');head.append(el('strong','',mode==='balcony'?(s.route==='ai'?'老屋阳台 · 委托材料':'老屋阳台 · 现场记录'):'客户分享 · 新家照片'),button('返回聊天',()=>view('chat')));root.append(head);
  const figure=el('figure','n4-photo-view'+(mode==='chair'?' is-chair':''));
  if(mode==='balcony'&&data.balcony)figure.append(frameImage(data.balcony));else figure.append(image(C.photo,mode==='chair'?'新家椅子的局部':'新家窗边与搬家纸箱'));
  if(mode==='photo'){const hot=button('查看椅子局部',()=>view('chair'),'n4-chair-hotspot');figure.append(hot);}
  root.append(figure);const nav=el('nav','n4-photo-nav');if(mode!=='photo')nav.append(button('新家全景',()=>view('photo')));if(data.balcony&&mode!=='balcony')nav.append(button('回看老屋阳台',()=>view('balcony')));root.append(nav);
  caption(s,mode==='balcony'?'这里回看的是本轮交付版本中的阳台画面，保留当时椅子仍在的记录。':mode==='chair'?'椅子朝着窗外，旁边的东西还没有收拾完。':'委托方发来的新家照片：窗边摆着一把椅子，纸箱还没有拆完。');
 }
 function render(s){clearTimeout(replyTimer);clearTimeout(scrollTimer);window.VideoMascot?.sync(s);window.VideoEnding?.render(s);mount();root.querySelector('.n4-voice-player')?.pause();window.MessageSound?.syncVoiceVolume?.();root.hidden=!['feedback','ending'].includes(s.stage);document.getElementById('feedbackPanel').hidden=root.hidden;
  if(s.stage==='storyboardReview'&&['feedback','ending'].includes(s.storyboardReturnStage)){document.querySelector('[data-panel="storyboardReview"]>p').textContent='这是本轮交付时保存的关键分镜示例，画面与引用仍保持交付版本。';document.getElementById('returnToDiscussion').textContent=s.storyboardReturnStage==='ending'?'返回路径回顾 ›':'返回客户聊天 ›';}
  const panel=document.getElementById('feedbackPanel');
  panel.querySelector('.video-reading-steps')?.remove();
  if(s.stage==='ending'){root.hidden=true;panel.hidden=true;return;}if(root.hidden)return;
  root.replaceChildren();chat=null;const data=C.build(s);root.dataset.view=s.nodeFour.view;
  if(s.nodeFour.view==='desktop')showDesktop(s);else if(s.nodeFour.view==='chat')showChat(s,data);else showPhoto(s,data);
  if(['desktop','chat'].includes(s.nodeFour.view)&&!s.nodeFour.choice)renderReadingSteps(s,data.messages.length);
  dock(s);
 }
 window.VideoNodeFour={render,pauseReply,resumeReply};
})();

;
// workstation-monitor.js
(() => {
 'use strict';
 // One physical display hosts the existing applications; story data stays in its modules.
 const stages=new Set(['storyboardChoice','storyboardProcess','storyboardResult','storyboardReview','production','topic','delivery','feedback','ending']);
 let shell,display;
 function mount(){
  if(shell)return;
  shell=document.createElement('section');shell.id='workstationMonitor';shell.className='workstation-monitor';shell.setAttribute('aria-label','工作室中央显示器');
  shell.innerHTML=`<svg class="monitor-support" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="monitorArmFinish" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#727e99"/><stop offset=".45" stop-color="#48536e"/><stop offset="1" stop-color="#2d354d"/></linearGradient></defs><ellipse cx="600" cy="148" rx="84" ry="10" fill="#30384c" opacity=".18"/><path d="M500 12 L600 82 L600 137" fill="none" stroke="#30394f" stroke-width="38" stroke-linejoin="round"/><path d="M500 8 L600 78 L600 135" fill="none" stroke="url(#monitorArmFinish)" stroke-width="29" stroke-linejoin="round"/><circle cx="500" cy="12" r="22" fill="#424e68" stroke="#79869f" stroke-width="2"/><circle cx="600" cy="80" r="20" fill="#4d5a75" stroke="#74819a" stroke-width="2"/><rect x="548" y="127" width="104" height="25" rx="10" fill="#354058"/><ellipse cx="600" cy="130" rx="52" ry="12" fill="#64718b"/><path d="M550 139 Q600 157 650 139" fill="none" stroke="#72809a" stroke-opacity=".45" stroke-width="2"/></svg><div class="monitor-bezel"><div class="monitor-display"></div><span class="monitor-mark" aria-hidden="true">STUDIO</span><i class="monitor-power" aria-hidden="true"></i></div>`;
  display=shell.querySelector('.monitor-display');
  document.querySelector('#deskView .scene-window').append(shell);
 }
 function sync(s){
  mount();shell.hidden=!stages.has(s.stage);shell.dataset.stage=s.stage;
  for(const id of ['storyboardStage','topicSurface','nodeFourSurface']){const app=document.getElementById(id);if(app&&app.parentElement!==display)display.append(app);}
 }
 window.VideoWorkstationMonitor={sync};
})();


;
// video-mascot.js
(() => {
 'use strict';
 let root,observing=false;
 // Current content, never path scores, AI counts or a text-line ending modifier.
 function resolve(s,context={}){
  const responsive=(s.stage==='explore'&&!!s.exploration?.active)||['storyboardProcess','storyboardResult','storyboardReview'].includes(s.stage)||(s.stage==='feedback'&&['chat','photo','chair','balcony'].includes(s.nodeFour?.view));
  return {state:responsive?'responsive':'companion',paused:!!context.paused,hidden:s.stage==='ending'};
 }
 function sync(s){
  if(!s)return;
  if(!root){
   root=document.createElement('aside');root.id='videoMascot';root.className='v-mascot';root.setAttribute('role','img');root.setAttribute('aria-label','安静陪伴在场的吉祥物');
   const layer=(name,cls)=>`<img class="vm-part ${cls}" src="assets/mascot/mascot-${name}.webp" alt="" draggable="false">`;
   const points=[[366,437,16,3.4,0],[190,455,14,5.1,-1.3],[294,467,16,6.8,-2.6],[227,497,15,4.4,-.2],[347,513,16,6.1,-1.5],[161,523,13,3.7,-2.8],[279,550,17,5.4,-.4],[237,592,15,7.1,-1.7],[342,605,16,4.7,-3],[159,604,12,6.4,-.6],[405,635,18,4,-1.9],[198,641,15,5.7,-3.2],[271,662,15,7.4,-.8],[134,679,12,5,-2.1],[368,695,18,6.7,-3.4],[199,711,14,4.3,-1],[300,715,17,6,-2.3]];
   root.innerHTML=`<div class="vm-breath" aria-hidden="true">${layer('body-base','vm-body')}${layer('ear-left','vm-ear vm-ear-left')}${layer('ear-right','vm-ear vm-ear-right')}${layer('ear-joints','vm-joints')}<div class="vm-gaze">${layer('eyes-open','vm-eyes')}</div>${layer('mouth-neutral','vm-mouth')}<div class="vm-lights">${points.map(([x,y,r,d,delay])=>`<i style="left:${x/543*100}%;top:${y/837*100}%;width:${r*2/543*100}%;--vm-duration:${d}s;--vm-delay:${delay}s"></i>`).join('')}</div></div>`;
  }
  const covered=document.body.classList.contains('materials-open')||!!document.querySelector('dialog[open]');
  const paused=document.hidden||covered||document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused')||!!s.exploration?.paused;
  const status=resolve(s,{covered,paused});
  const parent=document.querySelector((s.stage==='explore'?'#exploreView':'#deskView')+' .scene-window');
  if(parent&&root.parentElement!==parent)parent.append(root);
  root.hidden=status.hidden;root.dataset.state=status.state;root.dataset.paused=String(status.paused);
  if(!observing){
   observing=true;const refresh=()=>sync(window.VIDEO_NODE_FOUR?.getState());
   const observer=new MutationObserver(refresh);observer.observe(document.body,{attributes:true,attributeFilter:['class','data-stage']});
   const materials=document.getElementById('materialsDrawer');if(materials)observer.observe(materials,{attributes:true,attributeFilter:['hidden']});
   document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
   document.addEventListener('visibilitychange',refresh);
  }
 }
 window.VideoMascot={resolve,sync};
})();

;
// balcony-shots.js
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
 let root=null,methodRoot=null,host=null,opener=null,onDone=null,serial=0,fromMethods=false;
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
 function image(v,alignment='xMidYMid meet'){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',v.crop.join(' '));svg.setAttribute('preserveAspectRatio',alignment);svg.setAttribute('role','img');svg.setAttribute('aria-label',v.title);const clip=document.createElementNS(ns,'clipPath'),rect=document.createElementNS(ns,'rect'),defs=document.createElementNS(ns,'defs'),g=document.createElementNS(ns,'g'),clipId='balcony-crop-'+(++serial);clip.id=clipId;['x','y','width','height'].forEach((k,i)=>rect.setAttribute(k,String(v.crop[i])));clip.append(rect);defs.append(clip);g.setAttribute('clip-path','url(#'+clipId+')');svg.append(defs,g);for(const href of [v.image,v.clues].filter(Boolean)){const i=document.createElementNS(ns,'image');i.setAttribute('href',href);i.setAttribute('width','1672');i.setAttribute('height','940');g.append(i);}return svg;}
 function close(){if(!root&&!methodRoot)return;document.removeEventListener('keydown',key,true);host?.classList.remove('balcony-host');root?.remove();methodRoot?.remove();root=null;methodRoot=null;fromMethods=false;host=null;document.body.classList.remove('balcony-shots-active');document.getElementById('deskPanel').inert=document.body.classList.contains('desk-paused');document.getElementById('finishStoryboard').hidden=false;const s=api().getState();s.nodeTwo.balconyDraft=null;api().save();if(opener?.isConnected)opener.focus({preventScroll:true});}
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
  view.querySelector('.balcony-picker-head > button').focus({preventScroll:true});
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

;
// video-mascot-motion.js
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

;
// video-perception.js
(() => {
 'use strict';
 const P=window.PerceptionJourney,api=()=>window.VIDEO_PERCEPTION_BRIDGE;
 function journey(){const s=api().getState();return s.perceptionJourney ||= P.normalize(null);}
 function save(){api()?.save();}
 function variants(s,index){return index===0?window.VideoBalconyShots.variants(s):[];}
 function offer(index,onDone=()=>api().render()){
  if(index!==0)return;
  if(journey().pending===0){journey().pending=null;save();}
  if(window.VideoStoryboardOrder)window.VideoBalconyShots.openMethods(onDone);
  else window.VideoBalconyShots.open(onDone);
 }
 function sync(s){if(!api())return;const balcony=window.VideoBalconyShots;if(balcony.isOpen()&&s.stage!=='storyboardResult')balcony.close();if(balcony.isOpen()){balcony.mount(document.querySelector('.monitor-display'));if(!window.VideoCaptionBacktrack)document.getElementById('deskPanel').inert=true;}if(s.stage==='storyboardResult'&&s.nodeTwo.balconyDraft?.open&&!balcony.isOpen()&&!P.isOpen())setTimeout(()=>{
  const current=api().getState(),draft=current.nodeTwo.balconyDraft;
  if(current.stage!=='storyboardResult'||!draft?.open)return;
  if(draft.method)balcony.openMethods();
  else balcony.open(undefined,draft.viaMethods===true);
 },0);if(P.isOpen()&&!['storyboardResult','delivery'].includes(s.stage))P.closeReview();if(P.isOpen()){P.mountReview(document.querySelector('.monitor-display'));document.getElementById('deskPanel').inert=true;}const j=journey();document.querySelectorAll('#videoMascot').forEach(root=>window.VideoMascotMotion.sync(s,root));
  document.querySelectorAll('.delivery-preflight').forEach(n=>n.remove());if(j.pending===1){j.pending=null;save();}
  if(j.pending!==null&&!document.querySelector('.perception-review[open]'))setTimeout(()=>offer(j.pending),0);
  if(s.stage==='ending'){const old=document.querySelector('img.ve-mascot');if(old){const root=P.createRoot('assets/mascot');root.classList.remove('v-mascot');root.classList.add('ve-mascot');old.replaceWith(root);}const root=document.querySelector('.ve-mascot');if(root)window.VideoMascotMotion.sync(s,root);
  }
 }
 window.VideoPerception={offer,sync,variants,journey,save};
})();

;