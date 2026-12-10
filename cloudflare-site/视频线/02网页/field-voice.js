(() => {
 'use strict';
 const base=new URL('assets/audio/',document.currentScript.src);
 const steps={bottle:{1:'bottle-line-1',3:'bottle-line-2'},marks:{1:'marks-line-1',3:'marks-line-2'},wear:{2:'balcony-line-1',4:'balcony-line-2'}};
 // Leave a little room tone before each line without making the click feel unresponsive.
 const lead={'bottle-line-1':.63,'bottle-line-2':.68,'marks-line-2':.91,'balcony-line-1':.65,'balcony-line-2':1.10,flowers:.05};
 const media=new Map();
 let player=null;
 function stop(){if(player){player.pause();player=null;window.MessageSound?.syncVoiceVolume?.();}}
 function prepare(clip){
  if(media.has(clip))return media.get(clip);
  const audio=new Audio();
  audio.preload='auto';
  const versions={'marks-line-1':'elder-marks-line-1-soft-v03.wav','marks-line-2':'elder-marks-line-2-level-v03.wav'};
  const file=versions[clip]??'elder-'+clip+'-v02.mp3';
  audio.src=new URL(file,base);
  audio.addEventListener('error',()=>media.delete(clip),{once:true});
  for(const event of ['play','pause','ended','error'])audio.addEventListener(event,()=>window.MessageSound?.syncVoiceVolume?.());
  media.set(clip,audio);
  audio.load();
  return audio;
 }
 function sync({route,active,step,autoplay=false}){
  stop();const detail=window.VideoFieldDetails?.snapshot().detailView;
  const clip=detail?(detail.id==='flowers'&&detail.step===2?'flowers':null):steps[active]?.[step];
  if(route!=='onsite'||!clip||window.MessageSound?.enabled()===false)return;
  const audio=prepare(clip);player=audio;
  audio.currentTime=lead[clip]??0;
  audio.volume=(window.MessageSound?.volume()??100)/100;
  if(autoplay&&!document.hidden&&!document.body.matches('.desk-paused,.blinds-paused'))audio.play().catch(()=>{
   if(player!==audio)return;
   const retry=document.createElement('button');retry.type='button';retry.textContent='播放这句讲述';retry.className='field-voice-retry';retry.onclick=()=>{if(player===audio){if(audio.error){retry.remove();sync({route,active,step,autoplay:true});}else audio.play().then(()=>retry.remove()).catch(()=>{});}};document.getElementById('softText').append(retry);
  });
 }
 document.addEventListener('click',e=>{if(e.target.closest('#blindCord,#deskCord'))stop();},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 window.VideoFieldVoice={sync,stop,warm(route,id){
  if(route!=='onsite'||!steps[id]||window.MessageSound?.enabled()===false)return;
  Object.values(steps[id]).forEach(prepare);
  if(id==='marks')prepare('flowers');
 },warmFirstLines(){
  if(window.MessageSound?.enabled()===false)return;
  for(const clips of Object.values(steps))prepare(Object.values(clips)[0]);
 },getPlayer:()=>player};
})();

