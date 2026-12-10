(() => {
 'use strict';
 const ids=['bottle','marks','wear'];
 // Story checkpoints, independent of route, tool choices and real reading time.
 // Later story panels consume these keys; their lighting can be verified before UI integration.
 const checkpoints=Object.freeze({
  topic:{day:8,time:'night',label:'第八天 19:30',countdown:'距离交片约六天',phase:'topic'},
  productionContinue:{day:9,time:'morning',label:'第九天 · 继续制作',countdown:'距离交片约五天',phase:'production-continue'},
  productionMidday:{day:10,time:'noon',label:'第十天 中午',countdown:'距离交片约四天',phase:'production-midday'},
  productionAfternoon:{day:12,time:'afternoon',label:'第十二天 下午',countdown:'距离交片约两天',phase:'production-afternoon'},
  deliveryPreparation:{day:14,time:'evening',label:'第十四天 · 交付前整理',countdown:'今晚 22:00 截止',phase:'delivery-preparation'},
  delivery:{day:14,time:'night',label:'第十四天 20:30',countdown:'已交付',phase:'delivery'},
  feedback:{day:15,time:'morning',label:'第十五天 10:00',countdown:'交付次日',phase:'feedback'},
  ending:{day:15,time:'morning',label:'第十五天 · 回顾',countdown:'交付次日',phase:'ending'}
 });
 const stages={production:'topic',topic:'topic',productionContinue:'productionContinue',productionMidday:'productionMidday',productionAfternoon:'productionAfternoon',deliveryPreparation:'deliveryPreparation',delivery:'delivery',feedback:'feedback',ending:'ending'};
 function resolve(s){
  const completed=ids.filter(id=>s.exploration?.completed?.includes(id)),count=completed.length;
  let stage=s.stage;
  if(stage==='desk'&&s.resumeStage)stage=s.resumeStage;
  if(stage==='explore'&&s.reviewReturnStage)stage=s.reviewReturnStage;
  if(stage==='storyboardReview')stage=s.storyboardReturnStage||'topic';
  let result;
  const checkpoint=checkpoints[s.lightingCheckpoint||stages[stage]];
  if(checkpoint){result={...checkpoint};if(stage==='delivery'&&!s.nodeThree?.deliverySent)result.countdown='交付邮件待发送';}
  else if(s.atNodeTwo){
   const step=stage==='storyboardResult'?2:stage==='storyboardProcess'?(s.nodeTwo?.step||0):0;
   const times=s.nodeTwo?.choice==='B'?['morning','afternoon','night']:s.route==='onsite'?['morning','afternoon','evening']:['morning','noon','afternoon'];
   const time=times[Math.min(2,step)],names={morning:'09:00',noon:'中午',afternoon:'下午',evening:'傍晚',night:'夜间'};
   result={day:4,time,label:'第四天 '+names[time],countdown:'距离交片约十一天',phase:'storyboard-'+Math.min(2,step)};
  }else{
   const onsite=s.route==='onsite',opening=['desk','choice','routeIntro'].includes(stage),phase=opening?{day:1,time:'morning',label:'第一天 08:10'}:[
    {day:onsite?2:1,time:'morning',label:onsite?'第二天 上午':'第一天 08:10'},
    {day:onsite?2:1,time:'noon',label:onsite?'第二天 中午':'第一天 中午'},
    {day:3,time:onsite?'afternoon':'noon',label:onsite?'第三天 下午':'第三天 中午'},
    {day:3,time:onsite?(stage==='explore'?'evening':'night'):'afternoon',label:onsite?(stage==='explore'?'第三天 傍晚':'第三天 夜间'):'第三天 下午'}
   ][count];
   result={...phase,countdown:{1:'距离交片约十四天',2:'距离交片约十三天',3:'距离交片约十二天'}[phase.day],phase:'exploration-'+count};
   // Let the final field reply take place at dusk before returning to the studio.
   if(onsite&&stage==='explore'&&!s.reviewReturnStage&&count===2&&s.exploration?.active&&s.exploration.step===(s.exploration.active==='wear'?4:3))result={...result,time:'evening',label:'第三天 傍晚',phase:'field-wrap'};
  }
  const review=s.route==='onsite'&&s.stage==='explore'&&!!(s.atNodeTwo||s.reviewReturnStage);
  const wrapped=s.route==='onsite'&&!s.atNodeTwo&&count===3&&stage!=='explore'&&!s.exploration?.active&&!review;
  const narrative=s.atNodeTwo?'':stage==='explore'&&s.route==='onsite'&&count===3?'现场记录已整理。你可以继续回看，或结束观察后回工作室。':stage==='materialWrap'||wrapped?'第三天傍晚，你结束了这次老屋探访。回到工作室时，天已经黑了，你开始整理拍下的照片和记下的讲述。':stage==='explore'&&count===2?(s.route==='ai'?'第二天，委托方陆续补充回复。第三天中午，你继续核对材料与仍未确认的问题。':'第二天完成一轮观察。第三天下午，你继续在老屋核对尚未整理的材料。'):stage==='explore'&&count===0&&s.route==='onsite'?'第一天协调好到访。第二天上午，你来到老屋，开始现场观察。':'';
  return {...result,narrative,completed,checkpoint:s.lightingCheckpoint||stages[stage]||null,scene:s.stage==='explore'&&!wrapped?(s.route==='ai'?'fixed-photos':review?'field-record':'onsite'):'workspace',fieldTime:review||wrapped?'evening':result.time,fieldLabel:review?'现场采集记录 · 第三天傍晚':result.label,clock:result.label+' · '+result.countdown};
 }
 // Photographic evidence keeps its captured light even while the studio changes time.
 const media=Object.freeze({
  clientPhoto:{kind:'fixed-photo',label:'委托照片 · 拍摄时光线'},
  fieldDetail:{kind:'fixed-record',label:'现场近景记录 · 采集时光线'},
  fieldRecord:{kind:'field-record',day:3,time:'evening',label:'现场全景记录 · 第三天傍晚'},
  oldBalcony:{kind:'fixed-photo',label:'老屋旧照片 · 拍摄时光线'},
  storyboard:{kind:'fixed-photo',label:'分镜构图参考 · 保留参考照片光线'},
  newHome:{kind:'fixed-photo',label:'客户分享的新家照片 · 拍摄时光线'},
  chairDetail:{kind:'fixed-photo',label:'新家照片局部 · 与原照片光线一致'}
 });
 window.VideoSceneTimeline={resolve,checkpoints,media};
})();
