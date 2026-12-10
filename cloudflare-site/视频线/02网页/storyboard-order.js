(() => {
 'use strict';
 const api=()=>window.VIDEO_PERCEPTION_BRIDGE;
 const bridge=()=>window.VIDEO_NODE_TWO;
 const initial=['bottle','marks'];
 const names={bottle:'空瓶',marks:'刻线'};
 const ids=which=>which==='marks'?['marks','bottle']:initial;
 function available(s){
  if(s.stage!=='storyboardResult'||s.nodeTwo.choice!=='A'||s.nodeTwo.orderVersion!==1||
    s.nodeThree.deliverySent||s.nodeThree.deliverySending)return false;
  const pair=window.VideoRecords.frames(s).slice(1,3);
  return initial.every(id=>pair.some(frame=>frame.id===id));
 }
 function pending(s){return available(s)&&(!s.nodeTwo.orderDecision||!!s.nodeTwo.orderDraft);}
 function reorder(frames,first){
  const pair=ids(first).map(id=>frames.find(f=>f.id===id));
  if(pair.some(f=>!f))return frames;
  let index=0;
  return frames.map(f=>initial.includes(f.id)?pair[index++]:f);
 }
 function frames(s){
  const saved=window.VideoRecords.frames(s);
  return available(s)&&s.nodeTwo.orderDraft?reorder(saved,s.nodeTwo.orderDraft.first):saved;
 }
 function redraw(patch,focus){
  bridge().update(patch);
  api().render();
  const target=document.querySelector(focus);
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest'});
 }
 function edit(){
  const s=api().getState();
  if(!available(s))return;
  redraw({orderDraft:{first:s.nodeTwo.orderDecision?.first??'bottle'},activeFrame:1,detail:null},'[data-order-action=swap]');
 }
 function commit(method){
  const s=api().getState(),two=s.nodeTwo;
  if(!available(s)||(method==='self'&&!two.orderDraft))return;
  const first=method==='self'?two.orderDraft.first:'bottle';
  const decision={method,first};
  const previous=two.orderDecision;
  const changed=!previous||previous.method!==method||previous.first!==first;
  const history=changed?[...(two.orderHistory||[]),decision]:two.orderHistory;
  bridge().update({orderDecision:decision,orderHistory:history,orderDraft:null,activeFrame:1,detail:null,
    finalComposition:reorder(window.VideoRecords.frames(s),first),compositionVersion:1,
    finalShots:reorder(two.finalShots,first)});
  if(changed)window.VideoMascotMotion.orderDecision(decision);
  api().render();
  document.getElementById('finishStoryboard').focus({preventScroll:true});
 }
 function element(tag,label,cls){
  const node=document.createElement(tag);if(label)node.textContent=label;if(cls)node.className=cls;return node;
 }
 function button(label,key,action){
  const node=element('button',label);node.type='button';node.dataset.orderAction=key;node.onclick=action;return node;
 }
 function paint(root,s){
  const old=root.querySelector('.sbw-order');
  const scene=root.closest('.scene-window'),oldBack=scene?.querySelector('[data-order-action=back]');
  if(!available(s)){old?.remove();oldBack?.remove();return;}
  const {orderDraft,orderDecision}=s.nodeTwo;
  const key=orderDraft?'compare:'+orderDraft.first+(orderDraft.swapped?'|swapped':''):orderDecision?'saved':'choose';
  if(old?.dataset.orderStep===key)return;
  oldBack?.remove();
  const panel=element('section',null,'sbw-order');panel.dataset.orderStep=key;
  panel.setAttribute('aria-label','中段镜头顺序');
  if(orderDecision&&!orderDraft){
   panel.classList.add('sbw-order-saved');
   panel.append(button('重看中段顺序','edit',edit));
  }else if(orderDraft){
   panel.append(element('h4','比较中段顺序'));
   const line=element('p','当前顺序：'+ids(orderDraft.first).map(id=>names[id]).join(' → '),'sbw-order-readout');
   line.setAttribute('aria-live','polite');panel.append(line);
   panel.append(element('p','点「交换顺序」试另一种衔接，想保留当前顺序就确认。','sbw-order-guide'));
   const actions=element('div',null,'sbw-order-actions');
   const swap=button('交换顺序','swap',()=>redraw({
    orderDraft:{first:ids(orderDraft.first)[1],swapped:true},activeFrame:1,detail:null
   },'[data-order-action=swap]'));
   const confirm=button('确认这个顺序','confirm',()=>commit('self'));
   (orderDraft.swapped?confirm:swap).dataset.storyboardOrderHint=orderDraft.swapped?'confirm':'swap';
   const back=button('返回分镜顺序','back',()=>redraw({orderDraft:null,activeFrame:1,detail:null},
    orderDecision?'[data-order-action=edit]':'[data-order-action=compare]'));
   actions.append(swap,confirm);
   if(scene){back.classList.add('scene-return');scene.append(back);}
   else actions.append(back);
   panel.append(actions);
  }else{
   panel.append(element('h4','确定中段顺序'),element('p','AI 草案 · 空瓶 → 刻线','sbw-order-readout'));
   const choices=element('div',null,'sbw-order-choices');choices.dataset.storyboardOrderHint='choice';
   choices.append(button('自己比较镜头顺序','compare',edit),button('沿用 AI 顺序','delegate',()=>commit('delegated')));
   panel.append(choices);
  }
  old?.remove();
  if(key==='saved')root.querySelector('[data-sbw=next]').before(panel);
  else root.querySelector('[data-sbw=notes]').prepend(panel);
 }
 window.VideoStoryboardOrder={pending,frames,paint,reorder};
})();
