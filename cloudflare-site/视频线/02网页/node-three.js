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
   $('returnToDiscussion').textContent=s.storyboardReturnStage==='delivery'?(s.nodeThree.deliverySent?'返回交付记录':'返回交付邮件'):'返回讨论';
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
