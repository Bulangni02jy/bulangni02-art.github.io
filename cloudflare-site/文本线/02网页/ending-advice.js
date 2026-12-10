/* Text-line advice follows actual decisions, never AI-use counts or mascot appearance. */
window.TextEndingAdvice=(()=>{
 const version='text-life-advice-v3-20261205';
 const groups={
  "share": {
    "title": "把重复事务交给工具，保留重要决定",
    "messages": [
      "把经常重复的事情整理成固定步骤，交给 AI 协助；检查、调整后，再保存为常用指令或 skill，减少重复说明。",
      "把思考的主动权留给自己，让AI成为辅助你提升效率的最佳帮手，也能为自己多一些闲暇的时间。"
    ]
  },
  "notice": {
    "title": "先观察、再描述，让 AI 理解具体需求",
    "messages": [
      "提问前，先观察具体情境，把关键细节、自己的感受和预期效果告诉 AI，减少笼统的要求。",
      "需求还不清楚时，可以请 AI 先向你提问，逐步确认目的、背景和限制，再开始生成内容。",
      "同一件事，每个人注意到的细节都不同。把自己的感受融入其中，也能让别人看见你独有的观察与理解。"
    ]
  },
  "reconsider": {
    "title": "比较与核实，避免直接接受一个答案",
    "messages": [
      "拿不准时，可以请 AI 提供两三种方案，比较各自的适用条件、优点和代价，再结合自己的需要选择。",
      "对影响决定的关键信息，可以要求 AI 标明来源，再查阅原始资料，确认建议所依据的事实是否准确。",
      "即使建议看起来无比周全，但在做决定之前，也请多问问自己的感受。"
    ]
  },
  "balance": {
    "title": "带着自己的想法使用 AI，保持主动参与",
    "messages": [
      "先记下自己的想法，再请 AI 补充或提出不同意见；根据自己的目的修改结果，保留合适的部分。",
      "AI可以很快的给你提供多种答案，带你看到更多的可能，但你也可以顺着自己的思路，去思考不一样的可能性。"
    ]
  }
};
 function resolve(state){
  const latest=new Map(),delegated=new Set(),reclaimed=new Set();
  const valid=state.textPerceptionRule==='text-judgment-v2';
  const log=valid&&Array.isArray(state.textJudgments)?state.textJudgments.filter(e=>e&&['structure','details','ending'].includes(e.scope)&&['personal','delegated'].includes(e.method)&&typeof e.source==='string'&&e.source.length>0):[];
  for(const event of log){
   if(event.method==='delegated')delegated.add(event.scope);
   else if(delegated.has(event.scope))reclaimed.add(event.scope);
   latest.set(event.scope,event.method);
  }
  const unresolved=[...latest].filter(([,method])=>method==='delegated').map(([scope])=>scope);
  let id='balance',reason='shared-or-insufficient-records';
  if(unresolved.length){id='notice';reason='explicit-decision-still-delegated';}
  else if(reclaimed.size){id='reconsider';reason='same-decision-reclaimed';}
  else if(valid&&(state.textEndingAdviceEvidenceVersion===1||log.length)&&state.selections?.[1]==='B'&&state.selections?.[2]==='B'){id='share';reason='personally-organized-structure-and-details';}
  return {version,id,reason,unresolved,reclaimed:[...reclaimed],title:groups[id].title,messages:[...groups[id].messages]};
 }
 return {version,resolve};
})();
