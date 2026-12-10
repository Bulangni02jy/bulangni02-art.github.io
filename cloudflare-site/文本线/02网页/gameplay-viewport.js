/* Keep both story lines at the same caption edge instead of allowing focus to choose the crop. */
(()=>{
 let frame=0;
 function align(){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   const text=document.querySelector('.experience-page .scene-window');
   const view=[...document.querySelectorAll('#deskView,#exploreView')].find(e=>e.getClientRects().length);
   const scene=text||view?.querySelector('.scene-window');
   const panel=text?document.querySelector('.experience-page .interaction-panel'):view?.querySelector('.story-panel');
   if(!scene||!panel||!panel.getClientRects().length||panel.inert||scene.classList.contains('is-paused'))return;
   const pairedLayout=text?.closest('.story-layout')||view;
   if(pairedLayout&&getComputedStyle(pairedLayout).display==='grid'){
    if(window.scrollY)window.scrollTo({top:0,behavior:'instant'});
    return;
   }
   const rect=panel.getBoundingClientRect();
   const target=rect.height>innerHeight-32?rect.top+scrollY-16:rect.bottom+scrollY-innerHeight;
   window.scrollTo({top:Math.max(0,target),behavior:'instant'});
  });
 }
 window.GameplayViewport={align};
 addEventListener('resize',align);
 addEventListener('pageshow',align);
 align();
})();
