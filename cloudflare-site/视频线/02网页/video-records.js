(() => {
 'use strict';
 const validFrame=f=>!!f&&typeof f==='object'&&!Array.isArray(f)&&['id','title','image'].some(k=>typeof f[k]==='string'&&f[k].length);
 const hasSnapshot=s=>Array.isArray(s.nodeTwo?.finalComposition)&&(s.nodeTwo.finalComposition.length>0||s.nodeTwo.compositionVersion>=1);
 function frames(s){
  if(hasSnapshot(s))return s.nodeTwo.finalComposition.filter(validFrame);
  const shots=s.nodeTwo?.finalShots;
  if(!Array.isArray(shots)||!shots.some(validFrame)||!['ai','onsite'].includes(s.route))return [];
  // Legacy compatibility is read-only: never write a reconstructed version back.
  return window.VideoNodeTwoContent.composition(s.route,shots.filter(validFrame),s.exploration?.sawOldPhoto);
 }
 function warning(s){const raw=s.nodeTwo?.finalComposition;return Array.isArray(raw)&&raw.some(f=>!validFrame(f))?'部分分镜暂时无法读取，其他记录仍可查看。原有记录已保留。':'';}
 function crop(f){return Array.isArray(f.crop)&&f.crop.length===4&&f.crop.every(Number.isFinite)&&f.crop[2]>0&&f.crop[3]>0?f.crop:[0,0,1672,940];}
 window.VideoRecords={frames,warning,crop,hasSnapshot};
})();
