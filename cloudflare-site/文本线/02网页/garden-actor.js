(()=>{
 const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d'),layer=document.createElement('canvas');layer.width=1086;layer.height=1448;
 const gl=location.protocol==='file:'?null:layer.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});let speechEnabled=true;let image=new Image(),bg=new Image(),ready=false,t=0,last=performance.now(),playing=true,still=false,field=false,external=false;
 let touch, touchTime=0, fallbackActor;
 const facePoses=[[0,0,1,4],[1,-.17,1,4],[1,.23,.055,0],[1,.10,.055,-6]];
 let faceTarget=facePoses[0],faceValues=[...faceTarget];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const vs='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
 const fs=`precision highp float;uniform sampler2D actor;uniform float time;uniform float still;uniform float talking;uniform float earTouch;uniform vec4 faceTouch;
 float blink(float t,float start){float p=(t-start)/.30;return p>=0.&&p<=1.?sin(p*3.14159265):0.;}
 vec2 closeEye(vec2 p,vec2 c,float b){float k=1.-.94*b,inner=24.*k,outer=42.,d=p.y-c.y,a=abs(d);float s=a<inner?a/k:24.+(a-inner)*(outer-24.)/(outer-inner);float w=(1.-smoothstep(16.,30.,abs(p.x-c.x)))*(1.-step(outer,a));p.y=mix(p.y,c.y+sign(d)*s,w);return p;}
 float phrase(float t,float a,float b){return smoothstep(a,a+.3,t)*(1.-smoothstep(b-.3,b,t));}
 void main(){vec2 p=vec2(gl_FragCoord.x,1448.-gl_FragCoord.y);float active=1.-still;float b=max(blink(mod(time,8.),2.4),blink(mod(time,8.),6.4))*active;b=mix(b,faceTouch.y,faceTouch.x);p=closeEye(p,vec2(443.,598.),b);p=closeEye(p,vec2(645.,588.),b);
 float speaking=max(max(phrase(time,1.,4.),phrase(time,5.3,7.8)),phrase(time,9.,11.8));
 // Irregular syllables include complete closures instead of a constantly open smile.
 float rhythm=sin(time*14.+.42*sin(time*3.7));
 float syllable=smoothstep(-.24,.77,rhythm);
 float opening=syllable*(.70+.28*(.5+.5*sin(time*8.3)));
 float k=mix(mix(1.,mix(.055,1.,opening*speaking*talking),active),faceTouch.z,faceTouch.x);
 vec2 c=vec2(548.,638.);vec2 mouthPoint=p-c;
 float closed=1.-smoothstep(.09,.24,k);
 float lipBend=mix(4.,faceTouch.w,faceTouch.x);
 float curve=lipBend*max(0.,1.-mouthPoint.x*mouthPoint.x/900.)*closed;
 float d=p.y-c.y-curve,a=abs(d),inner=23.*k,outer=48.;float mapped=a<inner?a/k:23.+(a-inner)*(outer-23.)/(outer-inner);float w=(1.-smoothstep(25.,45.,abs(p.x-c.x)))*(1.-step(outer,a));p.y=mix(p.y,c.y+sign(d)*mapped,w);
 // The ear roots stay pinned. The texture already has transparency around the ears.
 float earWeight=1.-smoothstep(250.,362.,p.y);
 p.x-=earTouch*earWeight*18.;
 p.y+=earTouch*earWeight*(2.*smoothstep(475.,680.,p.x)-1.)*13.;
 gl_FragColor=texture2D(actor,vec2(p.x/1086.,1.-p.y/1448.));
 // A rounded, gently smiling lip stays legible at the actual display size.
 float lipX=clamp(mouthPoint.x,-27.,27.);
 float lipY=lipBend*max(0.,1.-lipX*lipX/900.);
 float lipDistance=length(mouthPoint-vec2(lipX,lipY));
 float lip=(1.-smoothstep(1.35,2.25,lipDistance))*closed;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.32,.33,.67),lip*.95);
 gl_FragColor.rgb*=gl_FragColor.a;}`;
 let program,ut,us,utalk,uear,uface;
 if(gl){
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);gl.useProgram(program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);ut=gl.getUniformLocation(program,'time');us=gl.getUniformLocation(program,'still');utalk=gl.getUniformLocation(program,'talking');
  uear=gl.getUniformLocation(program,'earTouch');
  uface=gl.getUniformLocation(program,'faceTouch');
 }
 function createFallbackActor(){
  const surface=document.createElement('canvas');surface.width=543;surface.height=724;
  const context=surface.getContext('2d',{willReadFrequently:true});
  context.drawImage(image,0,0,543,724);
  const original=context.getImageData(0,0,543,724);
  const smooth=(a,b,v)=>{const f=Math.max(0,Math.min(1,(v-a)/(b-a)));return f*f*(3-2*f);};
  return (ear,face)=>{
   context.putImageData(original,0,0);
   function patch(x,y,w,h,map){
    const pixels=context.createImageData(w,h);
    for(let row=0;row<h;row++)for(let col=0;col<w;col++){
     const [u,v]=map((x+col)*2,(y+row)*2);
     const source=(Math.max(0,Math.min(723,Math.round(v/2)))*543+Math.max(0,Math.min(542,Math.round(u/2))))*4;
     const target=(row*w+col)*4;
     pixels.data[target]=original.data[source];
     pixels.data[target+1]=original.data[source+1];
     pixels.data[target+2]=original.data[source+2];
     pixels.data[target+3]=original.data[source+3];
    }
    context.putImageData(pixels,x,y);
   }
   if(Math.abs(ear)>.01)patch(80,0,430,182,(x,y)=>{
    const weight=(1-smooth(250,362,y))*ear;
    return [x-weight*18,y+weight*(2*smooth(475,680,x)-1)*13];
   });
   function squeeze(cx,cy,horizontal,inner,outer,ratio,bend=0){
    patch(Math.floor((cx-horizontal)/2),Math.floor((cy-outer)/2),horizontal+1,outer+1,(x,y)=>{
     const width=Math.abs(x-cx),curve=bend*Math.max(0,1-width*width/900);
     const d=y-cy-curve,a=Math.abs(d),edge=inner*ratio;
     const mapped=a<edge?a/ratio:inner+(a-edge)*(outer-inner)/(outer-edge);
     const weight=(1-smooth(horizontal*.55,horizontal,width))*(1-smooth(outer-5,outer,a));
     return [x,y+(cy+Math.sign(d)*mapped-y)*weight];
    });
   }
   if(face[0]>.01){
    const eye=1-.94*face[1]*face[0];
    squeeze(443,598,30,24,42,eye);squeeze(645,588,30,24,42,eye);
    const mouth=1+(face[2]-1)*face[0];
    squeeze(548,638,45,23,48,mouth,face[3]*(1-smooth(.09,.24,mouth)));
   }
   return surface;
  };
 }
 function draw(){
  if(!ready)return;const active=!still&&!reduced;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const response=active&&touch ? Math.sin(touchTime*4*Math.PI)*(1-touchTime) : 0;
  if(gl){gl.uniform1f(ut,t%13.5);gl.uniform1f(us,active?0:1);gl.uniform1f(utalk,speechEnabled?1:0);gl.uniform1f(uear,touch==='ears'?response:0);gl.uniform4fv(uface,faceValues);gl.drawArrays(gl.TRIANGLES,0,6);}
  ctx.save();ctx.translate(543,1350);const breath=active?Math.sin(t*2*Math.PI/4.8):0;
  const rock=touch==='belly'?-.14*response:0;
  ctx.rotate((active?.010*Math.sin(t*2*Math.PI/6.5):0)+rock);
  const ear=touch==='ears'?response:0;
  const sprite=gl?layer:(Math.abs(ear)>.01||faceValues[0]>.01)?fallbackActor(ear,faceValues):image;
  ctx.scale(1-.0015*breath,1+.004*breath);ctx.drawImage(sprite,-543,-1350,1086,1448);ctx.restore();
 }
 function tick(now){const dt=Math.min(.06,(now-last)/1000);last=now;if(ready&&playing&&!canvas.parentElement.hidden&&!external&&!document.hidden&&!still){t+=dt;if(touch){touchTime+=dt;if(touchTime>=1)touch=null;}faceValues=faceValues.map((value,index)=>value+(faceTarget[index]-value)*(reduced?1:1-Math.exp(-dt*22)));draw();}requestAnimationFrame(tick);}
 const faceControl=window.MascotInteraction?.attachGarden(canvas.parentElement,
  part=>{if(ready&&playing){touch=part;touchTime=0;}},
  level=>{faceTarget=facePoses[level];});
 window.GardenActor={setPaused(value){playing=!value;},restart(){t=0;touch=null;faceControl?.reset();faceValues=[...faceTarget];last=performance.now();draw();},setSpeaking(value){speechEnabled=value;},snapshot:()=>({ready,t,playing,speechEnabled,webgl:!!gl})};
 window.ContinuousMascot={seek(value){external=true;t=value;draw();},resume(){external=false;playing=true;last=performance.now();},snapshot:()=>({ready,t,playing,still,webgl:!!gl,error:gl?gl.getError():0})};
 image.onload=()=>{if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);else fallbackActor=createFallbackActor();ready=true;canvas.parentElement.classList.add('live');draw();};const loadSprite=()=>{image.src=window.ContinuousMascotSource||canvas.parentElement.querySelector('.actor-static').src;};
 if(location.protocol==='file:'&&!window.ContinuousMascotSource){
  // Local-file images taint a canvas when it reads pixels. Use the same
  // texture as an inline URL for direct file access only.
  const source=document.createElement('script');
  source.src=new URL('garden-actor-file-source.js',document.currentScript.src);
  source.onload=loadSprite;
  document.head.append(source);
 }else loadSprite();
 requestAnimationFrame(tick);
})();

