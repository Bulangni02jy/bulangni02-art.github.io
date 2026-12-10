(() => {
 'use strict';
 const P=window.PerceptionJourney,api=()=>window.VIDEO_PERCEPTION_BRIDGE;
 function journey(){const s=api().getState();return s.perceptionJourney ||= P.normalize(null);}
 function save(){api()?.save();}
 function variants(s,index){return index===0?window.VideoBalconyShots.variants(s):[];}
 function offer(index,onDone=()=>api().render()){
  if(index!==0)return;
  if(journey().pending===0){journey().pending=null;save();}
  if(window.VideoStoryboardOrder)window.VideoBalconyShots.openMethods(onDone);
  else window.VideoBalconyShots.open(onDone);
 }
 function sync(s){if(!api())return;const balcony=window.VideoBalconyShots;if(balcony.isOpen()&&s.stage!=='storyboardResult')balcony.close();if(balcony.isOpen()){balcony.mount(document.querySelector('.monitor-display'));if(!window.VideoCaptionBacktrack)document.getElementById('deskPanel').inert=true;}if(s.stage==='storyboardResult'&&s.nodeTwo.balconyDraft?.open&&!balcony.isOpen()&&!P.isOpen())setTimeout(()=>{
  const current=api().getState(),draft=current.nodeTwo.balconyDraft;
  if(current.stage!=='storyboardResult'||!draft?.open)return;
  if(draft.method)balcony.openMethods();
  else balcony.open(undefined,draft.viaMethods===true);
 },0);if(P.isOpen()&&!['storyboardResult','delivery'].includes(s.stage))P.closeReview();if(P.isOpen()){P.mountReview(document.querySelector('.monitor-display'));document.getElementById('deskPanel').inert=true;}const j=journey();document.querySelectorAll('#videoMascot').forEach(root=>window.VideoMascotMotion.sync(s,root));
  document.querySelectorAll('.delivery-preflight').forEach(n=>n.remove());if(j.pending===1){j.pending=null;save();}
  if(j.pending!==null&&!document.querySelector('.perception-review[open]'))setTimeout(()=>offer(j.pending),0);
  if(s.stage==='ending'){const old=document.querySelector('img.ve-mascot');if(old){const root=P.createRoot('assets/mascot');root.classList.remove('v-mascot');root.classList.add('ve-mascot');old.replaceWith(root);}const root=document.querySelector('.ve-mascot');if(root)window.VideoMascotMotion.sync(s,root);
  }
 }
 window.VideoPerception={offer,sync,variants,journey,save};
})();
