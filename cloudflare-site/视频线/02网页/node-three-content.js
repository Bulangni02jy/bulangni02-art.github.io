(() => {
 'use strict';
 const entry={
  title:'同一个故事，整部用 AI 做和整部到现场拍，会有什么区别？',
  report:'最近有个短剧故事出了实拍版和 AI 版。故事大致一样，镜头却很不一样：实拍版常切到人物近景，让观众看两个人说话时的反应；AI 版加了俯拍和更长的运镜，把场地和人物的位置交代得更清楚。',
  prompt:'如果开工前就要定下整部片的做法，你会怎么选？用 AI，可以先试不同的场景和机位，得花时间让前后镜头里的人物和动作接得上。去现场拍，可以看着人物和环境临时调整，也得考虑场地、拍摄时间和补拍。这两种做法，哪一种更容易拍出你想要的东西？'
 };
 const discussion={
  // Authored examples based on the research, not quotations from viewers.
  comments:[
   '正文说 AI 版多了俯拍和长运镜，这样确实容易看清人物的位置。不过两个人说话时，我也想像实拍版那样，靠近看看对方听完是什么表情。',
   '同一个故事做成两版，差别还真不只是画面像不像。想要的场景眼下搭不出来，我会试试 AI；如果最在意人物当下的眼神、停顿和临时反应，我更想去现场拍。'
  ],
  choices:{
   A:{label:'想象中的过去',text:'让想象延伸，把讲述中的过去化成画面。',response:'我比较在意画面能不能把听到的事讲清楚。有些过去没留下影像，我会想试着把它做出来，也会交代哪些地方是根据讲述想象的。',reply:'这个我也会想试。有时候脑子里已经有个场景，但根本搭不出来。做出来以后，我会先看它跟前后接不接得上。'},
   B:{label:'细节串起的记忆',text:'从眼前的细节出发，串起日常里零散的记忆。',response:'我比较想看看已有的材料里还能发现什么。有时候一个细节就够让人想起一件事，我会想顺着这些细节把片子串起来。',reply:'我也喜欢看这种小地方。有时候一句话说完，镜头没马上切走，我才注意到旁边还有个反应。'}
  }
 };
 // Both routes discuss the same creative focus; public commenters know no private story details.
 const routes={ai:{...discussion},onsite:{...discussion}};
 const montage=['productionContinue','productionMidday','productionAfternoon','deliveryPreparation'];
 function processRecord(s){return (s.nodeTwo.process||[]).map(p=>p?.title).filter(Boolean).join(' → ')||(s.nodeTwo.choice==='A'?'交给AI生成 → 对照已有材料 → 确认分镜脚本':'从细节联想 → AI辅助成稿 → 确认分镜脚本');}
 function reviewFrames(s){return window.VideoRecords?window.VideoRecords.frames(s):(s.nodeTwo.finalComposition?.length?s.nodeTwo.finalComposition:window.VideoNodeTwoContent.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto));}
 window.VideoNodeThreeContent={entry,routes,montage,processRecord,reviewFrames};
})();

