// Original poster illustrations and the live garden use the same layered canvas artwork.
export const fox=new Image();fox.src='assets/miso.png';
export function sprite(c,x,y,w,state,phase,dir=1){
 if(!fox.naturalWidth)return;let i=Math.floor(phase*24)%24;
 c.save();c.translate(x,y);c.scale(dir*w/260,w/260);c.drawImage(fox,260*(i%8),220*(3*state+Math.floor(i/8)),260,220,-130,-197,260,220);c.restore();
}
export function art(canvas,index){
 const c=canvas.getContext('2d'),wide=index===4,W=wide?1440:540,H=wide?810:900;
 canvas.width=W*1.5;canvas.height=H*1.5;c.scale(1.5,1.5);
 let seed=124523+index;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 function fill(color){c.fillStyle=color;c.fill();}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
 function circle(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill(col);}
 function poly(col,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();fill(col);}
 function line(col,w,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 function grad(y,z,...a){let g=c.createLinearGradient(0,y,0,z);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g;}
 function light(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,g);}
 function star(x,y,s,color){poly(color,x-s,y,x-s*.16,y-s*.16,x,y-s*1.4,x+s*.16,y-s*.16,x+s,y,x+s*.16,y+s*.16,x,y+s*1.4,x-s*.16,y+s*.16);}
 if(index===0){
  rect(0,0,W,H,grad(0,530,'#372668','#ec5378','#ff834e','#ffbb63'));
  for(let i=0;i<80;i++)circle(rand()*W,rand()*220,rand()*1.6,'#ffe6c695');
  light(294,270,299,'#ff9020');c.save();c.beginPath();c.arc(290,260,152,0,Math.PI*2);c.clip();
  let g=grad(90,400,'#fffcdc','#ffe585','#ff6345');rect(0,0,W,260,g);
  for(let i=0;i<9;i++)rect(0,263+i*17,W,15-i,g);c.restore();
  for(let j=0;j<3;j++){
   let color=['#ad4970','#612f60','#261f47'][j];
   for(let x=-45;x<540;){
    let w=12+rand()*38,y=350+45*j-rand()*(Math.abs(265-x)*.86+32);
    rect(x,y,w,430-y,color);rect(x+4,y-8,w*.55,15,color);if(rand()<.3)rect(x+w*.32,y-42,2,48,color);
    for(let z=y+6;z<416;z+=9)for(let n=x+4;n<x+w-3;n+=7)if(rand()<.25)rect(n,z,3,4,'#ffb98599');
    x+=w+rand()*4;
   }
  }
  rect(0,405,W,510,grad(405,695,'#c74969','#462454','#14162d'));
  for(let i=0;i<65;i++){let x=rand()*W;line(pick(['#ffdd9d55','#e4546d79','#50163876']),rand()*3,262+(x-262)*.22,410,x,510+rand()*280);}
  poly('#ffbd8b',0,548,199,411,204,411,0,572);poly('#ffc992',446,512,327,412,330,412,501,531);
  function palm(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);let a='#221a3c';
   poly(a,-14,325,-5,0,4,0,13,325);
   for(let i=0;i<10;i++){
    c.save();c.rotate(i*.59);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(53,-65,137,-6);
    for(let j=115;j>=12;j-=11){c.lineTo(j,-16*Math.sin(j*.025));c.lineTo(j+1,-16*Math.sin(j*.025)+12);}
    fill(a);c.restore();
   }c.restore();
  }
  palm(56,128,1.04);palm(477,189,.77);palm(153,281,.43);palm(397,323,.28);
  c.save();c.translate(0,15);c.transform(1,-.075,0,1,0,18);
  let black='#100f26',teal=grad(350,570,'#f6ffcf','#00dbce','#067586','#12234a');
  poly('#140e25',2,537,487,495,540,542,204,598);
  rect(59,470,67,87,black);rect(396,474,73,98,black);rect(153,491,70,81,black);
  poly(teal,33,466,103,430,202,365,343,365,463,426,497,484,479,541,185,548,32,512);
  poly('#ffdda4',87,445,196,364,346,362,458,422,342,374,199,373);
  poly(grad(368,437,'#c95271','#352045','#211631'),117,431,202,376,342,375,438,426,235,437);
  poly('#101831',218,371,232,370,256,442,241,445);
  for(let i=0;i<6;i++)line('#161531',4,239+i*3,389+i*7,363+i*14,387+i*7);
  poly('#00a2ac',35,468,101,438,238,442,189,477,187,540,39,513);
  poly('#37fff1',34,467,103,431,237,437,184,458);
  poly('#191730',179,463,495,457,493,501,184,508);
  rect(202,469,111,24,'#ff2448');rect(369,465,111,24,'#ff2448');
  for(let i=0;i<3;i++){rect(208,473+i*7,98,3,'#ffecce');rect(375,469+i*7,98,3,'#fff4bd');}
  for(let j of [240,427])light(j,479,74,'#ff325187');
  poly('#12b9b9',183,507,494,500,486,519,190,531);
  rect(307,503,59,22,'#fff0b0');c.fillStyle='#191731';c.font='bold 14px monospace';c.fillText('AG 86',316,519);
  for(let x of [228,446])rect(x,426,11,35,black);
  poly('#100f25',165,424,501,419,505,432,182,441);line('#ffd0af',3,165,423,504,418);
  for(let x of [68,149]){c.save();c.translate(x,x===68?508:523);c.scale(.54,1);circle(0,0,42,black);circle(0,0,28,'#af674f');circle(0,0,23,'#281934');for(let i=0;i<7;i++){c.rotate(.898);line('#df9561',4,0,0,24,0);}c.restore();}
  c.restore();
 }else if(index===1||wide){
  rect(0,0,W,H,grad(0,650,'#082c43','#139b95','#adebad','#448470'));
  let x=wide?W*.71:297;
  light(x,251,310,'#fff99997');circle(x,251,wide?114:131,'#fff9bd');
  for(let i=0;i<100;i++)circle(rand()*W,rand()*410,rand()*2,'#ffffdbb3');
  for(let j=0;j<4;j++){
   let y=380+j*54;
   c.beginPath();c.moveTo(0,H);
   for(let u=0;u<=W+10;u+=9)c.lineTo(u,y+Math.sin(u/142+j*3.6)*64+Math.cos(u/47)*13);
   c.lineTo(W,H);fill(['#4eb197','#298f82','#186466','#164f54'][j]);
  }
  function leaf(x,y,a,l,color){
   c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-l*.35,-l*.63,0,-l);c.quadraticCurveTo(l*.34,-l*.52,0,0);fill(color);c.restore();
  }
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(W,0);c.scale(-1,1);}
   poly('#082f3d',0,0,68,0,29,275,68,537,0,595);
   for(let j=0;j<77;j++){let a=rand()*W*.58;leaf(a,0,Math.PI-rand()*1.23,rand()*138+22,pick(['#053440','#085051','#095757']));}
   for(let j=0;j<50;j++)leaf(rand()*49,rand()*470+90,rand()*1.6,rand()*130+46,pick(['#073846','#0a4c4f','#0c6966']));
   c.restore();
  }
  let floor=wide?614:528;
  for(let j=0;j<150;j++)leaf(rand()*W,floor+8,rand()*2-1,rand()*76+12,pick(['#168171','#299577','#60b67f']));
  rect(0,floor,W,H-floor,grad(floor,floor+168,'#b8dc75','#377969','#123e43'));
  for(let j=0;j<180;j++){
   let x=rand()*W,y=floor+rand()*156;
   rect(x,y,rand()*18+3,3,'#fff19c54');
   if(rand()<.32){leaf(x,y,.7,22,'#2f8866');leaf(x,y,-.5,16,'#499568');circle(x,y-16,4,pick(['#ffeeae','#ffd34f','#f79f77']));}
  }
  for(let i=0;i<46;i++){let x=rand()*W,y=rand()*floor;light(x,y,23,'#baff9a7a');star(x,y,2+rand()*5,'#ffffb5');}
  if(!wide){sprite(c,260,553,387,0,.09);star(425,290,14,'#fff6a4');star(94,379,9,'#fff7d5');}
 }else if(index===2){
  rect(0,0,W,H,grad(0,780,'#021518','#054839','#032427','#021516'));
  c.font='16px Mono,monospace';c.textAlign='center';
  for(let x=0;x<W;x+=19){
   let y=rand()*680;for(let i=0;i<36;i++){
    c.fillStyle='rgba(55,255,154,'+Math.max(0,(1-i/36)*.52)+')';c.fillText(pick('01ABCDEF*><+/:6'),x,y-i*20);
   }
  }
  light(270,332,263,'#00ff7f50');
  for(let r of [184,191,217]){c.strokeStyle='#39ffa874';c.lineWidth=1;c.beginPath();c.arc(270,340,r,0,Math.PI*2);c.stroke();}
  for(let i=0;i<60;i++){
   let a=i*Math.PI/30;line('#44ffb8',2,270+190*Math.cos(a),340+190*Math.sin(a),270+197*Math.cos(a),340+197*Math.sin(a));
  }
  // CRT phosphor ghost, drawn on a 19-column pixel grid
  const grid=['.......#####.......','.....#########.....','....###########....','...#############...','..###############..','..###############..','.#################.','.####..#####..####.','.###....###....###.','.###....###....###.','.####..#####..####.','.#################.','.#################.','.#################.','.###.#########.###.','.##...###.###...##.','.#.....#...#.....#.'];
  for(let j=0;j<grid.length;j++)for(let i=0;i<19;i++)if(grid[j][i]==='#'){
   let x=118+i*16,y=196+j*16;
   rect(x,y+11,16,16,'#0a7758');rect(x,y,16.3,16.3,grad(191,472,'#d6ffdb','#53ffae','#08d687'));
  }
  for(let j=0;j<31;j++){let x=rand()*W,y=rand()*430+107;rect(x,y,rand()*106,rand()*6,pick(['#98ffb9','#07deb2','#072e2d']));}
  for(let y=0;y<H;y+=5)rect(0,y,W,2,'#00171e40');
  for(let i of [0,1])for(let j of [0,1]){
   let x=54+i*432,y=118+j*444;line('#9affca',4,x+(i?-24:24),y,x,y,x,y+(j?-24:24));
  }
  c.font='18px Mono,monospace';c.fillStyle='#9cffc4';c.fillText('>_  E C H O   /   0 9',270,543);
 }else{
  rect(0,0,W,H,grad(0,670,'#143759','#6697ae','#ffcb88','#f07a35'));
  for(let i=0;i<36;i++)rect(rand()*W,rand()*352,rand()*259,rand()*7,'#fff6cc27');
  for(let i=0;i<26;i++){let x=rand()*W,y=350+rand()*200;rect(x,y,rand()*73,340,'#26425b88');rect(x+10,y-21,2,28,'#26425b');}
  line('#293c4d',13,465,600,465,127,467,119);line('#293c4d',4,465,69,465,150,141,150,465,69,552,147);
  line('#293c4d',9,140,158,540,158);line('#293c4d',3,197,158,197,330);
  light(222,414,235,'#ff8425');circle(215,422,107,'#ffba37');circle(221,405,79,'#ffe68b');
  function beam(x,y,w,h,a,col){
   c.save();c.translate(x,y);c.rotate(a);
   poly('#1a2d41',0,h,w,h,w+13,h-11,w+13,-11,13,-11,0,0);
   rect(0,0,w,h,col);rect(0,0,w,4,'#ffe5b394');rect(0,h-4,w,4,'#17243877');
   for(let j=8;j<w;j+=23)circle(j,h*.5,2.7,'#222b3e');c.restore();
  }
  c.save();c.translate(274,506);c.rotate(.29);
  for(let i=0;i<4;i++){
   for(let x of [0,89,178])beam(x,i*89,26,80,0,'#405571');
   beam(-9,i*89,230,24,0,'#eb6324');
  }c.restore();
  c.save();c.translate(250,366);c.rotate(-.33);
  for(let i=0;i<2;i++){
   for(let x of [0,89,178]){beam(x,-i*89-79,26,77,0,'#374b62');line('#284053',7,x,-i*89-77,x+75,-i*89);}
   beam(-9,-i*89,230,24,0,'#f47b2c');
  }beam(-10,-176,232,21,0,'#ed7431');c.restore();
  for(let i=0;i<80;i++){
   let x=rand()*W,y=rand()*534+94;if(x>230&&y<365)continue;
   let a=Math.atan2(y-421,x-245);line('#ffebb08c',2,x,y,x-56*Math.cos(a),y-56*Math.sin(a));beam(x,y,rand()*34+6,rand()*18+5,a,pick(['#ff9736','#243952','#ee6226','#889498']));
  }
  poly('#ff7b2b',-45,495,182,393,240,442,-30,612);poly('#ffe678',-34,542,193,399,189,460);
  let g=c.createRadialGradient(207,387,1,182,420,66);g.addColorStop(0,'#fcf4c7');g.addColorStop(.22,'#99b5c3');g.addColorStop(.6,'#33405c');g.addColorStop(.9,'#0d162b');g.addColorStop(1,'#ff9237');circle(182,420,66,g);
  for(let i=0;i<35;i++){let x=rand()*W,y=rand()*230+330;line('#fff5ab',rand()*4,x,y,x-24,y+12);}
 }
 if(!wide){
  for(let i=0;i<24000;i++)rect(rand()*W,rand()*H,1.2,1.2,'#ffffff15');
 }
 return canvas;
}
