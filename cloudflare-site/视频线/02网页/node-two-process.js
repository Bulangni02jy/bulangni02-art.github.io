(() => {
 'use strict';
 const bridge=window.VIDEO_NODE_TWO,content=window.VideoNodeTwoContent,ns='http://www.w3.org/2000/svg';
 let root,lastReveal=-1,lastChoice=null;
 const groups=[[0],[1,2],[3]],labels=['进入空间','留下的细节','阳台的椅子'];
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
 function crop(frame){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',frame.crop.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',frame.title+' · 构图计划');for(const href of [frame.image,frame.clues].filter(Boolean)){const image=document.createElementNS(ns,'image');for(const [k,v]of Object.entries({href,x:0,y:0,width:1672,height:940}))image.setAttribute(k,v);svg.append(image);}return svg;}
 function select(segment){bridge.update({processFocus:segment});render(bridge.getState());}
 function render(s){
  if(!root){root=node('section');root.id='processWorkbench';root.setAttribute('aria-label','画面与声音草案');document.getElementById('storyboardStage').append(root);}
  const step=s.nodeTwo.step,choice=s.nodeTwo.choice,steps=content.process(s.route,choice,s.exploration.details),frames=content.composition(s.route,s.nodeTwo.finalShots,s.exploration.sawOldPhoto),revealed=Number.isInteger(s.nodeTwo.processReveal)?Math.max(0,Math.min(3,s.nodeTwo.processReveal)):3,focus=Math.max(0,Math.min(revealed-1,s.nodeTwo.processFocus||0)),fresh=lastChoice===choice&&revealed===lastReveal+1?revealed-1:-1;lastReveal=revealed;lastChoice=choice;
  root.replaceChildren();root.dataset.step=step;root.dataset.revealed=revealed;root.dataset.choice=choice;
  const head=node('header','pw-head'),heading=node('div');heading.append(node('small','',choice==='A'?'交给AI生成 · 以已有材料起步':'从细节联想 · AI辅助成稿'),node('h2','','几处关键分镜的安排'));head.append(heading);
  const flow=node('ol','pw-flow');steps.forEach((item,i)=>{const li=node('li','',String(i+1).padStart(2,'0')+' '+item.title);if(i===step)li.setAttribute('aria-current','step');if(i<step)li.className='passed';flow.append(li);});head.append(flow);root.append(head);
  const body=node('div','pw-body'),timeline=node('section','pw-timeline');timeline.setAttribute('aria-label','三段画面与对应声音');
  const ruler=node('div','pw-ruler');ruler.append(node('span','','片段顺序'),node('span','',step===2?'材料对应 · 制作计划':'草案 · 可对照来源'));timeline.append(ruler);
  const images=node('div','pw-track pw-pictures');images.append(node('span','pw-track-label','画面'));
  groups.forEach((indices,i)=>{
   const shown=i<revealed,button=node('button','pw-clip'+(shown?'':' is-covered')+(i===fresh?' is-new':''));button.type='button';button.dataset.processSegment=i;button.disabled=!shown;button.setAttribute('aria-pressed',String(shown&&i===focus));button.setAttribute('aria-label',shown?'查看第'+(i+1)+'段 '+labels[i]:'第'+(i+1)+'段 · 待展开');
   const strip=node('span','pw-strip');if(shown)indices.forEach((n,k)=>{if(k){const arrow=node('span','pw-cut','→');arrow.setAttribute('aria-label','接着切到');strip.append(arrow);}const shot=node('span','pw-single-shot');shot.dataset.frame=frames[n].id;shot.append(crop(frames[n]),node('small','pw-shot-number','镜头'+(n+1)+' · '+(n===1?'空瓶近景':n===2?'刻线近景':frames[n].title)));strip.append(shot);});else{strip.append(node('span','pw-question','？'));strip.setAttribute('aria-hidden','true');}
   button.append(strip,node('span','pw-clip-title',String(i+1).padStart(2,'0')+' '+(shown?labels[i]:'待展开')));button.onclick=()=>select(i);images.append(button);
  });timeline.append(images);
  const voices=node('div','pw-track pw-voices');voices.append(node('span','pw-track-label','声音\n／字幕'));
  groups.forEach((indices,i)=>{const block=node('div','pw-voice');block.dataset.segmentLabel=labels[i];if(i===focus&&i<revealed)block.classList.add('selected');if(i>=revealed){block.classList.add('is-covered');block.append(node('small','','等待画面展开'));voices.append(block);return;}for(const n of indices){const frame=frames[n],part=node('div');part.append(window.VideoSpeakerIcons.render(node('small'),frame.speaker||'开头留白',n===1?'厨房 · ':n===2?'门边 · ':''),node('p','',frame.speaker?'“'+frame.line+'”':frame.line));block.append(part);}voices.append(block);});timeline.append(voices);
  timeline.append(node('p','pw-timeline-note',revealed===0?'画面与声音将一起展开，已展开的段落可点击回看。':'四个镜头分为三个段落；第二段先呈现空瓶，再切到刻线，按顺序播放。'));
  const inspector=node('aside','pw-inspector');inspector.setAttribute('aria-label','当前片段说明');inspector.append(node('small','',step===1?'对照材料来源':step===2?'本路线的制作安排':'当前片段'),node('h3','',revealed?labels[focus]:'待展开的分镜'));
  if(revealed===0){inspector.append(node('h4','','从第一段开始'),node('p','','你先用全景交代老屋的位置，再把物件和相关讲述接在一起。'));}
  else if(step===0){inspector.append(node('h4','','表达重点'),node('p','',groups[focus].map(n=>window.VideoCaptions.plan(frames[n])).join(' ')));}
  else for(const n of groups[focus]){const frame=frames[n];inspector.append(node('h4','',frame.title),node('p','',frame.id==='space'?'以老屋全景照片作为构图参考；声音为拟定安排。':frame.source+'。'+frame.limit));}
  const review=node('button','pw-source','对照这段材料 ↗');review.type='button';review.hidden=revealed===0;review.onclick=()=>bridge.openMaterial(focus===0?null:focus===1?'bottle':'wear');inspector.append(review);body.append(timeline,inspector);root.append(body);
  const foot=node('footer','pw-foot');foot.append(node('span','',(step===0?'第四天上午，从本轮材料开始。':choice==='B'?(step===1?'经过中午的构思，下午由工具整理画面与声音。':'傍晚逐项核对画面、字幕与来源，夜间确认这组安排。'):s.route==='onsite'?(step===1?'中午开始整理现场讲述，下午逐段对照观察记录。':'傍晚完成现场记录与分镜的对应核对。'):(step===1?'中午，对照委托材料筛选草案。':'下午，完成这组分镜的核对与确认。'))+' '+steps[step].note),node('span','pw-status',revealed===0?'点击下一步，展开第一段':step===2?'准备进入分镜工作台':'已展开的画面可点击回看'));root.append(foot);
  document.getElementById('storyboardProcessText').textContent=window.VideoCaptions.process(s,revealed,focus,step);
  document.getElementById('storyboardProcessNext').textContent=revealed<3?'下一步 · 展开第'+(revealed+1)+'段 ›':'进入分镜工作台 ›';
 }
 window.VideoStoryboardProcess={render};
})();
