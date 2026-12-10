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
    passage(routeCopy,ai?'AI':'',ai?'委托照片和远程回复':'到现场观察物件、听取讲述',ai?'细节展开联想':'选择实拍的内容')},
   {title:names[1],photo:choiceFrame?{frame:choiceFrame,caption:'分镜取景 · '+choiceFrame.title}:null,
    copy:passage(startCopy+(orderHistory.length?orderLine(orderHistory.at(-1)):'')+operation,
     two.choice==='A'?'借助工具建立初稿':two.choice==='B'?'借助 AI 整理分镜':'',
     two.choice==='B'?'从自己注意到的细节展开联想':'')},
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
  overview.highlights=[
   [opening?'AI':'', personallyConfirmed&&two.choice==='A'?'工具帮助你梳理思路':''],
   three.choice==='B'?['具体细节与日常记忆','观察','追问逐步形成理解','让判断与实际经历保持联系']:
    ['尚未留下影像的往日经历','通过想象表达未被记录的经历','建立一种具体情境','展开联想']
  ];
  return {frames,warning:window.VideoRecords.warning(s),trace,overview,decisionNotes,orderNotes:orderHistory.map(orderLine),edits:Array.isArray(two.edits)?two.edits:[]};
 }
 window.VideoEndingContent={build,names};
})();
