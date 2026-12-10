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
  const mode=s.nodeFour.view,head=el('header','n4-head');head.append(el('strong','',mode==='balcony'?(s.route==='ai'?'老屋阳台 · 委托材料':'老屋阳台 · 现场记录'):'客户分享 · 新家照片'));root.append(head);
  const back=button('返回聊天',()=>view('chat'),'scene-return');back.id='feedbackPhotoBack';
  document.querySelector('#deskView .scene-window').append(back);
  const figure=el('figure','n4-photo-view'+(mode==='chair'?' is-chair':''));
  if(mode==='balcony'&&data.balcony)figure.append(frameImage(data.balcony));else figure.append(image(C.photo,mode==='chair'?'新家椅子的局部':'新家窗边与搬家纸箱'));
  if(mode==='photo'){const hot=button('查看椅子局部',()=>view('chair'),'n4-chair-hotspot');figure.append(hot);}
  root.append(figure);const nav=el('nav','n4-photo-nav');if(mode!=='photo')nav.append(button('新家全景',()=>view('photo')));if(data.balcony&&mode!=='balcony')nav.append(button('回看老屋阳台',()=>view('balcony')));root.append(nav);
  caption(s,mode==='balcony'?'这里回看的是本轮交付版本中的阳台画面，保留当时椅子仍在的记录。':mode==='chair'?'椅子朝着窗外，旁边的东西还没有收拾完。':'委托方发来的新家照片：窗边摆着一把椅子，纸箱还没有拆完。');
 }
 function render(s){clearTimeout(replyTimer);clearTimeout(scrollTimer);window.VideoMascot?.sync(s);window.VideoEnding?.render(s);mount();root.querySelector('.n4-voice-player')?.pause();window.MessageSound?.syncVoiceVolume?.();root.hidden=!['feedback','ending'].includes(s.stage);document.getElementById('feedbackPanel').hidden=root.hidden;
  if(s.stage==='storyboardReview'&&['feedback','ending'].includes(s.storyboardReturnStage)){document.querySelector('[data-panel="storyboardReview"]>p').textContent='这是本轮交付时保存的关键分镜示例，画面与引用仍保持交付版本。';document.getElementById('returnToDiscussion').textContent=s.storyboardReturnStage==='ending'?'返回路径回顾':'返回客户聊天';}
  document.getElementById('feedbackPhotoBack')?.remove();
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
