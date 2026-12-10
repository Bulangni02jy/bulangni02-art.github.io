/* Text-only judgments: tool choices and narrated outcomes are not delegations. */
window.TextPerception = (() => {
 const P=window.PerceptionJourney, KEY='liuhen.text.perception-session.v1', RULE='text-judgment-v2';
 const isPreview=/\/preview\//.test(location.pathname);
 const scopes=['structure','details','ending','review:0','review:1','review:2','feedback:0','feedback:1'];
 let restoring=false;
 function journey(){
  if(state.textPerceptionRule!==RULE){
   state.legacyTextPerception=state.textPerceptionRule||state.perceptionJourney?{rule:state.textPerceptionRule||null,journey:state.perceptionJourney,events:state.textPerceptionEvents||[]}:null;
   if(state.perceptionJourney?.records?.some(Boolean)||state.perceptionFinalOrder!=null||state.nodeTwoPerceptionParagraph)
    state.legacyTextComparison||={journey:state.perceptionJourney,order:state.perceptionFinalOrder,paragraph:state.nodeTwoPerceptionParagraph};
   state.perceptionJourney=P.normalize(null);state.textPerceptionRule=RULE;state.textJudgments=[];state.textMascotMotion=null;
   state.perceptionFinalOrder=null;state.nodeTwoPerceptionParagraph='';state.nodeTwoPerceptionVariant=null;
  }
  return state.perceptionJourney ||= P.normalize(null);
 }
 function save(){if(restoring||isPreview)return;try{if(state.view==='text')localStorage.setItem(KEY,JSON.stringify({version:1,state}));}catch{if(!document.getElementById('textSaveNotice')){const n=document.createElement('p');n.id='textSaveNotice';n.setAttribute('role','status');n.textContent='浏览器暂时无法保存，本次体验仍可继续。';document.body.append(n);}}}
 function restore(){if(isPreview)return false;try{
  const data=JSON.parse(localStorage.getItem(KEY)||'null');
  if(data?.version!==1||data.state?.view!=='text'||!STORY_CONTENT.entryStates[data.state.currentEntry]||!['story','node-intro','explore','choice','result','send','final'].includes(data.state.storyStep))return false;
  const saved=data.state;if(saved.storyStep==='result'&&!STORY_CONTENT.resultStates[saved.currentResult])return false;
  restoring=true;Object.assign(state,createInitialState(),saved,{textEndingAdviceEvidenceVersion:saved.textEndingAdviceEvidenceVersion===1?1:0,paused:false,planeClosing:false,blindTransitioning:false,backgroundTransitioning:false,fadeProgress:1,fadeMode:'',nightHolding:false,pendingResultExit:false});
  // 已经用掉的思考时间计入当前倒计时。
  const savedRemaining=Number.isFinite(state.nodeThreeChoiceRemaining)?Math.max(0,state.nodeThreeChoiceRemaining):NODE_THREE_CHOICE_DURATION_MS;
  state.nodeThreeChoiceRemaining=Math.min(savedRemaining,Math.max(0,NODE_THREE_CHOICE_DURATION_MS-(state.nodeThreeChoiceElapsed||0)));
  state.perceptionJourney=P.normalize(saved.perceptionJourney);journey();return true;
 }catch{return false;}finally{restoring=false;}}
 function valid(e){return e&&scopes.includes(e.scope)&&['personal','delegated'].includes(e.method)&&typeof e.source==='string'&&e.source.length>0&&(e.method!=='delegated'||['structure','details','ending'].includes(e.scope));}
 function resolve(s){
  const c=s.selections||{},events=[],latest=new Map(),log=Array.isArray(s.textJudgments)?s.textJudgments.filter(valid):[];
  // Current choice texts explicitly retain participation. A scripted check is
  // not a separately observed action and cannot manufacture a recovery.
  if(c[1]==='A')events.push('选择AI结构草案后筛选修改；不据此推断交出判断');
  if(c[1]==='B')events.push('选择从现场笔记搭建结构');
  if(c[2]==='A')events.push('选择工具分类与个人取舍；不据此推断细节被替代');
  if(c[2]==='B')events.push('选择对照采访材料组织细节');
  if(c[3]==='A')events.push('选择参考工具方向并结合现场材料完成结尾');
  if(c[3]==='B')events.push('选择从现场材料确定结尾；不单凭选项恢复');
  for(const e of log)latest.set(e.scope,e);
  const unresolved=[...latest.values()].filter(e=>e.method==='delegated').map(e=>e.scope);
  const reengaged=log.some((e,i)=>e.method==='personal'&&log.slice(0,i).some(p=>p.scope===e.scope&&p.method==='delegated'));
  const mode=unresolved.length>1?'mechanical':unresolved.length===1?'entrained':reengaged?'recovering':[1,2,3].some(n=>['A','B'].includes(c[n]))||log.length?'lively':'neutral';
  const values=mode==='mechanical'?[.65,.35,.35]:mode==='entrained'?[.8,.65,.45]:[1,1,.55];
  if(log.length)events.push('仅依据已记录的具体判断操作；采纳与保留同等处理');
  return {mode,values,events,unresolved};
 }
 function judgmentFor(scope){
  return state.textJudgments?.findLast(event=>valid(event)&&event.scope===scope);
 }
 // Confirm only a scope that is currently delegated. Reviewing another topic
 // or opening the review interface does not clear a pending decision.
 function reclaim(scope,source,action){
  if(judgmentFor(scope)?.method==='delegated')recordJudgment(scope,'personal',source,action);
 }
 function recordJudgment(scope,method,source,action){
  journey();const event={scope,method,source,action};if(!valid(event))throw new Error('Invalid text judgment evidence');
  const log=state.textJudgments||=[],last=log.at(-1);
  if(last&&['scope','method','source','action'].every(k=>last[k]===event[k]))return;
  log.push(event);save();window.TextMascotMotion?.attention(`judgment:${log.length}`);
 }
 function sync(){const j=journey(),next=resolve(state);P.setAppearance(j,next.mode,next.values);state.textPerceptionEvents=next.events;save();document.querySelectorAll('[data-mascot-root]').forEach(root=>window.TextMascotMotion.sync(state,root));}
 window.addEventListener('beforeunload',save);
 return {journey,resolve,judgmentFor,reclaim,recordJudgment,save,restore,sync,getState:()=>typeof state==='undefined'?null:state,reset(){if(!isPreview)try{localStorage.removeItem(KEY);}catch{}}};
})();
