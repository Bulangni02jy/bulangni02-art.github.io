(() => {
 'use strict';
 const KEY='liuhen.video.commission.v1',scene=document.getElementById('folderScene'),paper=document.getElementById('briefPaper'),front=document.getElementById('folderFront'),hint=document.getElementById('folderHint');
 let state={accepted:false,extracted:false,reading:false},drag=null,suppressClick=false;
 try{state.accepted=JSON.parse(localStorage.getItem(KEY)||'null')?.accepted===true;}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({accepted:state.accepted}));}catch{}};
 function paint(){scene.classList.toggle('is-extracted',!!state.extracted);hint.textContent='点击纸页，读一读这次的拍摄任务 ↗';}
 function warmWorkspace(){
  const blinds='assets/ui/window-blinds/';
  const images=['../03素材与提示词/影像/场景光照V04/studio_morning_v04.webp',...[
   'WB-01_fixed-window-frame-web-v2.webp','WB-02_closed-slats-body-web-v2.webp','WB-03_open-stacked-slats-web-v2.webp','WB-04_pull-cord-handle.webp'
  ].map(file=>blinds+file)];
  const pending=images.map(src=>window.VideoSceneAssets?.get(src).done);
  Promise.allSettled(pending).then(()=>window.warmOpeningScore?.());
 }
 function open(){if(dialog.open)return;warmWorkspace();if(!state.extracted)window.CommissionSound?.play();state.extracted=true;state.reading=true;save();paint();dialog.showModal();document.getElementById('closeBrief').focus();}
 function close(){
  state.reading=false;save();paper.focus();
 }
 const dialog=window.CommissionBrief.create({onAccept:enter,onClose:close,onTurn:()=>window.CommissionSound?.turnPage()});
 scene.addEventListener('pointermove',()=>scene.classList.add('is-interactive'),{once:true});
 document.addEventListener('keydown',()=>scene.classList.add('is-interactive'),{once:true});
 front.onclick=()=>{scene.classList.add('is-interactive');scene.classList.toggle('is-open');paper.focus();};
 paper.onclick=()=>{if(suppressClick){suppressClick=false;return;}open();};
 paper.addEventListener('pointerdown',event=>{if(event.button!==0)return;drag={x:event.clientX,y:event.clientY,dx:0,dy:0,moved:false,extracted:state.extracted};paper.setPointerCapture(event.pointerId);});
 paper.addEventListener('pointermove',event=>{if(!drag)return;drag.dx=Math.max(-140,Math.min(140,event.clientX-drag.x));drag.dy=Math.max(-260,Math.min(45,event.clientY-drag.y));if(Math.hypot(drag.dx,drag.dy)>7)drag.moved=true;if(!drag.moved)return;if(!drag.extracted&&!drag.sounded&&drag.dy<-55){drag.sounded=true;window.CommissionSound?.play();}scene.classList.add('is-dragging','is-open');paper.style.setProperty('--drag-x',drag.dx+'px');paper.style.setProperty('--drag-y',drag.dy+'px');});
 function release(event,cancelled=false){if(!drag)return;const moved=drag.moved;state.extracted=cancelled?drag.extracted:drag.extracted||(moved&&drag.dy<-55);drag=null;scene.classList.remove('is-dragging');paper.style.removeProperty('--drag-x');paper.style.removeProperty('--drag-y');if(paper.hasPointerCapture(event.pointerId))paper.releasePointerCapture(event.pointerId);suppressClick=moved;save();paint();}
 paper.addEventListener('pointerup',event=>release(event));paper.addEventListener('pointercancel',event=>release(event,true));
 paper.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){suppressClick=false;}});
 function enter(){state.accepted=true;state.reading=false;save();document.body.classList.add('is-entering');const next='index.html?commission=accepted';window.CommissionSound?.handoffOpening?.(next);location.href=next;}
 paint();
})();
