(() => {
 'use strict';
 let root,observing=false;
 // Current content, never path scores, AI counts or a text-line ending modifier.
 function resolve(s,context={}){
  const responsive=(s.stage==='explore'&&!!s.exploration?.active)||['storyboardProcess','storyboardResult','storyboardReview'].includes(s.stage)||(s.stage==='feedback'&&['chat','photo','chair','balcony'].includes(s.nodeFour?.view));
  return {state:responsive?'responsive':'companion',paused:!!context.paused,hidden:s.stage==='ending'};
 }
 function sync(s){
  if(!s)return;
  if(!root){
   root=document.createElement('aside');root.id='videoMascot';root.className='v-mascot';root.setAttribute('role','img');root.setAttribute('aria-label','安静陪伴在场的吉祥物');
   const layer=(name,cls)=>`<img class="vm-part ${cls}" src="assets/mascot/mascot-${name}.webp" alt="" draggable="false">`;
   const points=[[366,437,16,3.4,0],[190,455,14,5.1,-1.3],[294,467,16,6.8,-2.6],[227,497,15,4.4,-.2],[347,513,16,6.1,-1.5],[161,523,13,3.7,-2.8],[279,550,17,5.4,-.4],[237,592,15,7.1,-1.7],[342,605,16,4.7,-3],[159,604,12,6.4,-.6],[405,635,18,4,-1.9],[198,641,15,5.7,-3.2],[271,662,15,7.4,-.8],[134,679,12,5,-2.1],[368,695,18,6.7,-3.4],[199,711,14,4.3,-1],[300,715,17,6,-2.3]];
   root.innerHTML=`<div class="vm-breath" aria-hidden="true">${layer('body-base','vm-body')}${layer('ear-left','vm-ear vm-ear-left')}${layer('ear-right','vm-ear vm-ear-right')}${layer('ear-joints','vm-joints')}<div class="vm-gaze">${layer('eyes-open','vm-eyes')}</div>${layer('mouth-neutral','vm-mouth')}<div class="vm-lights">${points.map(([x,y,r,d,delay])=>`<i style="left:${x/543*100}%;top:${y/837*100}%;width:${r*2/543*100}%;--vm-duration:${d}s;--vm-delay:${delay}s"></i>`).join('')}</div></div>`;
  }
  const covered=document.body.classList.contains('materials-open')||!!document.querySelector('dialog[open]');
  const paused=document.hidden||covered||document.body.classList.contains('desk-paused')||document.body.classList.contains('blinds-paused')||!!s.exploration?.paused;
  const status=resolve(s,{covered,paused});
  const parent=document.querySelector((s.stage==='explore'?'#exploreView':'#deskView')+' .scene-window');
  if(parent&&root.parentElement!==parent)parent.append(root);
  root.hidden=status.hidden;root.dataset.state=status.state;root.dataset.paused=String(status.paused);
  if(!observing){
   observing=true;const refresh=()=>sync(window.VIDEO_NODE_FOUR?.getState());
   const observer=new MutationObserver(refresh);observer.observe(document.body,{attributes:true,attributeFilter:['class','data-stage']});
   const materials=document.getElementById('materialsDrawer');if(materials)observer.observe(materials,{attributes:true,attributeFilter:['hidden']});
   document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
   document.addEventListener('visibilitychange',refresh);
  }
 }
 window.VideoMascot={resolve,sync};
})();
