/* Kolobok true third-person 3D engine: offline WebGL, 3D movement, physics, collision and chase camera. */
(function(){
'use strict';
const canvas=document.getElementById('game3d'),legacy=document.getElementById('game'),info=document.getElementById('info'),message=document.getElementById('message'),SAVE='kolobok_true3d_v1',SEG=76;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hex=h=>{const n=parseInt(String(h||'#789').replace('#',''),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
if(!canvas)return;
// Hide the legacy side-view canvas before any WebGL/shader initialization can fail.
if(legacy)legacy.style.display='none';
canvas.style.display='block';
window.addEventListener('error',function(e){
  if(legacy)legacy.style.display='none';
  canvas.style.display='block';
  if(message){
    message.style.display='block';
    message.textContent='Ошибка запуска 3D: '+(e.message||'неизвестная ошибка')+'. Сообщите этот текст разработчику.';
  }
});
const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
if(!gl){canvas.style.display='none';if(legacy)legacy.style.display='none';message.style.display='block';message.textContent='Для настоящего 3D требуется поддержка WebGL. Боковой режим отключён.';draw=function(){message.style.display='block';};update=function(){gameLoopRunning=false;};window.KolobokTrue3D={ready:false};return;}
const vs="attribute vec3 aPos;\nattribute vec3 aNorm;\nuniform mat4 uMvp;\nuniform mat4 uModel;\nuniform mat4 uView;\nuniform float uTime;\nuniform float uMaterial;\nvarying vec3 vN;\nvarying vec3 vW;\nvarying float vFog;\nvoid main(){\n  vec4 w=uModel*vec4(aPos,1.0);\n  if(uMaterial>1.5&&uMaterial<2.5){\n    w.x+=sin(uTime*0.85+w.z*0.58)*max(w.y,0.0)*0.018;\n  }\n  vec4 q=uView*w;\n  vW=w.xyz;\n  vec3 modelScale=vec3(length(uModel[0].xyz),length(uModel[1].xyz),length(uModel[2].xyz));\n  vN=normalize(mat3(uModel)*(aNorm/(modelScale*modelScale)));\n  vFog=clamp((-q.z-24.0)/92.0,0.0,1.0);\n  gl_Position=uMvp*w;\n}";
const fs="precision mediump float;\nuniform vec3 uColor;\nuniform vec3 uFog;\nuniform vec3 uEye;\nuniform float uMaterial;\nuniform float uTime;\nuniform float uOpacity;\nvarying vec3 vN;\nvarying vec3 vW;\nvarying float vFog;\nfloat noise3(vec3 p){\n  return 0.5+0.25*sin(dot(p,vec3(1.71,2.13,1.37)))\n           +0.25*sin(dot(p*1.73+vec3(2.1,0.7,3.4),vec3(2.31,1.17,2.73)));\n}\nvoid main(){\n  vec3 n=normalize(vN);\n  vec3 c=uColor;\n  if(uMaterial<0.5){\n    float broad=noise3(vW*1.35);\n    float detail=noise3(vW*11.0);\n    float fleck=step(0.84,noise3(vW*25.0));\n    c*=0.78+0.34*broad+0.10*detail;\n    c=mix(c,c*vec3(0.68,0.82,0.55),fleck*0.22);\n  }else if(uMaterial<1.5){\n    float grain=noise3(vec3(vW.x*4.5,vW.y*12.0,vW.z*1.25));\n    float seam=pow(1.0-abs(sin(vW.x*8.0+noise3(vW*2.0)*2.0)),18.0);\n    c*=0.82+grain*0.28;\n    c=mix(c,c*vec3(0.58,0.72,0.60),seam*0.16);\n  }else if(uMaterial<2.5){\n    float leaf=noise3(vW*5.2);\n    float fleck=step(0.76,noise3(vW*16.0));\n    c*=0.72+leaf*0.55;\n    c=mix(c,vec3(0.75,0.82,0.38),fleck*0.16);\n  }else if(uMaterial<3.5){\n    float strata=noise3(vec3(vW.x*3.0,vW.y*13.0,vW.z*3.0));\n    float cracks=pow(1.0-abs(sin(vW.x*5.4+vW.z*4.7+strata)),12.0);\n    c*=0.68+strata*0.55;\n    c*=1.0-cracks*0.18;\n  }else if(uMaterial<4.5){\n    float worn=noise3(vW*9.0);\n    c*=0.90+worn*0.18;\n  }else if(uMaterial<5.5){\n    float h=clamp(n.y*0.5+0.5,0.0,1.0);\n    vec3 horizon=uColor*1.12+vec3(0.11,0.10,0.07);\n    vec3 zenith=uColor*0.53+vec3(0.08,0.15,0.23);\n    c=mix(horizon,zenith,smoothstep(0.02,0.96,h));\n    float cloudBand=1.0-smoothstep(0.0,0.08,abs(n.y-0.18));\n    c=mix(c,c+vec3(0.10,0.08,0.06),cloudBand*0.12);\n  }else if(uMaterial<6.5){\n    c=uColor;\n  }else{\n    float crust=noise3(vW*18.0);\n    c*=0.93+crust*0.14;\n  }\n  if(uMaterial<4.5||uMaterial>6.5){\n    vec3 lightDir=normalize(vec3(-0.45,0.86,0.34));\n    vec3 viewDir=normalize(uEye-vW);\n    float diffuse=max(dot(n,lightDir),0.0);\n    float hemi=0.36+0.31*max(n.y,0.0);\n    float shininess=(uMaterial>3.5&&uMaterial<4.5)?38.0:15.0;\n    float spec=pow(max(dot(n,normalize(lightDir+viewDir)),0.0),shininess);\n    float rim=pow(1.0-max(dot(n,viewDir),0.0),2.2);\n    c*=hemi+diffuse*0.72;\n    c+=vec3(1.0,0.82,0.56)*spec*((uMaterial>3.5&&uMaterial<4.5)?0.62:0.11);\n    c+=vec3(0.24,0.34,0.40)*rim*0.15;\n    c=mix(c,uFog,vFog*0.78);\n  }\n  c=pow(max(c,vec3(0.0)),vec3(0.94));\n  gl_FragColor=vec4(clamp(c,0.0,1.0),uOpacity);\n}";
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
const L={p:gl.getAttribLocation(program,'aPos'),n:gl.getAttribLocation(program,'aNorm'),m:gl.getUniformLocation(program,'uMvp'),model:gl.getUniformLocation(program,'uModel'),view:gl.getUniformLocation(program,'uView'),color:gl.getUniformLocation(program,'uColor'),fog:gl.getUniformLocation(program,'uFog'),eye:gl.getUniformLocation(program,'uEye'),material:gl.getUniformLocation(program,'uMaterial'),time:gl.getUniformLocation(program,'uTime'),opacity:gl.getUniformLocation(program,'uOpacity')};
function mesh(v,ix){const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{vb,ib,count:ix.length,vertices:v,indices:ix};}
function sphere(lat=12,lon=16){const v=[],ix=[];for(let y=0;y<=lat;y++){const p=y/lat*Math.PI;for(let x=0;x<=lon;x++){const t=x/lon*Math.PI*2,nx=-Math.cos(t)*Math.sin(p),ny=Math.cos(p),nz=Math.sin(t)*Math.sin(p);v.push(nx,ny,nz,nx,ny,nz);}}for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const a=y*(lon+1)+x,b=a+lon+1;ix.push(a,b,a+1,b,b+1,a+1);}return mesh(v,ix);}
function cube(){const v=[],ix=[],f=[[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]];for(const q of f){const b=v.length/6;for(const p of q[1])v.push(...p,...q[0]);ix.push(b,b+1,b+2,b,b+2,b+3);}return mesh(v,ix);}
function cone(seg=12){const v=[],ix=[];for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,ps=[[Math.cos(a),-1,Math.sin(a)],[Math.cos(b),-1,Math.sin(b)],[0,1,0]],base=v.length/6;for(const p of ps){const n=[p[0],.55,p[2]],l=Math.hypot(...n);v.push(...p,n[0]/l,n[1]/l,n[2]/l);}ix.push(base,base+1,base+2);}return mesh(v,ix);}
function cylinder(seg=12){const v=[],ix=[];for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,ps=[[Math.cos(a),-1,Math.sin(a)],[Math.cos(b),-1,Math.sin(b)],[Math.cos(b),1,Math.sin(b)],[Math.cos(a),1,Math.sin(a)]],base=v.length/6;for(const p of ps)v.push(...p,p[0],0,p[2]);ix.push(base,base+1,base+2,base,base+2,base+3);}return mesh(v,ix);}
const M={sphere:sphere(),cube:cube(),cone:cone(),cylinder:cylinder()};
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function tr(x,y,z){const m=I();m[12]=x;m[13]=y;m[14]=z;return m;}
function sc(x,y,z){const m=I();m[0]=x;m[5]=y;m[10]=z;return m;}
function ry(a){const c=Math.cos(a),s=Math.sin(a),m=I();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;}
function rx(a){const c=Math.cos(a),s=Math.sin(a),m=I();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;}
function rz(a){const c=Math.cos(a),s=Math.sin(a),m=I();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;}
function persp(fov,asp,n,f){const q=1/Math.tan(fov/2),nf=1/(n-f),m=Array(16).fill(0);m[0]=q/asp;m[5]=q;m[10]=(f+n)*nf;m[11]=-1;m[14]=2*f*n*nf;return m;}
function look(eye,at){let z=eye.map((v,i)=>v-at[i]),l=Math.hypot(...z)||1;z=z.map(v=>v/l);let x=[z[2],0,-z[0]];l=Math.hypot(...x)||1;x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x[0]*eye[0]-x[1]*eye[1]-x[2]*eye[2],-y[0]*eye[0]-y[1]*eye[1]-y[2]*eye[2],-z[0]*eye[0]-z[1]*eye[1]-z[2]*eye[2],1];}
let view=I(),proj=I(),eyePos=[0,4,8],state=null,level=null,bullets=[],stars=0,time=0,cameraYaw=0,shootHeld=false,shootCooldown=0,jumpQueued=false,dashQueued=false,frameWindowStart=Date.now(),frameWindowCount=0,renderScale=1.35;
function drawMesh(name,pos,size,color,rot=[0,0,0],material=0,opacity=1){const model=mul(tr(...pos),mul(ry(rot[1]),mul(rx(rot[0]),mul(rz(rot[2]),sc(...size)))));gl.uniformMatrix4fv(L.model,false,new Float32Array(model));gl.uniformMatrix4fv(L.m,false,new Float32Array(mul(proj,view)));gl.uniform3fv(L.color,new Float32Array(color));gl.uniform3fv(L.eye,new Float32Array(eyePos));gl.uniform1f(L.material,material);gl.uniform1f(L.time,time*.016);gl.uniform1f(L.opacity,opacity);if(opacity<.999){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}const q=(typeof name==='string')?M[name]:name;if(!q)return;gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.vertexAttribPointer(L.p,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(L.p);gl.vertexAttribPointer(L.n,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(L.n);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);gl.drawElements(gl.TRIANGLES,q.count,gl.UNSIGNED_SHORT,0);if(opacity<.999){gl.depthMask(true);gl.disable(gl.BLEND);}}
function makeBatch(parts){
 if(!parts.length)return null;
 const vertices=[],indices=[];let base=0;
 for(const part of parts){
   const src=M[part.mesh],model=mul(tr(...part.pos),mul(ry((part.rot||[0,0,0])[1]),mul(rx((part.rot||[0,0,0])[0]),mul(rz((part.rot||[0,0,0])[2]),sc(...part.size)))));
   for(let k=0;k<src.vertices.length;k+=6){
     const x=src.vertices[k],y=src.vertices[k+1],z=src.vertices[k+2];
     const nx=src.vertices[k+3],ny=src.vertices[k+4],nz=src.vertices[k+5];
     const wx=model[0]*x+model[4]*y+model[8]*z+model[12];
     const wy=model[1]*x+model[5]*y+model[9]*z+model[13];
     const wz=model[2]*x+model[6]*y+model[10]*z+model[14];
     const sx=part.size[0]||1,sy=part.size[1]||1,sz=part.size[2]||1;
     let ax=model[0]*nx/(sx*sx)+model[4]*ny/(sy*sy)+model[8]*nz/(sz*sz);
     let ay=model[1]*nx/(sx*sx)+model[5]*ny/(sy*sy)+model[9]*nz/(sz*sz);
     let az=model[2]*nx/(sx*sx)+model[6]*ny/(sy*sy)+model[10]*nz/(sz*sz);
     const nl=Math.hypot(ax,ay,az)||1;
     vertices.push(wx,wy,wz,ax/nl,ay/nl,az/nl);
   }
   for(const index of src.indices)indices.push(base+index);
   base+=src.vertices.length/6;
 }
 return mesh(vertices,indices);
}
function disposeBatches(l){
 if(!l||!l.batches)return;
 for(const q of Object.values(l.batches))if(q){gl.deleteBuffer(q.vb);gl.deleteBuffer(q.ib);}
}
const palettes=[['#8bd7f5','#477d39','#9b794b','#2f7438','#65716b','#b96d4a'],['#829ac5','#3e6540','#655a49','#28533c','#596577','#777d91'],['#a6d5a0','#4d8744','#987e51','#326d3a','#8b795e','#916a43'],['#ffc47b','#638e3f','#b08b58','#426b32','#9a7858','#d36e38'],['#718c7a','#385d46','#52634b','#244c42','#4c6960','#688b67'],['#6b7c93','#48514c','#5e5c57','#394d48','#777b81','#7c8294'],['#a9a0c9','#68608b','#827b91','#4c4a71','#7b7896','#9674a9']];
function seeded(i,w){const x=Math.sin((i+1)*127.1+(w||0)*311.7)*43758.5453;return x-Math.floor(x);}
function build(w,start){const p=palettes[w%palettes.length],t={sky:hex(p[0]),ground:hex(p[1]),path:hex(p[2]),tree:hex(p[3]),rock:hex(p[4]),enemy:hex(p[5])},enemies=[],coins=[],platforms=[],gaps=[],trees=[],rocks=[],plants=[];for(let i=0;i<4;i++)enemies.push({x:(seeded(i+8,w)-.5)*7,z:start-17-i*13,hp:1,maxHp:1,alive:true,boss:false,phase:seeded(i+22,w)*6});for(let i=0;i<9;i++)coins.push({x:(seeded(i+50,w)-.5)*8,z:start-10-i*7,y:1.15+seeded(i+70,w)*.55,taken:false,spin:seeded(i+80,w)*6});for(let i=0;i<4;i++)platforms.push({x:(seeded(i+100,w)-.5)*7,z:start-15-i*15,y:.65+seeded(i+120,w)*.9,w:1.7+seeded(i+140,w)*.9,h:.34,d:2.5});for(let i=0;i<3;i++)gaps.push({z:start-25-i*21,d:3.4});for(let i=0;i<17;i++){const z=start-4-i*4.4;for(const side of [-1,1])trees.push({x:side*(6.3+seeded(i+(side>0?1:2),w)*.9),z,h:2.4+seeded(i+170,w)*2});}for(let i=0;i<12;i++)rocks.push({x:(seeded(i+190,w)-.5)*10,z:start-6-i*5.7,s:.25+seeded(i+210,w)*.55});for(let i=0;i<18;i++){const side=seeded(i+230,w)<.5?-1:1;plants.push({x:side*(3.0+seeded(i+250,w)*2.8),z:start-5-i*3.8,s:.65+seeded(i+270,w)*.7,phase:seeded(i+290,w)*6,flower:seeded(i+310,w)>.58});}if(w%5===4)enemies.push({x:0,z:start-65,hp:8,maxHp:8,alive:true,boss:true,phase:0});
const treeTrunks=makeBatch(trees.map(o=>({mesh:'cylinder',pos:[o.x,o.h*.25,o.z],size:[.19,o.h*.28,.19]})));
const treeCanopies=makeBatch(trees.flatMap(o=>[
 {mesh:'cone',pos:[o.x,o.h*.70,o.z],size:[.95,o.h*.58,.95]},
 {mesh:'cone',pos:[o.x,o.h*1.03,o.z],size:[.72,o.h*.48,.72]},
 {mesh:'sphere',pos:[o.x-.20,o.h*.76,o.z+.06],size:[.55,.62,.55]}
]));
const rockField=makeBatch(rocks.flatMap(o=>[
 {mesh:'sphere',pos:[o.x,o.s*.45,o.z],size:[o.s*1.2,o.s,o.s],rot:[o.s,0,o.s*.4]},
 {mesh:'sphere',pos:[o.x+o.s*.28,o.s*.76,o.z-o.s*.1],size:[o.s*.38,o.s*.25,o.s*.34]}
]));
const vegetation=makeBatch(plants.flatMap(o=>[
 {mesh:'cone',pos:[o.x,.24,o.z],size:[.25+o.s*.10,.62+o.s*.12,.25+o.s*.10]},
 {mesh:'cone',pos:[o.x+.12,.19,o.z+.08],size:[(.25+o.s*.10)*.72,(.62+o.s*.12)*.72,(.25+o.s*.10)*.72],rot:[0,0,.12]}
]));
const flowers=makeBatch(plants.filter(o=>o.flower).map(o=>({mesh:'sphere',pos:[o.x,.58+o.s*.13,o.z],size:[.105,.105,.105]})));
const shadows=makeBatch([
 ...trees.map(o=>({mesh:'sphere',pos:[o.x,-.15,o.z],size:[.52,.012,.92]})),
 ...rocks.map(o=>({mesh:'sphere',pos:[o.x,-.15,o.z],size:[o.s*1.15,.012,o.s*1.45]}))
]);
return{theme:t,start,end:start-SEG+1,enemies,coins,platforms,gaps,trees,rocks,plants,batches:{treeTrunks,treeCanopies,rockField,vegetation,flowers,shadows}};}
function reset(){cameraYaw=0;if(level)disposeBatches(level);const w=clamp(Number(world)||0,0,19),start=-w*SEG+5;state={x:0,y:0,z:start,vx:0,vy:0,vz:0,hp:3,invuln:0,onGround:true,walk:0,dash:0,lastSafeZ:start};level=build(w,-w*SEG);bullets=[];shootCooldown=0;shootHeld=false;jumpQueued=false;dashQueued=false;stars=Math.max(0,Number(totalStars)||0);canvas.style.display='block';if(legacy)legacy.style.display='none';document.querySelectorAll('.depth-ctrl').forEach((b,i)=>{b.style.display='';b.textContent=i===0?'▲':'▼';});document.getElementById('left').textContent='◀';document.getElementById('right').textContent='▶';hud();}
function hud(){if(info)info.textContent='Мир '+(Number(world||0)+1)+'/20: '+((worlds&&worlds[world])?worlds[world].name:'Приключение')+' | ⭐ '+stars+' | ❤️ '+state.hp;}
function gap(z){return level.gaps.find(g=>Math.abs(z-g.z)<g.d*.5);}
function platform(x,z,y){return level.platforms.find(p=>Math.abs(x-p.x)<p.w*.5+.35&&Math.abs(z-p.z)<p.d*.5+.35&&y<=p.y+.18&&y>=p.y-.45);}
function damage(){if(state.invuln>0||gameOver)return;state.hp--;state.invuln=95;if(state.hp<=0){gameOver=true;message.style.display='block';message.textContent='КОЛОБОК ПОТЕРЯЛ ВСЕ СИЛЫ. Нажмите ↻ ЗАНОВО.';}hud();save();}
function shoot(){if(shootCooldown>0||gameOver||victory)return;shootCooldown=currentWeapon==='minigun'?7:currentWeapon==='ak47'?10:22;const spread=currentWeapon==='shotgun'?[-.18,0,.18]:[0];for(const sx of spread)bullets.push({x:state.x+sx,z:state.z-1.05,y:state.y+1.05,vz:-.82,vx:sx*.12,life:95});}
function update3DFrame(){if(isPaused||gameOver||victory){render();gameLoopRunning=false;return;}time++;const k=keys||{};let ix=(k.right?1:0)-(k.left?1:0),iz=(k.depthFar?1:0)-(k.depthNear?1:0),n=Math.hypot(ix,iz)||1;ix/=n;iz/=n;if(dashQueued&&state.dash<=0)state.dash=16;dashQueued=false;const sp=state.dash>0?.23:.125;const mx=ix*Math.cos(cameraYaw)-iz*Math.sin(cameraYaw),mz=-ix*Math.sin(cameraYaw)-iz*Math.cos(cameraYaw);state.vx=(state.vx+mx*sp*.22)*.80;state.vz=(state.vz+mz*sp*.22)*.82;state.x=clamp(state.x+state.vx,-5.15,5.15);state.z+=state.vz;if(Math.abs(ix)+Math.abs(iz)>.1)state.walk+=.22;if(jumpQueued&&state.onGround){state.vy=.265;state.onGround=false;}jumpQueued=false;const old=state.y;state.vy-=.014;state.y+=state.vy;const plat=platform(state.x,state.z,state.y),pit=!!gap(state.z);if(plat&&state.vy<=0&&old>=plat.y-.12){state.y=plat.y;state.vy=0;state.onGround=true;}else if(!pit&&state.y<=0){state.y=0;state.vy=0;state.onGround=true;state.lastSafeZ=state.z;}else state.onGround=false;if(pit&&state.y<-.9){damage();state.x=0;state.z=state.lastSafeZ;state.y=0;state.vy=0;state.vx=state.vz=0;}if(state.y<-7){damage();state.y=0;state.z=state.lastSafeZ;}if(state.invuln>0)state.invuln--;if(state.dash>0)state.dash--;if(shootHeld)shoot();if(shootCooldown>0)shootCooldown--;for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.x+=b.vx;b.z+=b.vz;b.life--;for(const e of level.enemies){if(e.alive&&Math.abs(b.x-e.x)<(e.boss?1.8:1)&&Math.abs(b.z-e.z)<(e.boss?1.8:1.1)){e.hp--;b.life=0;if(e.hp<=0){e.alive=false;stars+=e.boss?10:2;totalStars=stars;if(e.boss&&recordBossAchievement)recordBossAchievement();}break;}}if(b.life<=0)bullets.splice(i,1);}for(const e of level.enemies){if(!e.alive)continue;e.phase+=.035;if(!e.boss)e.x=clamp(e.x+Math.sin(e.phase)*.012+(state.x-e.x)*.001,-4.6,4.6);if(Math.abs(state.x-e.x)<(e.boss?1.7:.85)&&Math.abs(state.z-e.z)<(e.boss?2:1.05)&&state.y<1.6)damage();if(e.boss&&Math.sin(e.phase*1.7)>.995&&Math.abs(state.z-e.z)<13&&Math.abs(state.x-e.x)<4)damage();}for(const c of level.coins){if(!c.taken&&Math.abs(state.x-c.x)<.8&&Math.abs(state.z-c.z)<1&&Math.abs(state.y+1-c.y)<1.7){c.taken=true;stars++;totalStars=stars;if(unlockAchievement){unlockAchievement('first_star');if(stars>=25)unlockAchievement('star_25');}}}if(state.z<level.end){if(Number(world||0)>=19){victory=true;if(unlockAchievement)unlockAchievement('complete');}else{world=(Number(world)||0)+1;disposeBatches(level);level=build(world,-world*SEG);state.z=-world*SEG+5;state.lastSafeZ=state.z;state.vx=state.vz=0;if(unlockAchievement&&world===9)unlockAchievement('world_10');message.style.display='block';message.textContent='МИР '+(world+1)+': '+worlds[world].name;setTimeout(()=>{if(!isPaused&&!gameOver)message.style.display='none';},1700);}}if(time%120===0)save();hud();render();if(!isPaused&&!gameOver&&!victory)requestAnimationFrame(update);else gameLoopRunning=false;}
function character(){
 const p=state,bob=p.onGround?Math.sin(p.walk)*.055:0,gold=[.96,.68,.12],dark=[.22,.13,.09],red=[.78,.10,.12],swing=Math.sin(p.walk)*.48*(p.onGround?1:.25);
 drawMesh('sphere',[p.x,.018,p.z],[.72,.018,1.02],[.025,.028,.03],[0,0,0],6,.25);
 drawMesh('sphere',[p.x,p.y+1+bob,p.z],[.68,.68,.62],p.invuln>0&&Math.floor(p.invuln/5)%2===0?[1,1,1]:gold,[0,0,0],7);
 drawMesh('sphere',[p.x,p.y+1.25+bob,p.z-.12],[.48,.31,.48],[1,.78,.28],[0,0,0],7);
 // The camera follows from behind: the face is on the forward (-Z) side.
 for(const side of [-1,1]){
   drawMesh('sphere',[p.x+side*.23,p.y+1.17+bob,p.z-.535],[.105,.14,.065],[1,.96,.83]);
   drawMesh('sphere',[p.x+side*.23,p.y+1.16+bob,p.z-.59],[.047,.07,.032],[.055,.035,.025]);
   drawMesh('sphere',[p.x+side*.23,p.y+1.19+bob,p.z-.615],[.017,.026,.014],[1,1,1]);
   drawMesh('cube',[p.x+side*.23,p.y+1.34+bob,p.z-.54],[.13,.027,.035],dark,[0,0,side*.12]);
   drawMesh('sphere',[p.x+side*.38,p.y+.91+bob,p.z-.48],[.095,.055,.035],[.94,.34,.23]);
 }
 drawMesh('sphere',[p.x,p.y+.94+bob,p.z-.615],[.125,.035,.025],dark);
 drawMesh('sphere',[p.x,p.y+.96+bob,p.z-.64],[.075,.012,.014],[1,.86,.63]);
 // scarf, knot and a small fluttering tail
 drawMesh('cube',[p.x,p.y+.87+bob,p.z+.49],[.50,.14,.16],red,[.04,0,0],4);
 drawMesh('sphere',[p.x+.47,p.y+.88+bob,p.z+.46],[.13,.14,.13],[.90,.15,.13]);
 drawMesh('cube',[p.x+.32,p.y+.88+bob,p.z+.72+Math.sin(time*.12)*.08],[.16,.045,.38],red,[Math.sin(time*.10)*.10,0,-.18],4);
 // compact backpack and straps
 drawMesh('cube',[p.x,p.y+.65+bob,p.z+.57],[.40,.43,.20],[.18,.27,.34]);
 drawMesh('cube',[p.x-.24,p.y+.75+bob,p.z+.40],[.055,.31,.08],[.63,.43,.17]);
 drawMesh('cube',[p.x+.24,p.y+.75+bob,p.z+.40],[.055,.31,.08],[.63,.43,.17]);
 for(const side of [-1,1]){
   drawMesh('sphere',[p.x+side*.66,p.y+.83+bob,p.z],[.19,.25,.20],gold,[swing*side,0,side*.25],7);
   drawMesh('sphere',[p.x+side*.30,p.y+.12+bob,p.z+Math.cos(swing*side)*.13],[.19,.27,.20],dark,[swing*side,0,0]);
   drawMesh('cube',[p.x+side*.30,p.y-.06+bob,p.z-.04],[.23,.10,.29],[.22,.12,.10]);
 }
 // shotgun held in the right hand, aimed into the level
 drawMesh('cube',[p.x+.55,p.y+.72+bob,p.z-.36],[.12,.13,.55],[.23,.24,.28],[.1,0,-.08],3);
 drawMesh('cylinder',[p.x+.55,p.y+.73+bob,p.z-.78],[.075,.30,.075],[.40,.42,.45],[Math.PI/2,0,0],4);
}
function enemy(e){
 const s=e.boss?1.45:.72,c=e.boss?[.55,.18,.22]:level.theme.enemy;
 drawMesh('sphere',[e.x,.018,e.z],[e.boss?1.65:.82,.018,e.boss?1.5:.78],[.025,.025,.03],[0,0,0],6,.24);
 drawMesh('sphere',[e.x,.88+(e.boss?.35:0),e.z],[s,s,s*.9],c,[0,Math.sin(e.phase)*.08,0],7);
 drawMesh('sphere',[e.x,1.0+(e.boss?.4:0),e.z+.48*s],[s*.55,s*.52,s*.48],c.map(v=>Math.min(1,v*1.15)),[0,0,0],7);
 for(const side of [-1,1]){
   drawMesh('cone',[e.x+side*.34*s,1.45*s,e.z-.36*s],[.25*s,.48*s,.25*s],e.boss?[.20,.12,.12]:[.25,.18,.12]);
   drawMesh('sphere',[e.x+side*.18*s,1.08*s,e.z+.89*s],[.075*s,.095*s,.045*s],[.98,.08,.045],[0,0,0],4);
   drawMesh('sphere',[e.x+side*.58*s,.78,e.z],[.23*s,.25*s,.24*s],c,[0,0,side*.28],7);
   drawMesh('sphere',[e.x+side*.32*s,.20,e.z],[.18*s,.25*s,.18*s],[.20,.16,.15],[Math.sin(e.phase*2)*.22,0,0]);
 }
 if(e.boss){
   drawMesh('cube',[e.x,2.7,e.z],[1,.13,.15],[.9,.65,.16], [0,0,0],4);
   drawMesh('cube',[e.x,2.7+1*(e.hp/e.maxHp),e.z],[e.hp/e.maxHp,.07,.08],[.9,.12,.12]);
   drawMesh('cone',[e.x,2.45,e.z+.05],[.28,.55,.28],[.95,.68,.18],[0,0,0],4);
   drawMesh('cube',[e.x,1.1,e.z+.68],[.72,.24,.10],[.24,.12,.12],[0,0,0],3);
 }
}
function render(){
 if(!state||!level)return;
 frameWindowCount++;
 const now=Date.now();
 if(frameWindowCount>=90){
   const fps=90000/Math.max(1,now-frameWindowStart);
   if(fps<29)renderScale=Math.max(1.0,renderScale-.12);
   else if(fps>52)renderScale=Math.min(1.5,renderScale+.05);
   frameWindowStart=now;frameWindowCount=0;
 }
 const dpr=Math.min(window.devicePixelRatio||1,renderScale),w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 const cw=Math.max(1,Math.floor(w*dpr)),ch=Math.max(1,Math.floor(h*dpr));
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.clearColor(...level.theme.sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 const p=state,t=level.theme,center=level.start-SEG*.47;
 const sy=Math.sin(cameraYaw),cy=Math.cos(cameraYaw),eye=[p.x+sy*8.2,p.y+4,p.z+cy*8.2],at=[p.x-sy*3.4,p.y+1,p.z-cy*3.4];eyePos=eye;
 view=look(eye,at);proj=persp(Math.PI/3.15,cw/ch,.1,180);
 gl.uniformMatrix4fv(L.view,false,new Float32Array(view));gl.uniform3fv(L.fog,new Float32Array(t.sky));
 // A large inside-facing sky dome gives a continuous horizon instead of a flat clear colour.
 drawMesh('sphere',eye,[86,86,86],t.sky,[0,0,0],5);
 drawMesh('sphere',[p.x-17,17,p.z-66],[2.25,2.25,2.25],[1,.76,.42],[0,0,0],4);
 drawMesh('sphere',[p.x-17,17,p.z-66],[3.5,3.5,3.5],[1,.66,.30],[0,0,0],4,.13);
 for(let i=0;i<3;i++){
   const cx=p.x+Math.sin(i*8.7)*13+Math.sin(time*.004+i)*.45;
   const cz=p.z-36-i*17,cy=11+Math.sin(i*3.1)*1.6;
   drawMesh('sphere',[cx,cy,cz],[3.4,1.0,1.55],[.78,.84,.86]);
   drawMesh('sphere',[cx-1.8,cy+.2,cz+.15],[2.1,.8,1.3],[.82,.87,.88]);
 }
 // Ground and path use world-space procedural textures; the raised borders frame the route.
 drawMesh('cube',[0,-.34,center],[6.4,.32,SEG*.57],t.ground,[0,0,0],0);
 drawMesh('cube',[0,-.08,center],[2.65,.08,SEG*.55],t.path,[0,0,0],1);
 for(const side of [-1,1]){
   drawMesh('cube',[side*2.67,-.01,center],[.12,.12,SEG*.54],t.tree,[0,0,0],2);
   drawMesh('cone',[side*10,1.6,center-8],[4.4,4,11],t.rock,[0,side*.12,0],3);
   drawMesh('cone',[side*12,2.1,center-35],[5.2,5,13],t.ground,[0,side*.12,0],3);
   drawMesh('cone',[side*15,1.2,center-58],[6.5,3.2,12],t.rock,[0,side*.18,0],3);
 }
 // Static scenery is merged into a few GPU buffers to keep draw-call cost low on Android.
 drawMesh(level.batches.shadows,[0,0,0],[1,1,1],[.025,.028,.025],[0,0,0],6,.16);
 drawMesh(level.batches.treeTrunks,[0,0,0],[1,1,1],[.31,.19,.10],[0,0,0],0);
 drawMesh(level.batches.treeCanopies,[0,0,0],[1,1,1],t.tree,[0,0,0],2);
 drawMesh(level.batches.rockField,[0,0,0],[1,1,1],t.rock,[0,0,0],3);
 drawMesh(level.batches.vegetation,[0,0,0],[1,1,1],[.25,.51,.20],[0,0,0],2);
 if(level.batches.flowers)drawMesh(level.batches.flowers,[0,0,0],[1,1,1],[.98,.70,.23],[0,0,0],4);
 for(const g of level.gaps){
   drawMesh('cube',[0,-.35,g.z],[6.5,.4,g.d*.5],[.025,.032,.045],[0,0,0],3);
   drawMesh('cube',[0,-.03,g.z+g.d*.58],[2.8,.09,.18],[.43,.34,.22],[0,0,0],1);
   drawMesh('cube',[0,-.03,g.z-g.d*.58],[2.8,.09,.18],[.43,.34,.22],[0,0,0],1);
 }
 for(const q of level.platforms){
   drawMesh('cube',[q.x,q.y,q.z],[q.w*.5,q.h*.5,q.d*.5],[.56,.36,.19],[0,0,0],3);
   drawMesh('cube',[q.x,q.y+q.h*.56,q.z],[q.w*.48,.055,q.d*.47],[.35,.65,.27],[0,0,0],2);
   drawMesh('cube',[q.x,q.y+q.h*.65,q.z],[q.w*.38,.025,q.d*.38],[.73,.58,.32],[0,0,0],1);
 }
 for(const c of level.coins)if(!c.taken){
   const bob=Math.sin(time*.06+c.spin)*.13;
   drawMesh('sphere',[c.x,.015,c.z],[.34,.012,.42],[.04,.035,.02],[0,0,0],6,.18);
   drawMesh('cylinder',[c.x,c.y+bob,c.z],[.25,.07,.25],[1,.76,.08],[Math.PI/2,time*.035,0],4);
   drawMesh('sphere',[c.x,c.y+bob,c.z],[.12,.12,.12],[1,.91,.35],[0,0,0],4);
 }
 for(const e of level.enemies)if(e.alive)enemy(e);
 for(const b of bullets){
   drawMesh('sphere',[b.x,b.y,b.z],[.095,.095,.25],[1,.88,.25],[0,0,0],4);
   drawMesh('sphere',[b.x,b.y,b.z+.18],[.15,.15,.42],[1,.48,.12],[0,0,0],4,.18);
 }
 character();
 // Low-cost airborne particles add depth; density stays fixed for mobile performance.
 for(let i=0;i<12;i++){
   const z=p.z-((i*7+time*.035)%70),x=Math.sin(i*12.7)*5.5;
   drawMesh('sphere',[x,1.5+Math.sin(time*.02+i)*.7,z],[.025,.025,.025],[.9,.92,.72],[0,0,0],4,.72);
 }
 if(gameOver||victory){
   message.style.display='block';
   message.textContent=victory?'ПОБЕДА! Колобок прошёл все 20 миров.':'КОЛОБОК ПОТЕРЯЛ ВСЕ СИЛЫ. Нажмите ↻ ЗАНОВО.';
 }
}
function save(){try{localStorage.setItem(SAVE,JSON.stringify({version:1,world:world,totalStars:stars,weapon:currentWeapon,player:{x:state.x,y:state.y,z:state.z,hp:state.hp},coins:level.coins.map(c=>c.taken),enemies:level.enemies.map(e=>({alive:e.alive,hp:e.hp}))}));}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem(SAVE)||'null');if(!d||d.version!==1||!Number.isInteger(d.world)||d.world<0||d.world>19)return false;world=d.world;totalStars=stars=Math.max(0,Number(d.totalStars)||0);if(['shotgun','minigun','ak47'].includes(d.weapon))currentWeapon=d.weapon;reset();if(d.player){state.x=clamp(Number(d.player.x)||0,-5,5);state.y=Math.max(0,Number(d.player.y)||0);state.z=Number(d.player.z)||state.z;state.hp=clamp(Number(d.player.hp)||3,1,3);}if(Array.isArray(d.coins))d.coins.forEach((v,i)=>{if(level.coins[i])level.coins[i].taken=!!v;});if(Array.isArray(d.enemies))d.enemies.forEach((v,i)=>{if(level.enemies[i]){level.enemies[i].alive=v.alive!==false;level.enemies[i].hp=Number(v.hp)||0;}});hud();return true;}catch(e){return false;}}
function clear(){try{localStorage.removeItem(SAVE);}catch(e){}}
const oldMake=makeLevel,oldLoad=loadProgress;
makeLevel=function(){if(oldMake)oldMake();reset();};
saveProgress=save;loadProgress=function(){if(load())return true;if(oldLoad)oldLoad();reset();return true;};deleteSave=clear;updateInfo=hud;
jump=function(){jumpQueued=true;};dash=function(){dashQueued=true;};startShoot=function(){shootHeld=true;};stopShoot=function(){shootHeld=false;};
// Publish the renderer under the API consumed by the game's main draw() function.
 const rendererApi={ready:true,render,getState:()=>state,getDiagnostics:()=>({
   canvasWidth:canvas.width,canvasHeight:canvas.height,clientWidth:canvas.clientWidth,
   clientHeight:canvas.clientHeight,contextLost:gl.isContextLost(),glError:gl.getError()
 })};
 window.Kolobok3D=rendererApi;
 window.KolobokTrue3D=rendererApi;
 update=update3DFrame;
const bind3DPress=(id,down,up)=>{const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopImmediatePropagation();if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId);}catch(_){}down();},true);const release=e=>{e.preventDefault();e.stopImmediatePropagation();if(up)up();};b.addEventListener('pointerup',release,true);b.addEventListener('pointercancel',release,true);b.addEventListener('lostpointercapture',release,true);};
bind3DPress('jump',()=>{jumpQueued=true;},null);bind3DPress('dash',()=>{dashQueued=true;},null);bind3DPress('shoot',()=>{shootHeld=true;},()=>{shootHeld=false;});
if(legacy)legacy.style.display='none';canvas.style.display='block';
document.getElementById('depth-far').title='Движение вперёд';document.getElementById('depth-near').title='Движение назад';


 // Drag on the open right side of the world to orbit the chase camera.
 let cameraPointer=null,lastCameraX=0;
 canvas.addEventListener('pointerdown',e=>{
   if(e.clientX<window.innerWidth*.42)return;
   cameraPointer=e.pointerId;lastCameraX=e.clientX;
   try{canvas.setPointerCapture(e.pointerId);}catch(_){}
 });
 canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==cameraPointer)return;
   const dx=e.clientX-lastCameraX;lastCameraX=e.clientX;
   cameraYaw=Math.max(-1.25,Math.min(1.25,cameraYaw+dx*.006));
   render();
 });
 const stopCamera=e=>{if(e.pointerId===cameraPointer)cameraPointer=null;};
 canvas.addEventListener('pointerup',stopCamera);canvas.addEventListener('pointercancel',stopCamera);

 // Twin-stick style mobile movement: a single analog pad controls X and depth.
 const stick=document.getElementById('move-stick'),stickKnob=document.getElementById('move-stick-knob');
 let stickPointer=null;
 function releaseStick(){
   stickPointer=null;keys.left=keys.right=keys.depthFar=keys.depthNear=false;
   if(stickKnob)stickKnob.style.transform='translate(0px,0px)';
 }
 function moveStick(e){
   if(!stick||!stickKnob)return;
   const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width*.31,len=Math.hypot(dx,dy);
   if(len>max){dx=dx/len*max;dy=dy/len*max;}
   stickKnob.style.transform='translate('+dx+'px,'+dy+'px)';
   const nx=dx/max,ny=dy/max,dead=.20;
   keys.left=nx< -dead;keys.right=nx>dead;keys.depthFar=ny< -dead;keys.depthNear=ny>dead;
 }
 if(stick){
   // Track the finger at document level to avoid Android WebView pointer-capture quirks.
   stick.addEventListener('pointerdown',e=>{
     e.preventDefault();e.stopPropagation();stickPointer=e.pointerId;
     if(stick.setPointerCapture)try{stick.setPointerCapture(e.pointerId);}catch(_){}
     moveStick(e);
   },{passive:false});
   document.addEventListener('pointermove',e=>{
     if(e.pointerId===stickPointer){e.preventDefault();moveStick(e);}
   },{passive:false});
   const endStick=e=>{if(e.pointerId===stickPointer){e.preventDefault();releaseStick();}};
   document.addEventListener('pointerup',endStick,{passive:false});
   document.addEventListener('pointercancel',endStick,{passive:false});
 }
 // Familiar third-person keyboard layout: WASD/arrows move, Space jumps.
 document.addEventListener('keydown',e=>{
   let handled=true;
   switch(e.code){
     case 'ArrowLeft':case 'KeyA':keys.left=true;break;
     case 'ArrowRight':case 'KeyD':keys.right=true;break;
     case 'ArrowUp':case 'KeyW':keys.depthFar=true;break;
     case 'ArrowDown':case 'KeyS':keys.depthNear=true;break;
     case 'KeyQ':keys.depthFar=true;break;case 'KeyE':keys.depthNear=true;break;
     case 'Space':if(!e.repeat)jumpQueued=true;break;
     case 'KeyJ':case 'KeyF':shootHeld=true;break;
     case 'ShiftLeft':case 'ShiftRight':case 'KeyK':if(!e.repeat)dashQueued=true;break;
     default:handled=false;
   }
   if(handled){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener('keyup',e=>{
   let handled=true;
   switch(e.code){
     case 'ArrowLeft':case 'KeyA':keys.left=false;break;
     case 'ArrowRight':case 'KeyD':keys.right=false;break;
     case 'ArrowUp':case 'KeyW':case 'KeyQ':keys.depthFar=false;break;
     case 'ArrowDown':case 'KeyS':case 'KeyE':keys.depthNear=false;break;
     case 'KeyJ':case 'KeyF':shootHeld=false;break;
     default:handled=false;
   }
   if(handled){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 window.addEventListener('blur',releaseStick);
const hint=document.querySelector('.menu-hint');if(hint)hint.innerHTML='◀ ▶ — влево и вправо · ▲ ▼ — вперёд и назад · ПРЫЖОК<br>J / 🔫 — стрелять · SHIFT / ⚡ — рывок · P — пауза<br>Камера от третьего лица · свободное перемещение по трёхмерному миру';
reset();
 try{render();}catch(err){
   if(message){message.style.display='block';message.textContent='Ошибка 3D-рендера: '+(err&&err.message?err.message:String(err));}
   throw err;
 }
 window.addEventListener('resize',()=>{try{render();}catch(err){if(message){message.style.display='block';message.textContent='Ошибка 3D: '+err.message;}}},{passive:true});
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();
   if(message){message.style.display='block';message.textContent='3D-графика остановлена: WebGL потерял контекст. Перезапустите уровень.';}
 });

})();