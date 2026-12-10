(() => {
 'use strict';
 const scene=document.getElementById('scene');
 const nav=document.createElement('nav');nav.className='home-functions';nav.setAttribute('aria-label','首页功能');
 nav.innerHTML='<button type="button" id="home-help-open" aria-haspopup="dialog" aria-controls="home-help">玩法</button><button type="button" data-message-sound aria-pressed="true" aria-label="背景音乐与提示音开关">声音开</button><details class="scene-volume" data-scene-volume><summary aria-label="调节音量">音量</summary><label class="scene-volume-panel"><span>总音量 <output data-volume-value>100%</output></span><input type="range" min="0" max="100" step="1" value="100" data-master-volume aria-label="总音量"></label></details>';
 scene.append(nav);
 nav.append(document.getElementById('pause'),document.getElementById('replay-intro'));
 const dialog=document.createElement('dialog');dialog.id='home-help';dialog.className='home-help';dialog.setAttribute('aria-labelledby','home-help-title');
 dialog.innerHTML='<h2 id="home-help-title">怎样进入这个世界</h2><p>点击「开始体验」，拉开帘幕。</p><p>靠近信封或场记板，看看它们的回应。点击信封，接手文字约稿；点击场记板，接手影像委托。</p><p>故事中的操作提示会引导你继续。返回首页后，可以再次选择入口，保留已有体验进度。</p><p>右上角可开关声音、调节音量，也可以暂停首页动效或重看开场。</p><footer><button type="button" id="home-help-close">返回画面</button></footer>';
 document.body.append(dialog);
 document.getElementById('home-help-open').onclick=()=>dialog.showModal();
 document.getElementById('home-help-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 const soundButton=nav.querySelector('[data-message-sound]');
 function soundLabel(){soundButton.textContent=soundButton.getAttribute('aria-pressed')==='true'?'声音开':'声音关'}
 new MutationObserver(soundLabel).observe(soundButton,{attributes:true,attributeFilter:['aria-pressed']});
 // Keyboard activation is also an eligible first gesture; the shared controller handles mouse/touch clicks.
 document.addEventListener('keydown',e=>{if(!e.isTrusted||!['Enter',' '].includes(e.key)||!window.MessageSound?.enabled())return;window.MessageSound.setActive(false);window.MessageSound.setActive(true)});
})();
