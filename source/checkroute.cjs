const fs=require('fs');
const src=fs.readFileSync('drive.js','utf8');
const roads=src.match(/const bends=(.+);/)[1],course=src.match(/const route=(.+);/)[1];
const bends=JSON.parse(roads),route=JSON.parse(course.replace('...bends.slice(1,-1)',JSON.stringify(bends.slice(1,-1)).slice(1,-1)));
const {hypot,abs}=Math;
let nearRoad=Function('bends','clamp',src.slice(src.indexOf('function nearRoad'),src.indexOf('let sliding'))+';return nearRoad;')(bends,(v,l,h)=>Math.max(l,Math.min(h,v)));
let a=[4,180],distance=0;
for(const b of route){
 let len=hypot(b[0]-a[0],b[1]-a[1]);distance+=len;
 for(let i=0;i<=len;i+=.1){
  const x=a[0]+(b[0]-a[0])*i/len,z=a[1]+(b[1]-a[1])*i/len;
  if(!nearRoad(x,z))throw Error('off road at '+x+','+z);
  if(abs(x)<370&&abs(z)<370&&abs(x-120*Math.round(x/120))>10&&abs(z-120*Math.round(z/120))>10)throw Error('through block at '+x+','+z);
 }
 a=b;
}
console.log(route.length,'connected gates;',Math.round(distance),'m');
const picks=JSON.parse(src.match(/const pickups=(.+);/)[1]);
for(let [x,z] of picks)if(!nearRoad(x,z))throw Error([x,z]);
console.log(picks.length,'reachable crystals');

