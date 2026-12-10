(() => {
 'use strict';
 // One physical display hosts the existing applications; story data stays in its modules.
 const stages=new Set(['storyboardChoice','storyboardProcess','storyboardResult','storyboardReview','production','topic','delivery','feedback','ending']);
 let shell,display;
 function mount(){
  if(shell)return;
  shell=document.createElement('section');shell.id='workstationMonitor';shell.className='workstation-monitor';shell.setAttribute('aria-label','工作室中央显示器');
  shell.innerHTML=`<svg class="monitor-support" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="monitorArmFinish" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#727e99"/><stop offset=".45" stop-color="#48536e"/><stop offset="1" stop-color="#2d354d"/></linearGradient></defs><ellipse cx="600" cy="148" rx="84" ry="10" fill="#30384c" opacity=".18"/><path d="M500 12 L600 82 L600 137" fill="none" stroke="#30394f" stroke-width="38" stroke-linejoin="round"/><path d="M500 8 L600 78 L600 135" fill="none" stroke="url(#monitorArmFinish)" stroke-width="29" stroke-linejoin="round"/><circle cx="500" cy="12" r="22" fill="#424e68" stroke="#79869f" stroke-width="2"/><circle cx="600" cy="80" r="20" fill="#4d5a75" stroke="#74819a" stroke-width="2"/><rect x="548" y="127" width="104" height="25" rx="10" fill="#354058"/><ellipse cx="600" cy="130" rx="52" ry="12" fill="#64718b"/><path d="M550 139 Q600 157 650 139" fill="none" stroke="#72809a" stroke-opacity=".45" stroke-width="2"/></svg><div class="monitor-bezel"><div class="monitor-display"></div><span class="monitor-mark" aria-hidden="true">STUDIO</span><i class="monitor-power" aria-hidden="true"></i></div>`;
  display=shell.querySelector('.monitor-display');
  document.querySelector('#deskView .scene-window').append(shell);
 }
 function sync(s){
  mount();shell.hidden=!stages.has(s.stage);shell.dataset.stage=s.stage;
  for(const id of ['storyboardStage','topicSurface','nodeFourSurface']){const app=document.getElementById(id);if(app&&app.parentElement!==display)display.append(app);}
 }
 window.VideoWorkstationMonitor={sync};
})();

