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
