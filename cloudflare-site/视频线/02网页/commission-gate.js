(() => {
 'use strict';
 // Keep an existing story save intact. Only a new experience needs the prologue.
 let accepted=new URLSearchParams(location.search).get('commission')==='accepted',hasStory=false;
 try{accepted=accepted||JSON.parse(localStorage.getItem('liuhen.video.commission.v1')||'null')?.accepted===true;}catch{}
 try{const saved=JSON.parse(localStorage.getItem('liuhen.video.node-one.v1')||'null');hasStory=saved?.version===1&&['ai','onsite'].includes(saved.route);}catch{}
 if(!accepted&&!hasStory)location.replace('commission.html');
})();
