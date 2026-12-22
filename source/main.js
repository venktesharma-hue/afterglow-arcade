import {drive} from './drive.js';
import {ghost} from './ghost.js';
import {fracture} from './break.js';
import {sprite,art,fox} from './art.js';
const $=s=>document.querySelector(s);
export function save(k,v){try{localStorage.setItem('afterglow.'+k,v);}catch{}}
export function read(k,f){try{return localStorage.getItem('afterglow.'+k)??f;}catch{return f;}}
let audio=null,mute=read('mute','0')==='1',paused=false,current=-1,cleanup=[],tick=null,prev=0,raf=0;
export function sound(){return mute||paused?null:audio;}
function unlock(){if(!mute&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended'&&!paused)audio.resume();}}
export function tone(freq,len=.09,type='sine'){
 let a=sound();if(!a)return;
 let o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(.065,a.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+len);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+len+.02);
}
export function bindKeys(root,cleanup,down){
 let keys={};
 const press=e=>{
  if(paused||e.altKey||e.metaKey||e.ctrlKey||['INPUT','SELECT'].includes(e.target.tagName))return;
  if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
  if(!e.repeat)down(e.code);keys[e.code]=true;
 },lift=e=>keys[e.code]=false,reset=()=>Object.keys(keys).forEach(k=>keys[k]=false);
 window.addEventListener('keydown',press);window.addEventListener('keyup',lift);window.addEventListener('blur',reset);window.addEventListener('release-controls',reset);
 root.querySelectorAll('[data-code]').forEach(b=>{
  let k=b.dataset.code;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;down(k);};
  b.onlostpointercapture=()=>keys[k]=false;
 });
 cleanup.push(()=>{window.removeEventListener('keydown',press);window.removeEventListener('keyup',lift);window.removeEventListener('blur',reset);window.removeEventListener('release-controls',reset);});
 return keys;
}
export function labels(pairs){return pairs.map(([k,v])=>'<button data-code="'+(k.length===1?'Key'+k:k==='Shift'?'ShiftLeft':k)+'"><kbd>'+k+'</kbd>'+v+'</button>').join('');}
const games=[
 ['Sunset Run','3D driving','#ff976b',drive,'Drive with WASD or arrows. Hold Shift to boost and Space to slide. C changes cameras. R returns to the road. Collect eight crystals, or press T to race through 16 gates.'],
 ['Miso','Desktop pet','#9df1bd',garden,'Click Miso to play. Drag to move, or use the buttons to give a berry or take a nap. For desktop mode, open Miso.exe beside this page and right-click Miso for options.'],
 ['Ghost Signal','Terminal puzzle','#54f1b1',ghost,'Recover the transmission across four missions. Click controls or type help to see commands. Use hint for a clue. Up and down recall earlier commands.'],
 ['Breakpoint','Physics sandbox','#ffc457',fracture,'Select a site at top left. Hold a shot to charge it. Blast sends a shockwave, Grab lets you throw parts, Build adds a crate or Shift-click adds glass. Q toggles slow motion. R resets.']
];
function garden(root,cleanup){
 root.innerHTML=`<div id="garden" class="stage"><canvas class="scene"></canvas>
 <div id="petName"><small>FOX COMPANION</small><b>Miso</b><span></span></div>
 <details><summary>Windows desktop ↗</summary><p>Open <b>Miso.exe</b> in the same folder as Afterglow.html. Miso walks over your windows. Drag to move, click to play, or right-click to change size, follow your cursor, sleep or exit.</p></details>
 <div class="tools"><button>♥ &nbsp; Play</button><button>Give berry</button><button>Nap</button><button>Wander</button></div></div>`;
 let canvas=$('#garden canvas'),c=canvas.getContext('2d'),back=art(document.createElement('canvas'),4);
 canvas.width=2160;canvas.height=1215;c.scale(1.5,1.5);
 let x=710,y=627,face=1,goal=x,state=0,clock=0,phase=0,until=2,held=false,anchor=null,dx,dy,walk=true;
 const buttons=[...root.querySelectorAll('.tools button')];
 function act(i){
  if(i<2){state=i===0?2:4;until=clock+2.4;tone(i?645:877,.17);}
  if(i===2){state=state===3?0:3;until=clock+2;}
  if(i===3){walk=!walk;state=0;until=clock;}
  phase=0;
 }
 buttons.forEach((b,i)=>b.onclick=()=>act(i));
 function pos(e){let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*1440,y:(e.clientY-r.top)/r.height*810};}
 canvas.onpointerdown=e=>{let p=pos(e);if(Math.abs(p.x-x)<139&&p.y>y-213&&p.y<y+20){
  anchor=p;dx=x-p.x;dy=y-p.y;held=true;canvas.setPointerCapture(e.pointerId);state=5;
 }else{goal=Math.max(146,Math.min(1294,p.x));state=1;}};
 canvas.onpointermove=e=>{if(held){let p=pos(e);x=Math.max(134,Math.min(1306,p.x+dx));y=Math.max(240,Math.min(669,p.y+dy));}};
 canvas.onpointerup=e=>{if(held){let p=pos(e);held=false;state=0;until=clock+3;if(Math.hypot(anchor.x-p.x,anchor.y-p.y)<8)act(0);}};
 canvas.onpointercancel=()=>{held=false;state=0;};
 return dt=>{
  clock+=dt;phase+=dt*[.49,1.39,1.3,.28,.54,.56][state];
  if(!held){
   y+=(627-y)*(1-Math.exp(-9*dt));
   if(state===1){
    if(Math.abs(goal-x)<5){state=0;until=clock+2+Math.random()*3;}
    else{face=Math.sign(goal-x);x+=face*dt*162;}
   }else if(state!==3&&clock>until){if(walk){goal=155+Math.random()*1130;state=1;}else state=0;}
  }
  c.drawImage(back,0,0,1440,810);
  for(let i=0;i<38;i++){
   let x=(i*247+Math.cos(clock*.56+i)*56+90)%1440,y=350+Math.sin(i*246+clock*.42)*252;c.globalAlpha=.55+.43*Math.sin(clock*2+i);
   c.fillStyle='#fffda2';c.beginPath();c.arc(x,y,i%3+1.7,0,7);c.fill();
  }
  c.globalAlpha=1;sprite(c,x,y,325,state,phase,face);
  $('#petName span').textContent=['Relaxing','Exploring','Delighted','Asleep','Snacking','In your hands'][state];buttons[2].textContent=state===3?'Wake up':'Nap';buttons[3].textContent=walk?'Stay here':'Wander';
 };
}
const cards=$('#cards'),root=$('#game');
function drawCards(){
 games.forEach(([title,genre,color],i)=>{
  let b=document.createElement('button');b.className='card';b.style.setProperty('--accent',color);
  b.innerHTML='<canvas></canvas><div class="shade"></div><div class="number">0'+(i+1)+'</div><div class="caption"><small>'+genre+'</small><h2>'+title+'</h2><div class="play">Play <span>↗</span></div></div>';
  b.setAttribute('aria-label','Play '+title);b.onclick=()=>start(i);cards.append(b);art(b.firstChild,i);
 });
}
drawCards();if(!fox.complete)fox.onload=()=>art(cards.children[1].firstChild,1);
function finish(){
 cancelAnimationFrame(raf);tick=null;while(cleanup.length)cleanup.pop()();
 root.replaceChildren();$('#overlay').hidden=true;paused=false;prev=0;current=-1;
}
function home(){
 finish();$('#lobby').hidden=false;$('#bar').hidden=true;root.hidden=true;document.body.classList.remove('ingame');document.title='Afterglow Arcade';unlock();
}
function start(i){
 finish();unlock();tone(490,.13);current=i;
 let [title,genre,color,game,desc]=games[i];document.body.style.setProperty('--accent',color);document.body.classList.add('ingame');
 $('#lobby').hidden=true;$('#bar').hidden=false;root.hidden=false;$('#title').textContent=title;document.title=title+' · Afterglow Arcade';
 $('#overlay h2').textContent=title;$('#overlay p').textContent=desc;
 root.innerHTML='<div class="load">Loading '+title+' …</div>';
 raf=requestAnimationFrame(()=>{try{tick=game(root,cleanup);loop(performance.now());}catch(e){console.error(e);root.innerHTML='<div class="load">'+(i===0?'3D requires WebGL 2. Open in Edge or Chrome with graphics acceleration enabled.':'Could not load '+title+'. Keep the assets folder beside Afterglow.html.')+'</div>';}});
}
function loop(now){
 let dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now;
 if(!paused&&tick)tick(Math.max(0,dt));raf=requestAnimationFrame(loop);
}
function pause(){
 if(current<0)return;paused=!paused;$('#overlay').hidden=!paused;prev=0;
 window.dispatchEvent(new Event('release-controls'));
 if(paused){audio?.suspend();$('#resume').focus();}else{unlock();root.querySelector('input')?.focus();}
}
$('#pause').onclick=pause;$('#resume').onclick=pause;$('#quit').onclick=$('#back').onclick=home;
$('#again').onclick=()=>start(current);
function refreshSound(){document.querySelectorAll('.sound').forEach(b=>{b.innerHTML=(mute?'◌ &nbsp; Sound off':'◖)) &nbsp; Sound on');b.setAttribute('aria-pressed',!mute);});}
document.querySelectorAll('.sound').forEach(b=>b.onclick=()=>{mute=!mute;save('mute',+mute);refreshSound();if(mute)audio?.suspend();else{unlock();tone(620);}});
refreshSound();
document.querySelectorAll('.full').forEach(b=>b.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 if(current<0&&/^[1-4]$/.test(e.key))start(+e.key-1);
 else if(e.key==='Escape'&&current>=0)pause();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current>=0&&!paused)pause();});


