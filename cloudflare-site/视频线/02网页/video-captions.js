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
