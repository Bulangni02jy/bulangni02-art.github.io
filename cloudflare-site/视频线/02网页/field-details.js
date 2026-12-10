(() => {
 'use strict';
 const data={
  date:{clue:'bottle',label:'观察瓶身小字',region:[53,76,5,5],lines:[['观察','生产日期是2022.03.16，距离现在已经过去好几年了。']]},
  flowers:{clue:'marks',label:'走近观察刻线旁的贴纸',region:[38.5,21,7,28],lines:[['观察','刻线旁贴着几枚褪色的小红花，边缘已经翘起。'],['我的询问','旁边这些小红花，也是以前贴的吗？'],['老人','她小时候上学得的，回来就往这儿贴。量身高的时候，还要看看自己超过哪一朵了。']]}
 };
 let seen={},mainObserved={},view=null,current=null,repaint,buttons={},back,next,finish,mounted=false;
 function load(saved={},route){seen=route==='onsite'?{date:saved.details?.date===true,flowers:saved.details?.flowers===true}:{};const v=saved.detailView;view=route==='onsite'&&data[v?.id]&&data[v.id].clue===saved.active&&Number.isInteger(v.step)&&v.step>=0&&v.step<data[v.id].lines.length?{id:v.id,step:v.step}:null;}
 function snapshot(){return {details:{...seen},mainObserved:{...mainObserved},detailView:view?{...view}:null};}
 function mount(){if(mounted)return;mounted=true;const host=document.querySelector('.soft-image'),actions=document.querySelector('.soft-actions');
  for(const [id,d]of Object.entries(data)){const b=document.createElement('button');b.type='button';b.id='fieldInspect'+(id==='date'?'Date':'Flowers');b.className='field-detail-hotspot';b.setAttribute('aria-label',d.label);b.title=d.label;const [x,y,w,h]=d.region;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=()=>{
   if(current?.route!=='onsite'||current.active!==d.clue)return;
   const show=()=>{if(current?.active!==d.clue)return;view={id,step:0};if(id==='date')seen.date=true;repaint();back.focus();};
   if(id==='flowers')current.prepareFlowers(show);
   else show();
  };host.append(b);buttons[id]=b;}
  back=document.createElement('button');back.type='button';back.id='fieldDetailBack';back.textContent='返回物件观察';back.onclick=()=>{view=null;repaint();};
  next=document.createElement('button');next.type='button';next.id='fieldDetailNext';next.onclick=()=>{if(!view)return;if(view.step<data[view.id].lines.length-1){view.step++;if(view.id==='flowers'&&view.step===2)seen.flowers=true;}else view=null;repaint(true);};
  finish=document.createElement('button');finish.type='button';finish.id='fieldObservationFinish';finish.textContent='完成本处观察，返回全景';finish.onclick=()=>current?.finish();const sceneReturn=document.getElementById('softClose');
  if(sceneReturn.classList.contains('scene-return')){
   back.className='scene-return';
   back.hidden=true;
   sceneReturn.after(back);
  }else actions.append(back);
  actions.append(next,finish);
 }
 function sync(context,render){mount();current=context;repaint=render;const {route,active}=context;
  if(route!=='onsite'||!active||view&&data[view.id].clue!==active)view=null;
  for(const [id,b]of Object.entries(buttons)){b.hidden=route!=='onsite'||active!==data[id].clue||!!view;b.classList.toggle('is-observed',!!seen[id]);b.classList.toggle('is-next-observation',!seen[id]&&!!mainObserved[active]);}
  document.getElementById('softTrace').classList.toggle('is-observed',!!mainObserved[active]);
  back.hidden=next.hidden=!view;
  const detailId=active==='bottle'?'date':active==='marks'?'flowers':null;
  finish.hidden=route!=='onsite'||!detailId||!!view||!mainObserved[active]||!seen[detailId]||context.completed;
  if(route==='onsite'&&detailId&&!view&&mainObserved[active]&&context.step<0){
   document.querySelector('.soft-caption').classList.remove('is-awaiting');
   const box=document.getElementById('softText'),p=document.createElement('p');
   p.textContent=seen[detailId]?'这处的细节都记下了，回到屋里继续看看吧。':active==='bottle'?'瓶身下方还有一行小字，点开看看写了什么。':'刻线旁边似乎还留着什么，靠近看看。';box.replaceChildren(p);
  }
  document.querySelector('.soft-image').classList.toggle('field-date-zoom',view?.id==='date');
  document.querySelector('.soft-image').classList.toggle('field-flowers-close',view?.id==='flowers');
  if(!view)return;
  for(const id of ['softTrace','softPrevious','softNext','softPhoto'])document.getElementById(id).hidden=true;
  const d=data[view.id],[who,text]=d.lines[view.step],box=document.getElementById('softText'),small=document.createElement('small'),p=document.createElement('p');window.VideoSpeakerIcons.render(small,who);p.textContent=text;box.replaceChildren(small,p);
  if(window.VideoCaptionBacktrack){
   const labels=['物件观察',...d.lines.map((_,index)=>'第'+(index+1)+'段补充观察')];
   window.VideoCaptionBacktrack.paint(box.closest('.soft-caption'),labels,view.step+1,index=>{
    if(!view)return;
    if(index===0)view=null;
    else view.step=index-1;
    repaint(true);
    const control=[next,back,document.getElementById('softNext'),document.getElementById('softTrace')].find(b=>!b.hidden);
    control?.focus({preventScroll:true});
   });
  }
  document.querySelector('.soft-caption').classList.remove('is-awaiting');
  next.hidden=view.id==='date';next.textContent=view.step===d.lines.length-1?'记下这段讲述，返回':'继续';
 }
 function resetView(){view=null;}
 window.VideoFieldDetails={load(saved={},route){load(saved,route);mainObserved=route==='onsite'?{...saved.mainObserved}:{};},snapshot,sync,resetView,finishMain(route,clue){if(route!=='onsite'||!['bottle','marks'].includes(clue))return false;mainObserved[clue]=true;return true;}};
})();
