import * as T from 'three';
import {tone,sound,save,read,bindKeys,labels} from './main.js';
export function drive(root, cleanup){
 root.innerHTML='<div class="stage" id="drive"><canvas class="scene"></canvas><div id="route"><small>FREE DRIVE</small><b></b><span></span></div><div id="dir"></div><canvas width="380" height="380" id="map"></canvas><div id="speed"><strong>000</strong> KM/H<div class="tank"><i></i></div><small>BOOST</small></div><div class="tip"></div><div id="carKeys" class="keys"></div><div class="mobile"><div><button data-code="ArrowLeft">◀</button><button data-code="ArrowRight">▶</button></div><div><button data-code="Space">Drift</button><button data-code="ShiftLeft">Boost</button><button data-code="ArrowDown">▼</button><button data-code="ArrowUp">▲</button></div></div></div>';
 const $=s=>root.querySelector(s),canvas=$('.scene'),map=$('#map').getContext('2d'),hud=$('#route'),dir=$('#dir'),tip=$('.tip');
 $('#carKeys').innerHTML=labels([['WASD','Drive'],['Space','Drift'],['Shift','Boost'],['C','Camera'],['R','Recover'],['T','Time trial']]);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.08,1500);
 scene.fog=new T.FogExp2(0xe88a91,.0034);
 const hemi=new T.HemisphereLight(0xffe1ee,0x8875d9,1.85),sunlight=new T.DirectionalLight(0xffddac,2.45);
 sunlight.position.set(150,185,-270);scene.add(hemi,sunlight);
 let seed=20262;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rnd()*a.length)],pi=Math.PI,tau=2*pi,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),sin=Math.sin,cos=Math.cos;
 const sky=new T.Mesh(new T.SphereGeometry(1160,40,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 ray;
 void main(){
 vec3 r=normalize(ray);
 float h=max(0.,r.y);
 vec3 col=mix(vec3(1.,.65,.44),vec3(1.,.34,.46),smoothstep(0.,.20,h));
 col=mix(col,vec3(.32,.19,.54),smoothstep(.13,.52,h));
 col=mix(col,vec3(.045,.055,.18),smoothstep(.42,.86,h));
 float d=distance(r,normalize(vec3(0.,.19,-1.)));
 col+=vec3(.5,.3,.09)*exp(-d*6.);
 if(d<.111 && (h>.14 || fract((h-.01)*60.)>.12+(.14-h)*3.)) col=mix(vec3(1.,.55,.24),vec3(1.,1.,.78),smoothstep(.03,.21,h));
 gl_FragColor=vec4(col,1.);
 }`}));
 scene.add(sky);
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,8);
 const matte=new T.MeshLambertMaterial({vertexColors:true}),unlit=new T.MeshBasicMaterial({vertexColors:true});
 // Bake the city into spatial chunks. Each visible chunk uses at most two draw calls.
 let chunks=new Map(),matrix=new T.Matrix4(),col=new T.Color(),v=new T.Vector3(),q=new T.Quaternion(),eu=new T.Euler(),sc=new T.Vector3();
 function bake(geo,x,y,z,w,h,d,c,lit=true,ry=0,rx=0,rz=0){
  let k=[Math.floor(x/140),Math.floor(z/140),+lit].join('/');
  if(!chunks.has(k))chunks.set(k,{p:[],n:[],c:[],ix:[],lit});
  let a=chunks.get(k),offset=a.p.length/3;
  q.setFromEuler(eu.set(rx,ry,rz,'YXZ'));matrix.compose(v.set(x,y,z),q,sc.set(w,h,d));col.set(c);
  let {position,normal}=geo.attributes;
  for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(matrix);a.p.push(v.x,v.y,v.z);v.fromBufferAttribute(normal,i).applyQuaternion(q);a.n.push(v.x,v.y,v.z);a.c.push(col.r,col.g,col.b);}
  for(let i of geo.index.array)a.ix.push(i+offset);
 }
 const box=(...args)=>bake(cube,...args);
 function bakeAll(){
  for(let a of chunks.values()){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.setIndex(a.ix);scene.add(new T.Mesh(g,a.lit?matte:unlit));}
  chunks.clear();
 }
 const blocks=[],roads=[],trees=[],glow=0xffdf9e,cyan=0x42fffb,pink=0xff3778;
 // The asphalt picks up a long, broken reflection of the setting sun.
 unlit.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 roadPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPos=position;');
  shader.fragmentShader='varying vec3 roadPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(abs(roadPos.y)<0.002 && diffuseColor.r<0.09) {
     vec3 eye=normalize(cameraPosition-roadPos);
     vec2 p=floor(roadPos.xz*vec2(18.,52.));
     float grain=fract(52.982*fract(dot(p,vec2(.06711,.00584))));
     float sun=pow(max(0.,dot(eye,normalize(vec3(0.,.19,1.)))),44.);
     diffuseColor.rgb*=.9+.21*grain;
     diffuseColor.rgb+=vec3(.22,.045,.014)*sun*(.34+.66*grain);
    }`);
 };
 box(0,-1.85,0,2500,3,2500,0x447ea7,false);
 box(0,-1,0,796,1.88,796,0x836c83);
 for(let i=0;i<90;i++){
  let a=i*tau/90,r=640+rnd()*180,h=24+rnd()*142;
  bake(cone,r*sin(a),-10,r*cos(a),80+rnd()*100,h*2,90+rnd()*70,0x7b608d);
 }
 function road(x,z,X,Z,lines=true){
  roads.push([x,z,X,Z]);let l=Math.hypot(x-X,z-Z),a=Math.atan2(X-x,Z-z),cx=(X+x)/2,cz=(Z+z)/2;
  box(cx,-.061,cz,20,.12,l+.32,0x38364e,false,a);
  for(let f of [-1,1]){
   box(cx+cos(a)*f*9,.012,cz-sin(a)*f*9,.14,.015,l,0xffe8cb,false,a);
   box(cx+cos(a)*f*.18,.012,cz-sin(a)*f*.18,.105,.02,l,0xffbc63,false,a);
   if(lines)for(let j=-l/2+5;j<l/2;j+=10)box(cx+cos(a)*f*4.6+j*sin(a),.014,cz-sin(a)*f*4.6+j*cos(a),.15,.015,3.8,0xc7ccdf,false,a);
  }
 }
 function palm(x,z,k=1){
  trees.push([x,z]);
  let h=(7+rnd()*4)*k,a=rnd()*tau;
  bake(cyl,x,h/2,z,.21,h,.21,0x663d45);
  for(let i=0;i<7;i++){
   let b=a+i*tau/7,r=(1.5+rnd()*.5)*k;
   bake(cone,x+r*sin(b),h+.22,z+r*cos(b),.79*k,4.3*k,.36*k,pick([0x185462,0x12445b,0x216365]),true,b,1.28+rnd()*.57);
   bake(cone,x+2*r*sin(b),h-.34,z+2*r*cos(b),.46*k,2.2*k,.17*k,0x13495a,true,b,2.15);
  }
  bake(cyl,x-1,.025,z+1,2.3,.02,1.1,0x564b64,false);
 }
 function lamp(x,z,f){
  box(x,3,z,.16,6,.16,0x34324c);
  box(x+f*.8,6,z,1.85,.16,.26,0x292742);
  box(x+f*1.3,5.9,z,.9,.1,.24,glow,false);
 }
 for(let i=-360;i<=360;i+=120){
  for(let j=-360;j<=360;j+=120){
   box(i,-.06,j,20,.12,20,0x38364e,false);
   for(let f of [-1,1])for(let t=-7.5;t<=8;t+=1.5){
    box(i+f*11,.025,j+t,2,.01,.78,0xb9abb4,false);
    box(i+t,.025,j+f*11,.78,.01,2,0xb9abb4,false);
   }
   if(j===360)continue;
   road(i,j+10,i,j+110);road(j+10,i,j+110,i);
   lamp(i+10.7,j+35,-1);lamp(i-10.7,j+85,1);
   for(let k of [18,49,76,102]){
    if(Math.abs(i)>=240 || i==0){palm(i+13,j+k);palm(i-13,j+k);}
    if(Math.abs(i)>=240){palm(j+k,i+13);palm(j+k,i-13);}
   }
  }
 }
 function building(x,z,w,d,h){
  let c=pick([0x315077,0x514071,0x303a60,0x643e64,0x494376,0x34446c,0x31355e]),accent=pick([pink,0xffab72,cyan,0xae74ff]);
  blocks.push([x,z,w*.5,d*.5]);
  box(x,h/2,z,w,h,d,c);box(x,h,z,w+.45,.8,d+.45,0x312d46);
  box(x,h+1.6,z,w*.62,3,d*.62,c);
  box(x-1,.055,z+1,w+4,.05,d+4,0x584d64,false);
  for(let f of [-1,1]){
   let facade=z+f*(d/2+.04),side=x+f*(w/2+.04);
   box(x,h-1,facade,w,.44,.1,accent,false);box(side,h-1,z,.1,.44,d,accent,false);
   box(x,2.4,facade,w-2,3,.13,0x211e3a);box(side,2.4,z,.13,3,d-2,0x211e3a);
   box(x,4.4,facade,w,.32,.9,accent,false);box(side,4.4,z,.9,.32,d,accent,false);
   for(let k=7;k<h-2;k+=4.3){
    let win=pick([0x18213b,0x29294b,0x252343,0x313457,0xffb082,0x838ecd]);
    box(x,k,facade,w-2,1.65,.09,win,false);box(side,k,z,.09,1.65,d-2,win,false);
    if(rnd()<.6){box(x+(rnd()-.5)*(w-8),k,facade+.09*f,4,1.62,.08,glow,false);box(side+.09*f,k,z+(rnd()-.5)*(d-8),.08,1.62,4,glow,false);}
   }
   for(let k of [-.32,-.1,.12,.34]){box(x+w*k,h/2,facade,.5,h,.5,c);box(side,h/2,z+d*k,.5,h,.5,c);}
  }
  if(h>53){box(x,h+6,z,.28,12,.28,0x181f36);box(x,h+12,z,.7,.7,.7,pink,false);}
 }
 for(let x=-300;x<360;x+=120)for(let z=-300;z<360;z+=120){
  let park=(x===300&&z!==60)||(x===-180&&z===-180)||(x===60&&z===180);
  box(x,0,z,99,.074,99,park?0x387368:0x84798b,false);
  if(park){for(let i=0;i<16;i++)palm(x+90*(rnd()-.5),z+90*(rnd()-.5));continue;}
  for(let i of [-23,23])for(let j of [-23,23]){
   let high=1-Math.min(.9,Math.hypot(x+i,z+j+60)/490);
   building(x+i,z+j,26+rnd()*13,29+rnd()*11,9+rnd()*high*100);
  }
 }
 // Tidal causeway along the east coast
 const bends=[[360,-240],[430,-240],[490,-220],[539,-165],[545,-95],[503,-20],[496,52],[541,132],[514,206],[444,240],[360,240]];
 for(let i=1;i<bends.length;i++){
  let [x,z]=bends[i-1],[X,Z]=bends[i],a=Math.atan2(X-x,Z-z),l=Math.hypot(X-x,Z-z);
  road(x,z,X,Z);bake(cyl,X,-.25,Z,10,.49,10,0x38364e,false);
  box((x+X)/2,-.5,(z+Z)/2,21,.92,l,0x433854,true,a);
  for(let j=4;j<l;j+=10)for(let f of [-1,1]){
   let px=x+j*sin(a)+10*f*cos(a),pz=z+j*cos(a)-10*f*sin(a);
   box(px,.45,pz,.36,1,.36,0x4e3445);box(px,1,pz,.46,.25,.46,cyan,false);
  }
 }
 for(let z=-340;z<360;z+=25){palm(-384,z,1.2);if(Math.abs(Math.abs(z)-240)>12)palm(384,z,1.2);}
 bakeAll();cube.dispose();cyl.dispose();cone.dispose();
 // Reuse a small atlas of original neon storefront signs.
 const names=['MOTEL','ARCADE','DUSK','CAFE','P A L M','VINYL','NOVA','MARKET'];
 const storefronts=names.map((name,i)=>{
  const cn=document.createElement('canvas');cn.width=512;cn.height=128;
  const ctx=cn.getContext('2d'),color=['#fd648a','#63fbfd','#ffcb87','#e697ff'][i%4];
  ctx.fillStyle='#201735';ctx.fillRect(0,0,512,128);
  ctx.strokeStyle=ctx.shadowColor=ctx.fillStyle=color;ctx.lineWidth=4;ctx.shadowBlur=13;
  ctx.strokeRect(6,6,500,116);ctx.textAlign='center';ctx.font='italic bold 77px Arial';ctx.fillText(name,256,91);
  let tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:tex});
 });
 const signPlane=new T.PlaneGeometry(8,2);
 blocks.forEach(([x,z,w,d],i)=>{
  const sign=new T.Mesh(signPlane,storefronts[(i*5+Math.floor(i/4))%8]);
  const f=x%120>0?x%120<60?-1:1:x%120< -60?-1:1;
  sign.position.set(x+f*(w+.46),5.22,z);sign.rotation.y=f*pi/2;scene.add(sign);
 });
 const plane=new T.BoxGeometry(),tire=new T.CylinderGeometry(.36,.36,.3,18);
 function car(c,detail=false){
  let body=new T.Group(),wheels=[],brakes=new T.MeshBasicMaterial({color:0xff2548});
  function part(x,y,z,w,h,l,color,rot=0,flat=false){
   let mesh=new T.Mesh(plane,color.isMaterial?color:flat?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.38,metalness:.14}));
   mesh.position.set(x,y,z);mesh.scale.set(w,h,l);mesh.rotation.x=rot;body.add(mesh);return mesh;
  }
  part(0,.045,.08,2.31,.015,4.76,0x232137,0,true);
  part(0,.45,0,2.04,.48,4.45,c);part(0,.76,.03,2.09,.34,4.34,c);
  part(0,.98,.24,1.82,.33,2.46,0x252442);
  part(0,1.18,.28,1.68,.31,1.74,0x242342);
  part(0,1.17,-.76,1.76,.1,1.08,0x57466d,-.53);
  part(0,1.18,1.24,1.79,.12,1.11,0x27203d,.48);
  part(0,1.425,.24,1.74,.115,1.32,c);
  part(0,.94,-1.59,2,.07,1.17,c);
  part(0,.715,2.21,2.02,.29,.08,0x201a30);
  part(0,.26,2.22,2.09,.165,.17,0x211f35);
  part(0,.24,-2.22,2.08,.11,.18,0x15172d);
  for(let f of [-1,1]){
   part(f*.67,.726,2.27,.61,.14,.04,brakes);
   part(f*.68,.72,-2.21,.58,.17,.09,0xffedc2,0,true);
   if(detail){
    part(f*.885,1.195,1.22,.105,.099,1.21,c,.47);part(f*.89,1.18,-.76,.087,.14,1.14,c,-.53);
    part(f*.93,1.1,.55,.09,.6,.11,c);part(f*1.119,1.05,-.53,.24,.13,.27,c);
    part(f*1.022,.28,0,.1,.19,2.52,0x251d37);part(f*.72,.25,2.34,.24,.14,.09,0x9990ad);
    part(f*.72,1.02,1.94,.09,.25,.18,0x222035);part(f*.67,.726,2.294,.66,.027,.02,0x801936);
   }
   for(let z of [-1.43,1.43]){
    let wheel=new T.Group();wheel.position.set(f*.98,.365,z);
    let m=new T.Mesh(tire,new T.MeshStandardMaterial({color:0x14121e}));m.rotation.z=pi/2;wheel.add(m);
    if(detail){
     let rim=new T.Mesh(tire,new T.MeshStandardMaterial({color:0xffb15a}));rim.scale.set(.71,.08,.71);rim.rotation.z=pi/2;rim.position.x=f*.151;wheel.add(rim);
     for(let j=0;j<3;j++){let spoke=new T.Mesh(plane,new T.MeshLambertMaterial({color:0x272339}));spoke.position.x=f*.17;spoke.scale.set(.04,.09,.4);spoke.rotation.x=j*pi/3;wheel.add(spoke);}
    }
    wheels.push(wheel);body.add(wheel);
   }
  }
  if(detail){
   part(0,1.145,1.98,2.28,.09,.37,0x1a1a30);
   part(0,1.17,2.14,2.31,.06,.08,c);
   for(let i=0;i<5;i++)part(0,1.417-.085*i,.97+.172*i,1.72,.05,.105,0x100f25,.4);
   let plate=document.createElement('canvas');plate.width=256;plate.height=70;let p=plate.getContext('2d');p.fillStyle='#f6dfad';p.fillRect(0,0,256,70);p.fillStyle='#24223e';p.font='bold 52px monospace';p.textAlign='center';p.fillText('AG • 86',128,53);
   let tex=new T.CanvasTexture(plate);tex.colorSpace=T.SRGBColorSpace;
   part(0,.503,2.26,.59,.17,.045,new T.MeshBasicMaterial({map:tex}));
  }
  scene.add(body);return {body,wheels,brakes};
 }
 const player=car(0x00dfda,true);
 const halo=document.createElement('canvas');halo.width=halo.height=128;
 let ink=halo.getContext('2d'),rad=ink.createRadialGradient(64,64,0,64,64,64);
 rad.addColorStop(0,'#fff');rad.addColorStop(.32,'#ffffff84');rad.addColorStop(1,'#ffffff00');ink.fillStyle=rad;ink.fillRect(0,0,128,128);
 let haze=new T.CanvasTexture(halo),jets=[],lights=[];
 for(let f of [-1,1]){
  let light=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xff1540,depthWrite:false,blending:T.AdditiveBlending,opacity:.52}));
  light.scale.set(1.5,.56,1);light.position.set(f*.67,.73,2.33);player.body.add(light);lights.push(light);
  let jet=new T.Sprite(new T.SpriteMaterial({map:haze,color:0x36cdff,depthWrite:false,blending:T.AdditiveBlending}));
  jet.position.set(f*.72,.27,2.61);player.body.add(jet);jets.push(jet);
 }
 const under=new T.Mesh(new T.PlaneGeometry(4.4,6.6),new T.MeshBasicMaterial({map:haze,color:0x17deda,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending}));
 under.rotation.x=-pi/2;under.position.y=.079;player.body.add(under);
 const strips=new T.InstancedMesh(plane,new T.MeshBasicMaterial({color:0x191625,transparent:true,opacity:.55}),250);
 strips.frustumCulled=false;strips.count=0;scene.add(strips);
 let mark=0,oldX,oldZ,oldAngle;
 function skids(){
  if(!sliding){oldX=undefined;return;}
  if(oldX===undefined){oldX=x;oldZ=z;oldAngle=yaw;return;}
  if(Math.hypot(x-oldX,z-oldZ)<.53)return;
  for(let f of [-1,1]){
   let x1=oldX+1.43*sin(oldAngle)+f*cos(oldAngle),z1=oldZ+1.43*cos(oldAngle)-f*sin(oldAngle);
   let x2=x+1.43*sin(yaw)+f*cos(yaw),z2=z+1.43*cos(yaw)-f*sin(yaw);
   matrix.compose(v.set((x1+x2)*.5,.048,(z1+z2)*.5),q.setFromEuler(eu.set(0,Math.atan2(x2-x1,z2-z1),0)),sc.set(.23,.006,Math.hypot(x2-x1,z2-z1)+.03));
   strips.setMatrixAt(mark++%250,matrix);strips.count=Math.min(250,mark);
  }
  strips.instanceMatrix.needsUpdate=true;oldX=x;oldZ=z;oldAngle=yaw;
 }
 const traffic=Array.from({length:14},(_,i)=>({...car(pick([0xe76c56,0x7a75ee,0xffb942,0xe8efed,0x274066])),r:120*(1+i%3),dist:rnd()*960,rate:8+rnd()*6}));
 const route=[[4,120],[4,-120],[4,-236],[360,-236],...bends.slice(1,-1),[360,236],[4,236],[4,180]];
 const pickups=[[-240,0],[-360,-240],[-120,360],[240,120],[120,-360],[0,-120],[540,-120],[360,360]];
 const gems=pickups.map(([x,z])=>{let gem=new T.Mesh(new T.OctahedronGeometry(1.6),new T.MeshBasicMaterial({color:0x5dffff,wireframe:true}));gem.add(new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x26f5da})));gem.position.set(x,2,z);scene.add(gem);return gem;});
 const gate=new T.Group();scene.add(gate);for(let f of [-1,1]){
  let pole=new T.Mesh(new T.BoxGeometry(.4,11,.4),new T.MeshBasicMaterial({color:cyan}));pole.position.set(f*8.5,5.5,0);gate.add(pole);
 }
 let banner=new T.Mesh(new T.BoxGeometry(17.5,.55,.45),new T.MeshBasicMaterial({color:cyan}));banner.position.y=11;gate.add(banner);
 for(let f of [-1,1]){let mark=new T.Mesh(new T.BoxGeometry(2,.46,.45),new T.MeshBasicMaterial({color:0xffffce}));mark.position.set(f*.78,7.3,0);mark.rotation.z=f*.55;gate.add(mark);}
 let x=4,z=180,yaw=0,follow=0,speed=0,side=0,view=0,boost=1,time=0,delay=0,trial=false,idx=0,elapsed=0,best=+read('time',0),notice=0,bumper=0,found=0,odometer=0;
 function say(s,t=2.3){tip.innerText=s;notice=time+t;}
 function spawn(){x=4;z=180;yaw=follow=side=speed=0;boost=1;bumper=0;oldX=undefined;}
 function startTrial(){spawn();trial=!trial;idx=0;delay=trial?3:0;elapsed=0;say(trial?'Coast circuit':'Free drive');}
 function recover(){
  if(!trial||!idx)spawn();else {let a=route[idx-1],b=route[idx];x=a[0];z=a[1];yaw=follow=Math.atan2(x-b[0],z-b[1]);speed=side=0;}
  oldX=undefined;say('Back on the road');
 }
 const keys=bindKeys(root,cleanup,k=>{if(k==='KeyC')view=(view+1)%3;if(k==='KeyR')recover();if(k==='KeyT')startTrial();});
 let motor,level;
 function audio(){
  let ac=sound();if(!ac||motor)return;
  motor=ac.createOscillator();level=ac.createGain();motor.type='triangle';level.gain.value=0;motor.connect(level).connect(ac.destination);motor.start();
 }
 function nearRoad(xx,zz){
  if(Math.abs(xx)<392&&Math.abs(zz)<392)return true;
  for(let i=1;i<bends.length;i++){
   let [u,v]=bends[i-1],[U,V]=bends[i],dx=U-u,dz=V-v,t=clamp(((xx-u)*dx+(zz-v)*dz)/(dx*dx+dz*dz),0,1);
   if(Math.hypot(xx-u-t*dx,zz-v-t*dz)<9.85)return true;
  }return false;
 }
 let sliding=false;
 function tick(dt){
  time+=dt;bumper-=dt;
  let gas=keys.KeyW||keys.ArrowUp,brake=keys.KeyS||keys.ArrowDown,turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0),drift=keys.Space;
  if(gas||brake)audio();
  let turbo=(keys.ShiftLeft||keys.ShiftRight)&&gas&&boost>.01&&speed>2;
  if(delay>0){
   let a=Math.ceil(delay);delay=Math.max(0,delay-dt);say(delay?String(Math.ceil(delay)):'GO',.75);
   if(Math.ceil(delay)!==a)tone(delay?400:850,.16);gas=brake=false;
  }else if(trial)elapsed+=dt;
  boost=clamp(boost+(turbo?-.36:.108)*dt,0,1);
  if(gas)speed+=(speed<0?30:turbo?30:15)*dt;
  if(brake)speed-=(speed>0?33:10)*dt;
  if(!brake&&!gas)speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*4.8);
  speed=clamp(speed/(1+dt*(.045+.0044*Math.abs(speed)+(drift?.45:0))),-16,72);
  let spin=turn*Math.min(1,Math.abs(speed)/6)*Math.sign(speed)*(drift?2.48:1.77-Math.abs(speed)*.012)*dt;
  yaw+=spin;side=(side+speed*spin)*Math.exp(-dt*(drift?2.25:11.8));
  sliding=drift&&Math.abs(side)>3;
  let xx=x+(-sin(yaw)*speed+cos(yaw)*side)*dt,zz=z+(-cos(yaw)*speed-sin(yaw)*side)*dt;
  let hit=!nearRoad(xx,zz);
  if(!hit)for(let [u,v,w,h] of blocks)if(Math.abs(xx-u)<w+1.6&&Math.abs(zz-v)<h+1.6){hit=true;break;}
  if(!hit)for(let [u,v] of trees)if((xx-u)**2+(zz-v)**2<1.65){hit=true;break;}
  for(let a of traffic){
   a.dist+=a.rate*dt;let l=a.r*2,k=Math.floor(a.dist/l)%4,n=a.dist%l-a.r;
   let u=[a.r-3,-n,-a.r+3,n][k],v=[-n,-a.r+3,n,a.r-3][k];
   a.body.position.set(u,0,v);a.body.rotation.y=k*pi/2;
   a.body.visible=!trial&&Math.hypot(x-u,z-v)<390;
   if(a.body.visible&&bumper<=0&&Math.hypot(xx-u,zz-v)<3.35)hit=true;
  }
  if(hit){if(bumper<=0){tone(82,.16,'triangle');bumper=.68;}speed*=-.29;side=0;}else{x=xx;z=zz;}
  odometer+=Math.abs(speed)*dt;
  if(motor){let ac=sound();level.gain.value=ac&&Math.abs(speed)>1?.025:0;motor.frequency.value=48+(Math.abs(speed)%15)*5+Math.abs(speed)*1.2;}
  let b=player.body;b.position.set(x,.01,z);b.rotation.order='YXZ';b.rotation.y=yaw;b.rotation.z=clamp(side*.006,-.09,.09);
  player.brakes.color.set(brake?0xffb5ae:0xff1647);
  lights.forEach(l=>l.material.opacity=brake?.95:.48);
  jets.forEach(j=>{j.visible=!!turbo;j.scale.set(1.36,1.24+.24*sin(time*55),1);});
  under.material.opacity=turbo?.86:.4;skids();
  for(let wh of player.wheels){wh.rotation.x-=speed*dt/.36;wh.rotation.y=wh.position.z<0?turn*.32:0;}
  follow+=(yaw-follow)*(1-Math.exp(-dt*(view===2?22:6)));
  let dist=view===2?-.2:view===1?13:7.8,high=view===2?1.7:view===1?7:3.32;
  for(let [u,v,w,h] of blocks){
   if(Math.abs(u-x)>w+15||Math.abs(v-z)>h+15)continue;
   while(dist>0&&Math.abs(x+sin(follow)*dist-u)<w+.72&&Math.abs(z+cos(follow)*dist-v)<h+.72)dist-=.5;
  }
  if(dist<3){dist=-.2;high=1.72;}
  cam.position.set(x+sin(follow)*dist,high,z+cos(follow)*dist);
  cam.lookAt(x-sin(follow)*13,view===2?1:1.18,z-cos(follow)*13);
  cam.fov+=((turbo?78:62+Math.abs(speed)*.135)-cam.fov)*dt*5;cam.updateProjectionMatrix();
  sky.position.copy(cam.position);
  gate.visible=trial;
  if(trial){
   let [u,v]=route[idx],prev=idx?route[idx-1]:[4,180];
   gate.position.set(u,0,v);gate.rotation.y=Math.atan2(u-prev[0],v-prev[1]);
   if(Math.hypot(u-x,v-z)<12){
    tone(935,.15);if(++idx===route.length){
     trial=false;if(!best||elapsed<best){best=elapsed;save('time',best);}
     say('FINISH  /  '+elapsed.toFixed(2)+' s   •   BEST  '+best.toFixed(2)+' s',6);
    }
   }
  }
  for(let g of gems){g.position.y=2+.32*sin(3*time);g.rotation.y=time*1.9;
   g.visible=!trial&&!g.userData.taken;
   if(!trial&&g.visible&&Math.hypot(x-g.position.x,z-g.position.z)<4.6){
    g.visible=false;g.userData.taken=true;found++;tone(680,.23);say(found===8?'All 8 collected  /  Coast explorer':'Crystal collected   '+found+' / 8');
   }
  }
 }
 function drawHud(){
  let m=map;m.clearRect(0,0,380,380);m.save();m.translate(165,190);m.scale(.33,.33);
  m.strokeStyle='#afbad3';m.lineWidth=12;m.lineCap='round';m.beginPath();
  for(let [u,v,U,V] of roads){m.moveTo(u,v);m.lineTo(U,V);}m.stroke();
  function dot(u,v,c,r){m.fillStyle=c;m.beginPath();m.arc(u,v,r,0,tau);m.fill();}
  if(trial){
   m.strokeStyle='#51fff1';m.lineWidth=14;m.beginPath();m.moveTo(...(idx?route[idx-1]:[4,180]));
   for(let j=idx;j<route.length;j++)m.lineTo(...route[j]);m.stroke();
   let [u,v]=route[idx],d=Math.hypot(u-x,v-z);dot(u,v,'#ffb653',30);dot(u,v,'#fff',13);
   dir.style.transform='rotate('+(follow+Math.atan2(u-x,z-v))+'rad)';
   hud.firstChild.textContent='COAST CIRCUIT   /   '+(idx+1)+' OF '+route.length;hud.children[1].textContent=elapsed.toFixed(2)+' s';hud.lastChild.textContent=Math.round(d)+' m to gate';
  }else{
   for(let g of gems)if(g.visible)dot(g.position.x,g.position.z,'#34ffe8',18);
   hud.firstChild.textContent='FREE DRIVE   /   '+(x>392?'TIDAL BRIDGE':Math.abs(x)>248||Math.abs(z)>248?'PALM BEACH':'DOWNTOWN');
   hud.children[1].textContent=found+' / 8 crystals';hud.lastChild.textContent=best?'Circuit best  '+best.toFixed(2)+' s':'Press T for a time trial';
  }
  dir.hidden=!trial;m.translate(x,z);m.rotate(-yaw);m.beginPath();m.moveTo(0,-40);m.lineTo(28,30);m.lineTo(0,18);m.lineTo(-28,30);m.closePath();m.fillStyle='#ff6f50';m.fill();m.strokeStyle='white';m.lineWidth=7;m.stroke();m.restore();
  $('#speed strong').textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(3,'0');$('.tank i').style.width=boost*100+'%';tip.hidden=notice<time;
 }
 let w=0,h=0;
 function frame(dt){
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){
   w=canvas.clientWidth;h=canvas.clientHeight;renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,Math.sqrt(2100000/(w*h))));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  }
  for(let n=Math.max(1,Math.ceil(dt*90)),i=0;i<n;i++)tick(dt/n);
  drawHud();renderer.render(scene,cam);
 }
 cleanup.push(()=>{if(motor){motor.stop();motor.disconnect();level.disconnect();}scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});renderer.dispose();renderer.forceContextLoss();});
 return frame;
}
