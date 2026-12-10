(() => {
 'use strict';
 const imageBase='../03素材与提示词/影像/风格试图/';
 const common=[
  {id:'bottle',title:'空酱油瓶',image:imageBase+'C05_soybottle_style_S07_bilateral.webp',picture:'厨房位置引入，突出空瓶及瓶口痕迹。它仍与周围生活用品处于同一空间。'},
  {id:'marks',title:'门框刻痕',image:imageBase+'C06_heightmarks_style_S02_natural.webp',picture:'门框近景，保留高低不同、重叠补描的线条；不逐一标注人物，也不补写尚未确认的年份。'},
  {id:'wear',title:'阳台椅子',image:imageBase+'C02_oldhouse_chair_v01.webp',picture:'椅子与阳台周围空间同时出现，保留当前摆放关系。不叠加虚构人物或过去的动作。',crop:'balcony'}
 ];
 const texts={
  ai:{bottle:{speaker:'委托方说明',line:'搬家时，妈妈特意说这个瓶子要带走。',source:'委托照片及委托方说明',limit:'没有获得的“舍不得扔”“寄托思念”等解释不自动加入。'},marks:{speaker:'委托方',line:'有些也可能是后来给我女儿画的，具体记不清了。',source:'委托照片与委托方回复',limit:'保留“可能”“记不清”的限定，不补齐成长年表。'},wear:{speaker:'画面说明',line:'阳台墙边放着一把椅子。',source:'委托阳台照片',limit:'椅子的用途尚未确认；“晒太阳”是创作者的猜测，不作为成片中的事实或老人讲述。'}},
  onsite:{bottle:{speaker:'老人',line:'不用了。洗厨房的时候，就把它挪一挪。',source:'现场观察与老人讲述',limit:'现在的讲述不等于拍到了过去的动作，不要求重演。'},marks:{speaker:'老人',line:'这道是她的，还是后来孩子的……记混了。',source:'现场门框观察与老人讲述',limit:'保留辨认中的含混，不替当事人标定人物和年份。'},wear:{speaker:'老人',line:'下午坐一会儿，看楼下的人回来。有时候没什么事，也坐着。',source:'阳台现场观察与老人讲述',limit:'磨痕来源经老人讲述确认；不推断老人对搬家的态度。'}}
 };
 function shots(route,sawOldPhoto){return common.map(s=>({...s,...texts[route][s.id],image:route==='onsite'&&s.id!=='wear'?imageBase+'../瓶身日期与小红花20261104/'+(s.id==='bottle'?'C05_soybottle_date_v01.webp':'C06_heightmarks_flowers_v04_award_20261126.webp'):s.image,source:texts[route][s.id].source}));}
 function process(route,choice,details={}){const material=route==='ai'?'委托照片、材料附注与委托方回复':'现场观察与老人讲述';const detail=route==='ai'?'照片里的空瓶、门边高低不同的刻线，以及窗边的椅子':details.flowers?'刻线旁褪色的奖励贴纸、空瓶与阳台椅子':details.date?'瓶身上2022年的小字、门框刻线与阳台椅子':'瓶口留下的痕迹、门框刻线与椅背旁的磨痕';return choice==='A'?
  [{id:'proposal',title:'交给AI生成',text:'你将'+material+'整理后交给AI，请它生成分镜脚本，先得到一组可以继续制作的画面安排。',note:'以效率为起点：让AI组织已有材料，画面与讲述仍能逐项核对。'},
   {id:'review',title:'对照已有材料',text:'AI把材料组织成“厨房空瓶—门框刻痕—阳台椅子”的顺序。你对照已有信息确认画面与文字，保留没有问清的部分。',note:'AI生成的是制作方案，未确认的人物、年份与原因不补成事实。'},
   {id:'final',title:'整理分镜草案',text:'这组草案已按材料整理好，接下来由你确定最后一镜。',note:'把脚本起步交给AI，并将最终取舍留在实际记录里。'}]:
  [{id:'idea',title:'从细节联想',text:(route==='ai'?'虽然以AI生成影像为主要方式，你仍想自己决定画面怎样串联。':'你从现场留下的细节出发，先在脑海里组织画面。')+'从'+detail+'，你想到用物件的停留、刻线的高低和窗边的光，串起屋里的不同片段。',note:'联想落在镜头顺序、停留与衔接上，不替老人编写未讲过的经历。'},
   {id:'organize',title:'AI辅助成稿',text:'你先想象镜头从厨房的物件转向门边，再停在阳台。随后把这组画面想法交给AI，让它辅助整理景别、镜头衔接和已有讲述，形成分镜脚本。',note:'表达方向先由自己提出，AI帮助把脑海里的画面整理成制作方案。'},
   {id:'final',title:'整理分镜草案',text:'你把自己的画面思路与材料对照，由AI整理成草案，接下来确定最后一镜。',note:'同一组分镜可以有不同的形成过程，实际修改继续单独保留。'}];}
 function composition(route,finalShots,sawOldPhoto){
  const ids=['space','bottle','marks','wear'],segments=[0,1,1,2];
  return window.VideoStoryboardComposition.frames.map((f,index)=>{
   const id=ids[index],material=finalShots.find(s=>s.id===id),fallback=index?texts[route][id]:null;
   let evidence=f.material[route];
   const original=index?shots(route,sawOldPhoto).find(s=>s.id===id):null;
   if(material&&original&&((material.source&&material.source!==original.source)||(material.limit&&material.limit!==original.limit)))evidence=(material.source||original.source)+'。'+(material.limit||original.limit);
   const frame={id,segment:segments[index],title:f.title,kind:f.kind,crop:[...f.crop],image:imageBase+'C02_oldhouse_chair_v01.webp',clues:'../03素材与提示词/影像/光线分层/C02_chair_clues_v01.svg',picture:f.purpose,intent:f.intent,connection:f.connection,speaker:material?.speaker||fallback?.speaker||'',line:material?.line||fallback?.line||f.sound[route][0][1],source:material?.source||fallback?.source||'老屋全景照片',limit:material?.limit||fallback?.limit||'声音为拟定安排',materialText:evidence};
   if(id==='bottle'||id==='marks'){frame.image=material?.image||original.image;frame.clues='';frame.crop=[0,0,1672,940];frame.kind='近景';frame.title=id==='bottle'?'空瓶近景':'刻线近景';frame.picture=id==='bottle'?'你靠近台面上的空瓶，保留瓶口痕迹和相邻的碗罐。':'你靠近门框上的刻线，保留高低与相邻木面的关系。';}
   return frame;
  });
 }
 window.VideoNodeTwoContent={shots,process,composition};
})();
