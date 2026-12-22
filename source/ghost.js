import {tone,read,save} from './main.js';
export function ghost(root,cleanup){
 root.innerHTML=`<div id="ghost" class="stage">
 <div class="monitor"><div class="bezel"><b>◈ &nbsp; GHOST SIGNAL</b><span>ORBITAL RELAY &nbsp; / &nbsp; SIM-09</span><button id="resetSim">Restart</button></div>
 <div class="consoles"><div class="logpane"><div id="log" aria-live="polite"></div>
 <form autocomplete="off"><span>ops@echo:~ $</span><input aria-label="Command" maxlength="80" placeholder="type help" spellcheck="false" autocapitalize="off"><button>↵</button></form></div>
 <section id="scope"><header></header><div id="puzzle"></div><div id="instructions"></div><div id="commands"></div></section></div>
 <footer><span>● &nbsp; LOCAL SIMULATION</span><span id="step"></span><span id="clock"></span></footer></div></div>`;
 const $=s=>root.querySelector(s),log=$('#log'),puzzle=$('#puzzle'),input=$('input'),cmds=$('#commands');
 const missions=['Acquire carrier','Restore relay','Echo sequence','Final uplink','Signal delivered'];
 let stage=+read('mission',0),time=0,channel=0,gain=0,pattern=[],moves=[],flash=-1,playing=false,sequenceStart=0,tiles=[],history=[],index=0,valid=false,serial=0;
 let target=()=>Math.floor(Math.random()*7)+2,goalA=target(),goalB=target();
 const calls=['NOVA','LUNA','VEGA','IRIS'];
 let call=read('call','')||calls[Math.floor(Math.random()*calls.length)];save('call',call);
 function print(s,kind=''){
  let line=document.createElement('div');line.className=kind;line.textContent=s;log.append(line);while(log.children.length>80)log.firstChild.remove();log.scrollTop=log.scrollHeight;
 }
 function next(){
  tone(960,.25);stage++;save('mission',stage);print('✓ LINK VERIFIED   //   fragment 0'+stage+' secured.','good');setup();
 }
 function buttons(list,parent=cmds){parent.replaceChildren();for(let [name,command] of list){
  let b=document.createElement('button');b.textContent=name;b.onclick=()=>run(command);parent.append(b);
 }}
 function setup(){
  serial++;valid=false;playing=false;moves=[];flash=-1;puzzle.innerHTML='';
  $('#scope header').textContent='0'+Math.min(stage+1,4)+' / '+missions[stage];
  $('#step').textContent=stage===4?'UPLINK COMPLETE':'MISSION 0'+(stage+1)+' / 04';
  print('');print('> '+missions[stage].toUpperCase(),'good');
  let help='',actions=[];
  if(stage===0){
   print('A lost weather satellite is calling from the night side of the moon. Tune the receiver to hear its message.');
   print('Match the solid signal to the dotted reference.','dim');
   puzzle.innerHTML='<canvas width="680" height="330"></canvas><div class="dials"></div>';
   buttons([['F −','freq -'],['F +','freq +'],['A −','amp -'],['A +','amp +']],$('.dials'));
   help='Adjust frequency (F) and amplitude (A), then lock the signal.';actions=[['Lock','lock']];
  }else if(stage===1){
   print('ECHO-9 > This is an automated distress beacon. My relay array is offline.','good');
   print('Rotate the tiles to connect the two ports. Unused segments can stay disconnected.');
   tiles=[6,10,12,6,12,5,3,12,3,9,3,10].map(mask=>{for(let n=Math.floor(Math.random()*4);n>0;n--)mask=rotate(mask);return mask;});
   // The fixed solution runs across row one, down column three, then out across row three.
   tiles[0]=[10,5][Math.floor(Math.random()*2)];tiles[6]=[5,10][Math.floor(Math.random()*2)];tiles[10]=[3,6,12,9][Math.floor(Math.random()*4)];
   puzzle.innerHTML='<div id="circuit"></div>';circuit();
   help='Click tiles to rotate clockwise. Route the signal from top left to bottom right.';actions=[['Link','link']];
  }else if(stage===2){
   print('ECHO-9 > Relay restored. Synchronize with my five-pulse beacon.');
   pattern=Array.from({length:5},()=>Math.floor(Math.random()*4)+1);
   puzzle.innerHTML='<div class="pads"></div><div id="progress"></div>';buttons([1,2,3,4].map(i=>['0'+i,'tap '+i]),$('.pads'));
   help='Play the pulse, then repeat the five flashes in order.';actions=[['Play pulse','play']];
  }else if(stage===3){
   print('ECHO-9 > Telemetry recovered. Send my last forecast to the ground station.','good');
   print('DESTINATION   /   '+call+'\nTRANSMISSION  /   09\nFORMAT        /   send [destination]-[transmission]');
   puzzle.innerHTML='<div class="uplink">◉<br><b>'+call+' &nbsp; / &nbsp; 09</b></div>';
   help='Use the command line to send the final packet. Include the dash.';
  }else{
   print('GROUND > We hear you, ECHO-9. The aurora will reach our skies at dawn.','good');print('Transmission archived locally. All four missions complete.');
   puzzle.innerHTML='<div class="uplink">✓<br><b>100% &nbsp; RECEIVED</b></div>';help='All systems online. Restart for a new signal.';actions=[['New run','restart']];
  }
  $('#instructions').textContent=help;buttons([...actions,...(stage<4?[['Hint','hint']]:[]),['Help','help']]);
 }
 const rotate=m=>(m<<1&15)|(m>>3);
 function circuit(){
  let reached=new Set(),stack=tiles[0]&8?[0]:[];
  while(stack.length){
   let i=stack.pop();if(reached.has(i))continue;reached.add(i);
   for(let j=0;j<4;j++){
    let n=i+[-4,1,4,-1][j];
    if(n<0||n>11||j===1&&i%4===3||j===3&&i%4===0)continue;
    if((tiles[i]&(1<<j))&&(tiles[n]&(1<<((j+2)%4))))stack.push(n);
   }
  }
  valid=reached.has(11)&&!!(tiles[11]&2);
  let board=$('#circuit');board.innerHTML='';tiles.forEach((m,i)=>{
   let b=document.createElement('button');b.onclick=()=>run('turn '+(i+1));b.setAttribute('aria-label','Rotate tile '+(i+1));b.className=reached.has(i)?'live':'';
   b.innerHTML='<small>'+(i+1)+'</small><svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="6"><path d="'+['M30 30V0','M30 30H60','M30 30V60','M30 30H0'].filter((s,j)=>m&(1<<j)).join(' ')+'"/><circle cx="30" cy="30" r="4"/></svg>';board.append(b);
  });
 }
 function run(s){
  s=s.toLowerCase().trim();if(!s)return;
  tone(430,.04);print('$ '+s,'dim');history.push(s);index=history.length;
  let [verb,arg]=s.split(/\s+/),n=Number(arg);
  if(s==='restart'){stage=channel=gain=0;goalA=target();goalB=target();save('mission',0);call=calls[(calls.indexOf(call)+1)%4];save('call',call);log.replaceChildren();setup();return;}
  if(s==='help'){print(['freq 0–9 | amp 0–9 | lock','turn 1–12 | link','play | tap 1–4','send XXXX-09','restart'][stage]+'\nhelp | hint | status | clear | restart');return;}
  if(s==='clear'){log.replaceChildren();return;}
  if(s==='status'){print(missions[stage]+'   //   '+$('#instructions').textContent);return;}
  if(s==='hint'){print(['Reference values: F '+goalA+'  A '+goalB,'Set 1, 2 and 12 horizontal. Turn 3 to ┐, 7 to │, 11 to └.',pattern.join('  '),'send '+call.toLowerCase()+'-09','Mission complete.'][stage],'good');return;}
  if(stage===0){
   if(['freq','amp'].includes(verb)){
    let v=verb==='freq'?channel:gain;
    if(arg==='+'||arg==='-')n=Math.max(0,Math.min(9,v+(arg==='+'?1:-1)));
    if(Number.isInteger(n)&&n>=0&&n<=9){if(verb==='freq')channel=n;else gain=n;return;}
   }
   if(s==='lock'){if(channel===goalA&&gain===goalB)next();else print('Carrier mismatch. Adjust '+(channel!==goalA?'frequency':'amplitude')+'.','warn');return;}
  }
  if(stage===1){
   if(verb==='turn'&&Number.isInteger(n)&&n>0&&n<=12){tiles[n-1]=rotate(tiles[n-1]);circuit();return;}
   if(s==='link'){if(valid)next();else print('Open circuit. Follow the illuminated path.','warn');return;}
  }
  if(stage===2){
   if(s==='play'){playing=true;sequenceStart=time+.22;moves=[];flash=-1;return;}
   if(verb==='tap'&&[1,2,3,4].includes(n)){
    if(playing){print('Wait for the pulse to finish.');return;}
    tone(280+n*110,.16);moves.push(n);
    if(moves.length===5){if(moves.join()===pattern.join())next();else {moves=[];print('Phase mismatch. Replay the sequence.','warn');}}return;
   }
  }
  if(stage===3&&s==='send '+call.toLowerCase()+'-09'){next();return;}
  print('Command unavailable. Type help.','warn');
 }
 $('form').onsubmit=e=>{e.preventDefault();run(input.value);input.value='';};
 input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();index=Math.max(0,Math.min(history.length,index+(e.key==='ArrowUp'?-1:1)));input.value=history[index]||'';}};
 $('#resetSim').onclick=()=>run('restart');
 print('ECHO OS   /   v.9.04','good');print('Loading virtual receiver ... OK\nLocal simulation. No network connection.','dim');setup();input.focus({preventScroll:true});
 return dt=>{
  time+=dt;$('#clock').textContent='T+ '+String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time)%60).padStart(2,'0');
  if(stage===0){
   let c=$('canvas').getContext('2d');c.clearRect(0,0,680,330);
   c.lineWidth=1;c.strokeStyle='#174135';c.beginPath();for(let x=0;x<680;x+=34){c.moveTo(x,0);c.lineTo(x,330);}for(let y=0;y<330;y+=33){c.moveTo(0,y);c.lineTo(680,y);}c.stroke();
   for(let i of [0,1]){
    c.beginPath();c.strokeStyle=i?'#4affaa':'#defacc';c.setLineDash(i?[]:[9,7]);c.lineWidth=i?5:3;
    for(let x=0;x<=680;x++)c.lineTo(x,165+(20+(i?gain:goalB)*10)*Math.sin(x*(1+(i?channel:goalA))*Math.PI/340+time));c.stroke();
   }
   c.font='22px Mono,monospace';c.fillStyle='#76ffc0';c.fillText('F 0'+channel+'    A 0'+gain,16,30);c.fillText('MATCH '+(100-5*(Math.abs(goalA-channel)+Math.abs(goalB-gain)))+'%',510,30);
  }
  if(stage===2){
   let p=(time-sequenceStart)/.72;
   if(p>=5)playing=false;
   let lit=playing&&p>=0&&p%1<.62?pattern[Math.floor(p)]:-1;
   if(lit!==flash&&lit>0)tone(280+lit*110,.23);flash=lit;
   [...$('.pads').children].forEach((b,i)=>b.classList.toggle('live',i+1===lit));$('#progress').textContent=playing?'LISTENING ...':[...moves,...Array(5-moves.length).fill('·')].join('   ');
  }
 };
}
