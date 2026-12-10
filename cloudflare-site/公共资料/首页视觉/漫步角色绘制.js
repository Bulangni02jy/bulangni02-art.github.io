(() => {
  const data=window.JOURNEY_ACTOR_DATA;
  const lightPoints=[[.49,.515,.88,3.4,.15,0],[.61,.565,.70,4.7,1.3,1],[.39,.605,.80,3.9,2.5,2],[.52,.665,1,5.2,.7,0],[.63,.72,.72,3.1,1.7,1],[.43,.77,.65,4.4,3.6,2],[.56,.825,.82,5.6,2.2,1],[.36,.705,.62,4.9,.5,2]];
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const image=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src});
  class JourneyActor {
    constructor(){this.tiles={};this.ready=this.load()}
    async load(){
      await Promise.all(Object.entries(data).map(async([key,entry])=>{
        const [base,eyes]=await Promise.all([image(entry.file),image(entry.eyeFile)]);
        this.tiles[key]=entry.frames.map((meta,index)=>{
          const tile=document.createElement('canvas');tile.width=384;tile.height=512;
          const context=tile.getContext('2d'),cw=base.width/4,ch=base.height/entry.rows;
          context.drawImage(base,index%4*cw,Math.floor(index/4)*ch,cw,ch,0,0,384,512);
          const eyeTile=document.createElement('canvas');eyeTile.width=384;eyeTile.height=512;
          const e=eyeTile.getContext('2d'),ew=eyes.width/4,eh=eyes.height/entry.rows;
          e.drawImage(eyes,index%4*ew,Math.floor(index/4)*eh,ew,eh,0,0,384,512);
          const mask=document.createElement('canvas');mask.width=384;mask.height=512;
          const m=mask.getContext('2d');
          for(const eye of meta.eyes){
            m.save();m.translate(eye.x*384,eye.y*512);
            m.scale(eye.w*192+5,eye.h*256+5);
            const gradient=m.createRadialGradient(0,0,0,0,0,1);
            gradient.addColorStop(0,'#000');gradient.addColorStop(.72,'#000');gradient.addColorStop(1,'#0000');
            m.fillStyle=gradient;m.beginPath();m.arc(0,0,1,0,Math.PI*2);m.fill();m.restore();
          }
          e.globalCompositeOperation='destination-in';e.drawImage(mask,0,0);
          return {tile,eyeTile,meta};
        });
      }));
    }
    draw(ctx,options){
      const {key,index,x,y,width,vivid,clock,reduced}=options;
      const tile=this.tiles[key][index],meta=tile.meta,height=width*512/384;
      const eyeX=key==='front'?(meta.eyes[0].x+meta.eyes[1].x)/2:.5;
      const rect={x:x-eyeX*width,y:y-meta.foot*height,width,height};
      ctx.save();ctx.translate(x,y+2);ctx.scale(width*.42,width*.043);
      const shadow=ctx.createRadialGradient(0,0,.05,0,0,1);shadow.addColorStop(0,'#72658070');shadow.addColorStop(.6,'#87718c35');shadow.addColorStop(1,'#87718c00');
      ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
      ctx.save();ctx.filter=`saturate(${.36+.64*vivid})`;
      ctx.drawImage(tile.tile,rect.x,rect.y,rect.width,rect.height);ctx.restore();
      // Only the eye layer is restored, so blue eyes do not gray with the body.
      ctx.drawImage(tile.eyeTile,rect.x,rect.y,rect.width,rect.height);
      this.mouth(ctx,rect,meta,vivid);
      this.lights(ctx,rect,vivid,reduced?0:clock,key==='front');
      return rect;
    }
    mouth(ctx,rect,meta,vivid){
      const flat=[.018,-.0015,-.0015,.0015],round=[.009,-.0065,-.014,.016],smile=[.018,-.004,.004,.017];
      const a=vivid<.55?flat:round,b=vivid<.55?round:smile,t=ease(vivid<.55?vivid/.55:(vivid-.55)/.45);
      const p=a.map((v,i)=>mix(v,b[i],t)*rect.width);
      const angle=Math.atan2((meta.eyes[1].y-meta.eyes[0].y)*rect.height,(meta.eyes[1].x-meta.eyes[0].x)*rect.width);
      ctx.save();ctx.translate(rect.x+meta.mouth[0]*rect.width,rect.y+meta.mouth[1]*rect.height);ctx.rotate(angle);
      ctx.fillStyle='#648ccb';ctx.beginPath();ctx.moveTo(-p[0],p[1]);ctx.quadraticCurveTo(0,p[2],p[0],p[1]);ctx.quadraticCurveTo(0,p[3],-p[0],p[1]);ctx.fill();
      if(vivid<.2){ctx.globalAlpha=(.2-vivid)/.2;ctx.strokeStyle='#648ccb';ctx.lineWidth=Math.max(1.4,rect.width*.005);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-p[0],0);ctx.lineTo(p[0],0);ctx.stroke()}
      ctx.restore();
    }
    lights(ctx,rect,vivid,clock,frontal){
      const palette=[[255,248,235],[230,243,255],[247,245,255]];
      ctx.save();ctx.globalCompositeOperation='screen';
      for(const [px,py,size,period,phase,color] of lightPoints){
        const wave=(Math.sin(clock*Math.PI*2/period+phase)+1)/2;
        const alpha=(.04+.8*wave**2.3)*(.12+.88*vivid);
        const x=rect.x+(px+(frontal?0:.02))*rect.width,y=rect.y+py*rect.height,r=rect.width*.044*size;
        const rgb=palette[color].join(','),g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,`rgba(${rgb},${alpha*.95})`);g.addColorStop(.2,`rgba(${rgb},${alpha*.72})`);g.addColorStop(.5,`rgba(${rgb},${alpha*.24})`);g.addColorStop(1,`rgba(${rgb},0)`);
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
  }
  window.JourneyActor=JourneyActor;
})();
