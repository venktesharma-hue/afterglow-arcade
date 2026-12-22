import {drive} from './drive.js';
import {ghost} from './ghost.js';
import {fracture} from './break.js';
import {art} from './art.js';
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
 ['Ghost Signal','Terminal puzzle','#54f1b1',ghost,'Recover the transmission across four missions. Click controls or type help to see commands. Use hint for a clue. Up and down recall earlier commands.'],
 ['Breakpoint','Physics sandbox','#ffc457',fracture,'Select a site at top left. Hold a shot to charge it. Blast sends a shockwave, Grab lets you throw parts, Build adds a crate or Shift-click adds glass. Q toggles slow motion. R resets.']
];
const cards=$('#cards'),root=$('#game');
function drawCards(){
 games.forEach(([title,genre,color],i)=>{
  let b=document.createElement('button');b.className='card';b.style.setProperty('--accent',color);
  b.innerHTML='<canvas></canvas><div class="shade"></div><div class="number">0'+(i+1)+'</div><div class="caption"><small>'+genre+'</small><h2>'+title+'</h2><div class="play">Play <span>↗</span></div></div>';
  b.setAttribute('aria-label','Play '+title);b.onclick=()=>start(i);cards.append(b);art(b.firstChild,i);
 });
}
drawCards();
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
 if(current<0&&/^[1-3]$/.test(e.key))start(+e.key-1);
 else if(e.key==='Escape'&&current>=0)pause();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current>=0&&!paused)pause();});


