(() => {
 'use strict';
 const base='../03素材与提示词/影像/';
 const photos=[
  {name:'老屋全景',file:'风格试图/C02_oldhouse_chair_v01.webp',ratio:1672/940,description:'委托方发来的老屋照片。厨房、门框与阳台留在同一个画面里。',traces:true},
  {name:'厨房 · 空酱油瓶',file:'风格试图/C05_soybottle_style_S07_bilateral.webp',ratio:4/3,description:'空瓶的瓶盖下缘，两侧留着干涸的深色痕迹。'},
  {name:'门口 · 身高刻痕',file:'风格试图/C06_heightmarks_style_S02_natural.webp',ratio:4/3,description:'门框上留着几道高低不一的细线。照片没有注明每道线对应的人和年份。'},
  {name:'阳台 · 椅子',file:'风格试图/C08_oldbalcony_style_S03_upright.webp',ratio:4/3,description:'阳台墙边放着一把椅子，旁边是窗户。'}
 ];
 const $=id=>document.getElementById('album'+id[0].toUpperCase()+id.slice(1)),deck=$('deck'),assets=window.VideoSceneAssets;
 let index=0,drag=null,moved=false,request=0,visible=false;
 const cards=photos.map((p,i)=>{const card=document.createElement('div');card.className='photo-card';card.style.setProperty('--ratio',p.ratio);card.dataset.index=i;const image=document.createElement('img');image.alt=p.name;image.draggable=false;card.append(image);if(p.traces){const layer=document.createElement('img');layer.className='traces';layer.alt='';card.append(layer);}card.addEventListener('click',()=>{if(!moved&&i!==index)go(i);});$('cards').append(card);return card;});
 function prepare(i,priority='low'){
  const source=base+photos[i].file,entry=assets?.get(source,priority);
  const show=ready=>{
   if(!ready)return false;
   const image=cards[i].firstElementChild;
   if(!image.hasAttribute('src'))image.src=source;
   const layer=cards[i].querySelector('.traces');
   if(layer&&!layer.hasAttribute('src'))layer.src=base+'光线分层/C02_chair_clues_v01.svg';
   return true;
  };
  if(!entry||entry.ready){show(true);return true;}
  return entry.done.then(show);
 }
 function warmAdjacent(){for(const next of [index-1,index+1])if(photos[next])prepare(next);}
 function paint(offset=0){const width=deck.clientWidth;if(!width)return;const step=width*.46;cards.forEach((card,i)=>{const distance=i-index;const visual=distance+offset/step,abs=Math.abs(visual);const scale=Math.max(.76,1-abs*.14);card.style.transform=`translate(-50%,-50%) translateX(${distance*step+offset}px) rotate(${Math.max(-9,Math.min(9,visual*7))}deg) scale(${scale})`;card.style.opacity=abs>1.7?'0':String(Math.max(.35,1-abs*.48));card.style.zIndex=String(10-Math.round(abs*3));card.style.visibility=Math.abs(distance)>2?'hidden':'visible';card.inert=Math.abs(distance)>1;card.setAttribute('aria-hidden',String(i!==index));});}
 function updateLabels(){document.getElementById('photoHeading').textContent='委托材料 · '+photos[index].name;document.getElementById('intro').textContent=photos[index].description;$('open').hidden=index===0;}
 function go(next){
  next=Math.max(0,Math.min(photos.length-1,next));
  const ticket=++request;
  const finish=ready=>{
   if(ticket!==request||!visible)return;
   assets?.status(deck,ready?'':'照片暂未加载成功，请再试一次。');
   if(!ready)return;
   index=next;paint();$('previous').disabled=index===0;$('next').disabled=index===photos.length-1;$('position').textContent=`${index+1} / ${photos.length}`;updateLabels();warmAdjacent();window.VIDEO_NODE_ONE?.albumChanged(index);
  };
  const ready=prepare(next,'high');
  if(ready===true)finish(true);
  else {paint();assets?.status(deck,'正在加载照片…');ready.then(finish);}
 }
 $('previous').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);
 deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}if(e.key==='Home'){e.preventDefault();go(0);}if(e.key==='End'){e.preventDefault();go(photos.length-1);}});
 deck.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};moved=false;});
 deck.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.horizontal){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;return;}if(Math.abs(dx)<8)return;drag.horizontal=true;moved=true;deck.setPointerCapture(e.pointerId);deck.classList.add('dragging');}let shift=dx;if((index===0&&dx>0)||(index===photos.length-1&&dx<0))shift*=.24;paint(shift);});
 function release(e,cancelled=false){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,shouldFlip=!cancelled&&drag.horizontal&&Math.abs(dx)>Math.min(65,deck.clientWidth*.12);drag=null;deck.classList.remove('dragging');if(deck.hasPointerCapture(e.pointerId))deck.releasePointerCapture(e.pointerId);go(index+(shouldFlip?(dx<0?1:-1):0));setTimeout(()=>{moved=false;},0);}
 deck.addEventListener('pointerup',e=>release(e));deck.addEventListener('pointercancel',e=>release(e,true));deck.addEventListener('lostpointercapture',e=>{if(drag)release(e,true);});new ResizeObserver(()=>paint()).observe(deck);
 $('open').onclick=()=>{if(index>0)window.VideoExploration.open(['','bottle','marks','wear'][index]);};
 window.VideoAlbum={sync(data){
  const target=data.active?['','bottle','marks','wear'].indexOf(data.active):data.index;
  const next=Number.isInteger(target)?Math.max(0,Math.min(3,target)):0;
  if(!data.visible){visible=false;request++;index=next;assets?.status(deck,'');return;}
  if(!visible||next!==index){visible=true;go(next);return;}
  paint();updateLabels();
 }};
})();
