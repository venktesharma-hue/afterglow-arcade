import M from 'matter-js';
import {tone,bindKeys} from './main.js';
const {Engine,World,Bodies,Body,Composite,Constraint,Query,Events,Sleeping}=M;
export function fracture(root,cleanup){
 const names=['Skyline','Viaduct','Citadel','Empty lot'],tools=['Cannon','Blast','Grab','Build'];
 root.innerHTML='<div class="stage" id="break"><canvas class="scene"></canvas><div id="site"><small>TEST SITE</small><select aria-label="Structure">'+names.map((a,i)=>'<option value="'+i+'">0'+(i+1)+' / '+a+'</option>').join('')+'</select></div><div id="stats"></div><div class="tools">'+tools.map((s,i)=>'<button><kbd>'+(i+1)+'</kbd>'+s+'</button>').join('')+'<em></em><button>Slow-mo</button><button>Reset</button></div><div id="hint"></div></div>';
 const $=s=>root.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),buttons=[...root.querySelectorAll('.tools button')],W=1440,H=810,F=692;
 let engine=Engine.create({enableSleeping:true,positionIterations:11,velocityIterations:8}),world=engine.world;
 engine.gravity.y=1.22;
 let fx=[],rings=[],balls=[],dust=[],tool=0,slow=false,site=0,t=0,shake=0,grab=null,drag=false,lastShot=-1,damage=0,ptr={x:795,y:399},origin={x:149,y:F-76},seed=0,broken=new Set(),lastImpact=-1;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
 function line(x,y,u,v,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
 function label(str,x,y,size,col){c.fillStyle=col;c.font=size+'px Mono,monospace';c.fillText(str,x,y);}
 function gradient(y,z,a,b){let g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 const back=document.createElement('canvas');back.width=W*2;back.height=H*2;
 function background(){
  seed=551;
  rect(0,0,W,H,gradient(0,630,'#2a5377','#ffce94'));
  circle(375,238,92,'#ffdfac');circle(375,238,83,'#ffefcb');
  for(let i=0;i<32;i++)rect(rand()*W,120+rand()*290,50+rand()*235,1+rand()*5,'#ffdeb041');
  for(let j=0;j<3;j++){
   c.fillStyle=['#997f81','#716e7a','#545e71'][j];c.beginPath();c.moveTo(0,F);
   for(let x=0;x<=1500;x+=50)c.lineTo(x,380+j*66+Math.sin(x/105+j)*47+rand()*54);c.lineTo(W,F);c.fill();
  }
  for(let i=0;i<68;i++){
   let x=rand()*W,y=438+rand()*188,w=25+rand()*88;
   rect(x,y,w,F-y,'#3d4b60');rect(x+7,y-5,w*.48,8,'#3d4b60');
   if(i%4==0)rect(x+20,y-38,2,42,'#3d4b60');
   for(let j=0;j<5;j++)for(let k=0;k<4;k++)if(rand()<.54)rect(x+5+j*13,y+10+k*16,6,4,'#eab68d87');
  }
  function crane(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);
   let a='#323e51';
   for(let u of [-10,10])line(u,0,u,900,a,5);
   for(let j=0;j<25;j++){line(-10,j*25,10,j*25+25,a,2);line(10,j*25,-10,j*25+25,a,2);}
   line(-88,-14,286,-14,a,4);line(-88,0,286,0,a,5);
   for(let j=-88;j<275;j+=20){line(j,0,j+10,-14,a,2);line(j+10,-14,j+20,0,a,2);}
   line(-88,-14,0,-80,a,2);line(0,-80,238,-14,a,2);line(0,-80,0,5,a,6);
   rect(-87,0,44,27,a);rect(9,2,30,25,a);rect(12,4,23,16,'#b49883');
   line(174,0,174,120,a,2);line(186,0,186,120,a,2);rect(170,119,21,17,a);circle(180,143,6,a);circle(0,-81,4,'#ff5b42');c.restore();
  }
  crane(174,321,.86);crane(1210,188,1.2);
  for(let i=0;i<26;i++){let x=i*57;rect(x,590+rand()*45,53,120,'#29364c');}
  for(let y of [640,651,665])rect(0,y,W,4,'#172339');
  for(let x=0;x<W;x+=53)rect(x,623,5,70,'#172339');
  rect(0,F,W,H-F,'#131d2b');rect(0,F,W,7,'#788393');rect(0,F+8,W,13,'#303840');
  for(let x=0;x<W;x+=32)line(x,F+19,x+10,F+9,'#ffbc4b',9);
  for(let x=0;x<W;x+=90){rect(x,F+22,1,78,'#222d40');circle(x+17,F+35,3,'#454e59');}
  back.getContext('2d').drawImage(canvas,0,0,back.width,back.height);
 }
 canvas.width=W*2;canvas.height=H*2;c.scale(2,2);background();
 function block(x,y,w,h,kind){
  let b=Bodies.rectangle(x,y,w,h,{density:kind==='glass'?.001:kind==='girder'?.003:.002,friction:.72,restitution:.045,slop:.022});
  Object.assign(b,{kind,w,h,x0:x,y0:y,pattern:rand()});World.add(world,b);Sleeping.set(b,true);return b;
 }
 function tower(x,y,n,cols){
  let w=98*cols;
  for(let i=0;i<n;i++){
   for(let j=0;j<cols;j++){
    let xx=x-w/2+49+98*j;
    block(xx,y-34,45,68,i%3===1&&j%2===0?'glass':'column');
   }
   for(let j=0;j<cols;j++)block(x-w/2+49+98*j,y-77,97.8,18,'girder');
   y-=86;
  }
  for(let j=0;j<cols;j++)if(j%2===0)block(x-w/2+49+98*j,y-21,41,42,'crate');
 }
 function reset(){
  World.clear(world,false);Engine.clear(engine);grab=null;drag=false;fx=[];rings=[];balls=[];broken.clear();damage=shake=0;
  World.add(world,[Bodies.rectangle(W/2,F+45,W+900,90,{isStatic:true}),Bodies.rectangle(-35,H/2,70,H*3,{isStatic:true}),Bodies.rectangle(W+35,H/2,70,H*3,{isStatic:true})]);
  if(site===0){tower(618,F,3,2);tower(876,F,6,3);tower(1134,F,4,2);}
  if(site===1){
   for(let x of [478,774,1070,1366])tower(x,F,3,1);
   for(let b of Composite.allBodies(world))if(b.kind==='crate')World.remove(world,b);
   for(let i=0;i<3;i++)block(626+i*296,F-268,295,20,'girder');
   for(let j=0;j<10;j++)block(472+j*98,F-305,54,54,j%3?'crate':'glass');
  }
  if(site===2){
   tower(520,F,5,2);tower(1230,F,5,2);
   for(let i=0;i<7;i++)for(let j=i;j<13-i;j++)block(875+(j-6)*39,F-19-i*38,38.8,38,i%3?'crate':'glass');
  }
  if(site===3)choose(3);
 }
 function choose(i){
  if(grab)World.remove(world,grab);grab=null;drag=false;tool=i;
  buttons.forEach((b,j)=>b.classList.toggle('on',j===i||j===4&&slow));
  $('#hint').textContent=['Aim anywhere and click to fire • Hold for a heavier shot','Click to send a shockwave through the structure','Drag any loose part or beam • Release to throw','Click to drop crates • Hold Shift for glass'][i];
 }
 buttons.forEach((b,i)=>b.onclick=()=>{if(i<4)choose(i);else if(i===4){slow=!slow;choose(tool);}else reset();});
 $('select').onchange=e=>{site=+e.target.value;reset();e.target.blur();};
 const keys=bindKeys(root,cleanup,k=>{if(/Digit[1-4]/.test(k))choose(+k.slice(-1)-1);if(k==='KeyR')reset();if(k==='KeyQ')buttons[4].click();});
 choose(0);reset();
 function debris(x,y,color,count,s=1){
  for(let i=0;i<count;i++)fx.push({x,y,dx:(rand()-.5)*12*s,dy:-rand()*10*s,r:2+rand()*5,color,life:.42+rand()*.85});
  if(fx.length>460)fx.splice(0,fx.length-460);
 }
 function wake(x,y,r){
  for(let b of Composite.allBodies(world))if(!b.isStatic&&Math.abs(b.position.x-x)<r&&(b.position.y<y+r))Sleeping.set(b,false);
 }
 function blast(x,y){
  wake(x,y,278);shake=12;debris(x,y,'#ffba47',55,2);tone(64,.36,'triangle');rings.push({x,y,age:0});
  for(let b of Composite.allBodies(world)){
   if(b.isStatic)continue;
   let dx=b.position.x-x,dy=b.position.y-y,d=Math.hypot(dx,dy)+1;
   if(d>220)continue;
   if(b.kind==='glass'&&d<122)broken.add(b);
   let f=31*(1-d/220);
   Body.setVelocity(b,{x:f*dx/d,y:f*(dy/d-.46)});Body.setAngularVelocity(b,(rand()-.5)*.28);
  }
 }
 let down=0,weight=()=>drag?Math.min(1,(performance.now()-down)/1100):0;
 function aim(){
  let a=Math.atan2(Math.min(65,ptr.y-origin.y),Math.max(25,ptr.x-origin.x)),v=27+weight()*11;
  return {x:origin.x+Math.cos(a)*80,y:origin.y+Math.sin(a)*80,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a};
 }
 function fire(){
  let {x,y,vx,vy}=aim(),r=15+weight()*9;
  let b=Bodies.circle(x,y,r,{density:.012,restitution:.36,frictionAir:.001});b.kind='ball';World.add(world,b);Body.setVelocity(b,{x:vx,y:vy});
  balls.push(b);if(balls.length>12)World.remove(world,balls.shift());
  debris(x,y,'#ffd481',17);shake=4;lastShot=t;tone(92,.15,'triangle');
 }
 function pos(e){let r=canvas.getBoundingClientRect();ptr.x=(e.clientX-r.left)*W/r.width;ptr.y=(e.clientY-r.top)*H/r.height;}
 canvas.onpointermove=e=>{pos(e);if(grab)grab.pointA={...ptr};};
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;pos(e);canvas.setPointerCapture(e.pointerId);drag=true;down=performance.now();
  if(tool===1)blast(ptr.x,ptr.y);
  if(tool===2){
   let b=Query.point(Composite.allBodies(world),ptr).find(b=>!b.isStatic);
   if(b){wake(ptr.x,ptr.y,160);grab=Constraint.create({pointA:{...ptr},bodyB:b,pointB:{x:ptr.x-b.position.x,y:ptr.y-b.position.y},stiffness:.16,damping:.09,length:0});World.add(world,grab);}
  }
  if(tool===3&&world.bodies.length<230&&ptr.y<F-22){
   let b=block(ptr.x,ptr.y,41,41,e.shiftKey?'glass':'crate');Sleeping.set(b,false);
  }
 };
 canvas.onpointerup=()=>{if(tool===0&&drag)fire();release();};
 function release(){drag=false;if(grab)World.remove(world,grab);grab=null;}
 canvas.onpointercancel=release;
 Events.on(engine,'collisionStart',e=>{
  for(let p of e.pairs){
   let a=p.bodyA,b=p.bodyB,s=Math.hypot(a.velocity.x-b.velocity.x,a.velocity.y-b.velocity.y);
   if(s<5)continue;
   let {x,y}=p.collision.supports[0]||a.position;
   wake(x,y,110);
   for(let o of [a,b])if(o.kind==='glass'&&s>7)broken.add(o);
   if(s>8){debris(x,y,'#ffd389',6);shake=Math.max(shake,Math.min(7,s/4));if(t-lastImpact>.1){tone(110+rand()*100,.077,'triangle');lastImpact=t;}}
  }
 });
 function draw(b){
  if(!b.kind)return;
  let {x,y}=b.position;c.save();c.translate(x,y);c.rotate(b.angle);
  if(b.kind==='ball'){let r=b.circleRadius;circle(0,0,r,'#112234');circle(0,-1,r-2,gradient(-r,r,'#a6c3ce','#0b1226'));circle(-r*.3,-r*.48,r*.2,'#fff');}
  else{
   let {w,h}=b;c.translate(-w/2,-h/2);rect(0,0,w,h,'#142033');
   if(b.kind==='girder'){
    rect(1,1,w-2,h-2,'#ed712a');rect(2,4,w-4,h-9,'#a33e25');rect(1,1,w-2,2,'#ffc67e');
    for(let x=8;x<w;x+=18)circle(x,9,2,'#f69e5b');
   }else if(b.kind==='glass'){
    rect(2,2,w-4,h-4,gradient(0,h,'#a5f8fe','#4098be'));rect(4,4,w-8,h-8,'#26759990');
    line(7,h*.58,w*.56,7,'#cdfbff90',4);line(w*.49,h-7,w-7,h*.46,'#dfffff60',2);
   }else if(b.kind==='crate'){
    rect(2,2,w-4,h-4,'#ffb943');rect(5,5,w-10,h-10,'#b9672a');
    line(4,4,w-4,h-4,'#ffba51',4);line(4,h-4,w-4,4,'#ffba51',4);
   }else{
    rect(1,1,w-2,h-2,'#708499');rect(4,1,w-11,h-4,'#384b62');rect(4,2,3,h-4,'#263145');
    line(6,7,w-8,h-7,'#92a4aa',4);line(6,h-7,w-8,7,'#8295a5',4);rect(1,1,w-2,5,'#242e41');
    for(let i of [6,w-7])for(let j of [6,h-6])circle(i,j,2,'#cad3db');
   }
  }c.restore();
 }
 let acc=0;
 function frame(dt){
  dt*=slow?.25:1;t+=dt;acc+=dt;
  while(acc>=1/90){
   Engine.update(engine,1000/90);acc-=1/90;
   for(let b of broken){
    if(b===grab?.bodyB)release();World.remove(world,b);debris(b.position.x,b.position.y,'#91f8ff',18);damage++;wake(b.position.x,b.position.y,135);
   }broken.clear();
  }
  c.save();shake*=Math.exp(-8*dt);c.translate((rand()-.5)*shake,(rand()-.5)*shake);
  c.drawImage(back,0,0,W,H);
  let moved=0;
  for(let b of world.bodies){draw(b);if(b.kind&&b.kind!=='ball'&&Math.hypot(b.position.x-b.x0,b.position.y-b.y0)>27)moved++;}
  for(let a of fx){a.x+=a.dx*dt*60;a.y+=a.dy*dt*60;a.dy+=dt*22;a.life-=dt;c.globalAlpha=Math.max(0,Math.min(1,a.life*2));rect(a.x,a.y,a.r,a.r,a.color);}c.globalAlpha=1;fx=fx.filter(a=>a.life>0);
  for(let a of rings){a.age+=dt;c.beginPath();c.arc(a.x,a.y,a.age*625,0,Math.PI*2);c.lineWidth=10;c.strokeStyle='rgba(255,232,164,'+Math.max(0,1-a.age*3)+')';c.stroke();}rings=rings.filter(a=>a.age<.34);
  let {x,y,a,vx,vy}=aim();
  if(tool===0)for(let i=0;i<32;i++){
   x+=vx;vy+=.338;y+=vy;if(y>=F)break;
   circle(x,y,drag?3.6:2.55,'#fffad6');
  }
  c.save();c.translate(origin.x,origin.y);c.rotate(a);c.translate(Math.min(0,(t-lastShot)*90-14),0);
  rect(0,-21,75,42,'#111c2c');rect(0,-16,75,26,'#455970');rect(61,-25,15,50,'#172032');rect(64,-22,7,44,'#ffae35');rect(8,-14,49,5,'#96a3ad');c.restore();
  rect(114,612,70,58,'#263447');circle(149,616,33,'#192131');circle(149,616,25,'#ec7b29');circle(149,616,12,'#a3462a');
  rect(70,646,155,33,'#ffad3c');rect(81,652,133,11,'#bf5720');rect(56,664,183,27,'#182032');
  for(let i=70;i<239;i+=28)circle(i,677,9,'#465364');
  if(grab)line(grab.bodyB.position.x,grab.bodyB.position.y,ptr.x,ptr.y,'#ffda72',3);
  if(tool===1){circle(ptr.x,ptr.y,119,'#ffab3a21');circle(ptr.x,ptr.y,9,'#ffad3c');}
  if(tool===3)rect(ptr.x-20,ptr.y-20,40,40,'#ffcf7c88');
  c.restore();$('#stats').innerHTML='<b>'+String(moved+damage).padStart(2,'0')+'</b> DISPLACED &nbsp; / &nbsp; <b>'+String(damage).padStart(2,'0')+'</b> SHATTERED';
 }
 cleanup.push(()=>{Events.off(engine);World.clear(world,false);Engine.clear(engine);});
 return frame;
}
