import {PADDIES} from './farm-state.js?v=look30';
import {TOWN,TOWN_BLOCKS,inTown} from './town-data.js?v=look30';
// Shared scene and navigation coordinates, in metres.
// Four rooms in the middle, and a wing on each side: where she dresses and reads, where she exercises and washes.
export const ROOMS=[{id:'bedroom',name:'ห้องนอน',x:-2.5,z:-2.25,w:5,d:3.5,color:'#e8d9d2'},{id:'bathroom',name:'ห้องน้ำ',x:2.5,z:-2.25,w:5,d:3.5,color:'#d7e6df'},{id:'living',name:'ห้องนั่งเล่น',x:-2.5,z:1.25,w:5,d:3.5,color:'#e9dcc3'},{id:'kitchen',name:'ห้องครัว',x:2.5,z:1.25,w:5,d:3.5,color:'#e3e5ce'},
 {id:'dressing',name:'ห้องแต่งตัว',x:-6.75,z:-2.25,w:3.5,d:3.5,color:'#ecdcd6'},{id:'study',name:'ห้องหนังสือ',x:-6.75,z:1.25,w:3.5,d:3.5,color:'#e2d2b6'},{id:'gym',name:'ห้องออกกำลังกาย',x:6.75,z:-2.25,w:3.5,d:3.5,color:'#d9dcd2'},{id:'laundry',name:'ลานซักล้าง',x:6.75,z:1.25,w:3.5,d:3.5,color:'#b9b3a6'}];
// Everything under the roof, and the walls round it. Rain, wet and grass stop at this line.
export const HOUSE={x:8.6,z0:-4.1,z1:3.1};
// [x0,x1,z0,z1,height when the walls are down, what it is]: low towards whoever is looking, whole at the back.
export const WALLS=[
 [-8.6,-8.5,-4.1,3.1,.8,'outer'],[8.5,8.6,-4.1,-.43,.35,'outer'],[-8.5,8.5,-4.1,-4,1.65,'outer'],
 [-5.1,-5,-4,-1.65,.35],[-5.1,-5,-.6,1.05,.35],[-5.1,-5,2.1,3,.35],[5,5.1,-4,-1.95,.35],[5,5.1,-.7,.95,.35,'outer'],[5,5.1,1.95,3.06,.35,'outer'],
 [-.07,.07,-4,-2.8,.35],[-.07,.07,-1.2,.4,.35],[-.07,.07,2.1,3,.35],
 [-8.5,-3.4,-.57,-.43,.35],[-1.7,1.7,-.57,-.43,.35],[3.4,6.1,-.57,-.43,.35],[7.3,8.5,-.57,-.43,.35,'outer'],
 [-8.5,-1,2.94,3.06,.16,'outer'],[1,5,2.94,3.06,.16,'outer'],[5.1,8.6,2.97,3.03,.42,'fence'],[8.52,8.58,-.43,1.3,.42,'fence'],[8.52,8.58,2.25,3.03,.42,'fence']];
// The pool lies along the east side of the house, reached by a gate in the fence of the washing yard. Here: the water itself.
export const POOL={x0:10.5,x1:13.5,z0:-2,z1:3,deck:{x0:9.6,x1:15.2,z0:-2.95,z1:3.75},anchor:{x:11.1,z:-2.45},look:{x:11.1,z:0},lounger:{x:14.45,z:.9}};
// Next to the pool: the doctor, the dentist and the groomer, three small rooms side by side, open towards us like her own house.
export const CARE={x0:16.4,x1:25.1,z0:-3.9,z1:-.55,z:-2.2,lane:{x0:14.75,x1:31.7,z0:2.15,z1:3.35},rooms:[
 {id:'doctor',x:17.85,name:'คลินิกหมอมะลิ',anchor:{x:17.6,z:-1.25},look:{x:18.5,z:-2.2}},
 {id:'dentist',x:20.75,name:'หมอฟันข้าวปั้น',anchor:{x:20.65,z:-.95},look:{x:21.4,z:-2.3}},
 {id:'salon',x:23.65,name:'ร้านตัดขนฟูฟู',anchor:{x:23.65,z:-1.2},look:{x:23.65,z:-2.6}}]};
// Past the groomer's, at the end of the row: a restaurant to go out to.
export const BISTRO={x0:26.5,x1:31.7,z0:-3.9,z1:-.15,name:'เลอ ลาเต้ บิสโทร',table:{x:29.35,z:-1.3},anchor:{x:28.4,z:-2.0},look:{x:29.35,z:-2.0}};
export const inCare=p=>p.x>15.4&&p.z<4;
// The corner of the living room that is kept free: a small table on ordinary days, and whatever the season brings.
export const CORNER={x:-.58,z:.03};
// Where she stands for the things in the two wings, and what she turns to.
export const SPOTS={
 vanity:{anchor:{x:-7.1,z:-2.47},look:{x:-8.2,z:-2.47}},wardrobe:{anchor:{x:-6.9,z:-2.95},look:{x:-6.9,z:-3.7}},mirror:{anchor:{x:-7.15,z:-1.25},look:{x:-8.2,z:-1.25}},
 desk:{anchor:{x:-6.9,z:1.75},look:{x:-6.9,z:2.4}},armchair:{anchor:{x:-7.1,z:.8},look:{x:-7.1,z:1.8}},tank:{anchor:{x:-5.75,z:.6},look:{x:-5.75,z:-.12}},
 mat:{anchor:{x:7.05,z:-1.6},look:{x:7.35,z:0}},treadmill:{anchor:{x:7.0,z:-2.75},look:{x:6.0,z:-3.0}},
 washer:{anchor:{x:7.72,z:.72},look:{x:7.72,z:-.12}},line:{anchor:{x:6.9,z:1.72},look:{x:6.9,z:2.3}}};
// Desk, armchair, shelf, tank · wardrobe, dressing table and stool, hat stand, mirror, shelf of bags · treadmill, weights, ball · sink, washing machine, drying line
// Between and round the three rooms, then: couch, cabinet, scales · chair, dentist's trolley and basin · table, shelf, barber's pole
const CARE_THINGS=[[28.77,29.93,-2.75,-.7],[27.0,27.95,-1.7,-.6],[27.0,27.75,-2.35,-1.7],[29.95,31.55,-3.9,-3.1],[26.7,27.3,-3.8,-3.1],[26.6,27.0,0,.4],[31.2,31.6,0,.4],[30.45,30.95,-2.9,-2.35],[16.3,25.2,-4,-3.9],...[16.35,19.3,22.2,25.15].map(x=>[x-.05,x+.05,-4,-.6]),
 [16.8,18.35,-3.35,-2.6],[18.55,19.2,-3.9,-3.4],[16.45,16.85,-2.2,-1.75],[20.25,21.05,-3.7,-2.0],[21.65,22.1,-3.8,-3.2],[19.4,19.85,-3.8,-3.2],[23.3,24.0,-2.95,-2.2],[24.5,25.05,-3.9,-3.4],[24.75,24.99,-.85,-.61],[22.3,22.9,-3.9,-3.4]];
const WING_THINGS=[[-7.55,-6.25,2.05,2.65],[-7.55,-6.65,-.35,.5],[-8.5,-8.05,-.35,1.05],[-6.17,-5.33,-.42,.14],
 [-7.5,-6.3,-4,-3.42],[-8.5,-7.95,-2.95,-2.0],[-7.9,-7.45,-2.7,-2.25],[-8.4,-7.85,-3.95,-3.4],[-8.5,-8.0,-1.6,-.85],[-6.05,-5.2,-4,-3.55],
 [5.3,6.65,-3.7,-2.3],[7.95,8.5,-3.75,-2.5],[7.9,8.45,-2.1,-1.55],
 [5.2,6.0,-.42,.15],[7.4,8.06,-.42,.2],[8.06,8.5,-.42,-.1],[5.85,7.95,2.24,2.36]];
export const FIXTURES=[
{id:'bed',name:'เตียงนุ่ม ๆ',action:'นอนพัก',room:'bedroom',x:-3.75,z:-2.6,w:1.65,d:2,anchor:{x:-2.35,z:-2.3},look:{x:-3.75,z:-2.6},mode:'Sleep',duration:18,effects:{energy:38},icon:'☾'},
{id:'shower',name:'มุมอาบน้ำ',action:'อาบน้ำ',room:'bathroom',x:4,z:-2.9,w:1.3,d:1.4,anchor:{x:2.9,z:-2.7},look:{x:4,z:-2.9},mode:'Idle',duration:7,effects:{hygiene:48,joy:4},icon:'🫧'},
{id:'sink',name:'อ่างล้างหน้า',action:'ล้างหน้า',room:'bathroom',x:1.35,z:-3.5,w:1.25,d:.7,anchor:{x:1.35,z:-2.55},look:{x:1.35,z:-3.5},mode:'Idle',duration:4,effects:{hygiene:24},icon:'💧'},
{id:'toilet',name:'ชักโครก',action:'เข้าห้องน้ำ',room:'bathroom',x:1,z:-1.3,w:.7,d:.9,anchor:{x:2.05,z:-1.25},look:{x:1,z:-1.3},mode:'Sit_Test',duration:10,effects:{hygiene:12,joy:5},icon:'🚽'},
{id:'sofa',name:'โซฟาตัวโปรด',action:'นั่งพัก',room:'living',x:-3.7,z:.25,w:2.1,d:.9,anchor:{x:-3.5,z:1.3},look:{x:-3.7,z:.25},mode:'Sit_Test',duration:8,effects:{energy:12,joy:14},icon:'🛋'},
{id:'fridge',name:'ตู้เย็น',action:'กินขนม',room:'kitchen',x:4.2,z:.35,w:.95,d:.9,anchor:{x:3.15,z:.5},look:{x:4.2,z:.35},mode:'Eat',duration:5,effects:{food:30,joy:3},icon:'🍪'},
{id:'counter',name:'เคาน์เตอร์ครัว',action:'เตรียมอาหารง่าย ๆ',room:'kitchen',x:3.8,z:1.95,w:1.9,d:.85,anchor:{x:2.3,z:2},front:{x:3.8,z:2.8},look:{x:3.8,z:2.2},mode:'Eat',duration:8,effects:{food:40,joy:5},icon:'🥣'}];
export const BASE_FIXTURES=JSON.parse(JSON.stringify(FIXTURES));
// Where a thing stands until somebody moves it, as a move away from the numbers above (the poses are worked out from those).
// The toilet has its cistern against the wall by the door and looks out into the room; the counter
// is worked at from the fridge's side, so she turns round with what she took out and her face shows over the pans.
export const HOME_LAYOUT={toilet:{x:-.45,z:.3,angle:90},counter:{x:-.35,z:.5,angle:180}};
export const PLOTS=Array.from({length:6},(_,i)=>({id:i,x:1.6+(i%3)*1.35,z:4.1+Math.floor(i/3)*1.8}));
export const OBSTACLES=[...PADDIES.map(p=>[p.x-1,p.x+1,p.z-.65,p.z+.65]),...WALLS,...FIXTURES.map(f=>[f.x-f.w/2,f.x+f.w/2,f.z-f.d/2,f.z+f.d/2]),...PLOTS.map(p=>[p.x-.43,p.x+.43,p.z-.43,p.z+.43]),[POOL.x0,POOL.x1,POOL.z0,POOL.z1],[POOL.lounger.x-.38,POOL.lounger.x+.38,POOL.lounger.z-.85,POOL.lounger.z+.85],[14.55,15.1,-.65,-.1],[CORNER.x-.36,CORNER.x+.4,CORNER.z-.46,CORNER.z+.46],...TOWN_BLOCKS,[-5,-.85,7.1,7.3],[.85,5,7.1,7.3]];
export const START={x:-1.1,z:1.55};
const R=.23,STEP=.25,MINX=-32.5,MINZ=-4.5,NX=259,NZ=93;
// Her house and garden, the green in front, the pond, the lane, and the town: [x0,x1,z0,z1]
const GROUNDS=[[-5,5,-4+R,7.5],[-8.5,8.5,-4+R,3-R],[7.6,10.4,1.12,2.43],[POOL.deck.x0,POOL.deck.x1,POOL.deck.z0+R,POOL.deck.z1-R],[-8,8,7.5,18-R],[-8,15.4,12.5,18-R],[TOWN.x1-1.5,-6,7.6,10],[CARE.lane.x0,CARE.lane.x1,CARE.lane.z0,CARE.lane.z1],[CARE.x0,CARE.x1,CARE.z0+R,CARE.lane.z1],[BISTRO.x0+R,BISTRO.x1-R,BISTRO.z0+R,CARE.lane.z1],[TOWN.x0,TOWN.x1,TOWN.z0+R,TOWN.z1-R]];
export function walkable(p){return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&GROUNDS.some(([a,b,c,d])=>p.x>=a+R&&p.x<=b-R&&p.z>=c&&p.z<=d)&&!OBSTACLES.some(([a,b,c,d])=>p.x>a-R&&p.x<b+R&&p.z>c-R&&p.z<d+R);}
export function clearLine(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.07);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!walkable({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}return true;}
const point=i=>({x:MINX+(i%NX)*STEP,z:MINZ+Math.floor(i/NX)*STEP});
let valid=new Set(Array.from({length:NX*NZ},(_,i)=>i).filter(i=>walkable(point(i))));
// The town made the map three times as long: look at the squares around her before looking at every one there is.
function nearestOf(p,squares,limit=Infinity){let best=-1,dist=limit;for(const i of squares){if(!valid.has(i))continue;const q=point(i),d=(p.x-q.x)**2+(p.z-q.z)**2;if(d<dist&&clearLine(p,q)){best=i;dist=d;}}return best;}
function nearest(p){const col=Math.round((p.x-MINX)/STEP),row=Math.round((p.z-MINZ)/STEP),around=[];for(let z=Math.max(0,row-3);z<=Math.min(NZ-1,row+3);z++)for(let x=Math.max(0,col-3);x<=Math.min(NX-1,col+3);x++)around.push(z*NX+x);const best=nearestOf(p,around,(STEP*2.5)**2);return best<0?nearestOf(p,valid):best;}
const steps=new Map();
function stepClear(a,b){const key=a*4+(b===a-NX?0:b===a+NX?1:b<a?2:3);let ok=steps.get(key);if(ok===undefined)steps.set(key,ok=clearLine(point(a),point(b)));return ok;}
export function findPath(from,to){
 if(!walkable(from)||!walkable(to))return null;if(clearLine(from,to))return [{...to}];
 const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
 const open=new Set([start]),came=new Map(),g=new Map([[start,0]]),f=new Map([[start,0]]),closed=new Set();
 while(open.size){let current=-1,best=Infinity;for(const i of open)if(f.get(i)<best){best=f.get(i);current=i;}
  if(current===goal){const path=[{...to},point(current)];while(came.has(current)){current=came.get(current);path.push(point(current));}path.reverse();const smooth=[];let origin=from;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!clearLine(origin,path[j]))j--;smooth.push(path[j]);origin=path[j];i=j+1;}return smooth;}
  open.delete(current);closed.add(current);
  for(const offset of [-NX,NX,-1,1]){const next=current+offset;if(!valid.has(next)||closed.has(next)||!stepClear(current,next))continue;const cost=g.get(current)+STEP;if(cost<(g.get(next)??Infinity)){came.set(next,current);g.set(next,cost);const p=point(next),q=point(goal);f.set(next,cost+Math.hypot(p.x-q.x,p.z-q.z));open.add(next);}}
 }return null;
}
export function roomAt(p){if(inTown(p))return 'เมืองเวอร์ซาลาเต้';if(inCare(p))return CARE.rooms.find(r=>Math.abs(p.x-r.x)<1.45&&p.z<-.55)?.name??(p.x>25.8?BISTRO.name:'หน้าคลินิก');if(p.x>8.7&&p.z<5)return 'สระว่ายน้ำ';if(p.z>7.3)return p.x>7?'บ่อตกปลา':'ลานหน้าบ้าน';if(p.z>3)return 'สวนหลังบ้าน';return roomOf(p)?.name??'อยู่บ้าน';}
// Which of the rooms a place is in, garden and town left out.
export const roomOf=p=>p.z>3?undefined:ROOMS.find(r=>Math.abs(p.x-r.x)<=r.w/2&&(r.z<-.5)===(p.z<-.5));

export function rotatePoint(p,f,angle){const c=Math.cos(angle),s=Math.sin(angle),x=p.x-f.x,z=p.z-f.z;return {...p,x:f.x+x*c+z*s,z:f.z-x*s+z*c};}
export function fixtureAngle(id){return FIXTURES.find(f=>f.id===id)?.angle??0;}
OBSTACLES.push(...CARE_THINGS,...WING_THINGS,[.75,1.75,1.1,2.2],[8.9,14.95,13.05,17.6]);valid=new Set(Array.from({length:NX*NZ},(_,i)=>i).filter(i=>walkable(point(i))));steps.clear();
const fixedObstacles=OBSTACLES.filter((_,i)=>i<2+WALLS.length||i>=2+WALLS.length+FIXTURES.length);
function installLayout(layout){
 for(let i=0;i<FIXTURES.length;i++){const f=FIXTURES[i],b=BASE_FIXTURES[i],v=layout?.[b.id],angle=((typeof v==='number'?v:v?.angle)??0)*Math.PI/180,dx=typeof v==='object'?(v.x??0):0,dz=typeof v==='object'?(v.z??0):0;Object.assign(f,b,{x:b.x+dx,z:b.z+dz,angle,anchor:rotatePoint({x:b.anchor.x+dx,z:b.anchor.z+dz},{x:b.x+dx,z:b.z+dz},angle),look:rotatePoint({x:b.look.x+dx,z:b.look.z+dz},{x:b.x+dx,z:b.z+dz},angle)});}
 OBSTACLES.splice(0,OBSTACLES.length,...fixedObstacles,...FIXTURES.map(f=>{const w=Math.abs(Math.cos(f.angle))*f.w+Math.abs(Math.sin(f.angle))*f.d,d=Math.abs(Math.sin(f.angle))*f.w+Math.abs(Math.cos(f.angle))*f.d;return [f.x-w/2,f.x+w/2,f.z-d/2,f.z+d/2];}));
 // Turned with its end against a wall, a thing cannot be come at from the side: stand before it instead.
 for(let i=0;i<FIXTURES.length;i++){const f=FIXTURES[i],b=BASE_FIXTURES[i];if(b.front&&!walkable(f.anchor)){const p=rotatePoint({x:b.front.x+f.x-b.x,z:b.front.z+f.z-b.z},f,f.angle);if(walkable(p))f.anchor=p;}}
 valid=new Set(Array.from({length:NX*NZ},(_,i)=>i).filter(i=>walkable(point(i))));steps.clear();
}
function installAngles(angles){installLayout(angles);}
function validateLayout(layout,actor){
 const rects=OBSTACLES.slice(-FIXTURES.length),overlap=(a,b)=>a[0]<b[1]-.005&&a[1]>b[0]+.005&&a[2]<b[3]-.005&&a[3]>b[2]+.005;
 const collision=rects.some((r,i)=>r[0]<-5||r[1]>5||r[2]<-4||r[3]>3||fixedObstacles.some(b=>overlap(r,b))||rects.some((q,j)=>i<j&&overlap(r,q)));
 const anchors=[...FIXTURES.map(f=>f.anchor),...PLOTS.map(p=>({x:p.x,z:p.z+.7})),...PADDIES.map(p=>p.anchor),...Object.values(SPOTS).map(p=>p.anchor),...CARE.rooms.map(r=>r.anchor),BISTRO.anchor,{x:0,z:8.1},TOWN.entrance];
 return !collision&&walkable(actor)&&findPath(actor,START)&&anchors.every(p=>findPath(START,p));
}
export function setFurnitureAngles(angles,actor=START){
 const old=Object.fromEntries(FIXTURES.map(f=>[f.id,(f.angle??0)*180/Math.PI]));
 if(!angles||typeof angles!=='object'||Object.entries(angles).some(([id,a])=>!BASE_FIXTURES.some(f=>f.id===id)||!Number.isFinite(a)||a<0||a>=360||a%15!==0))return false;
 installAngles(angles);
 if(!validateLayout(angles,actor)){installAngles(old);return false;}return true;
}
export function setFurnitureLayout(layout,actor=START){
 const old=Object.fromEntries(FIXTURES.map(f=>[f.id,{x:f.x-BASE_FIXTURES.find(b=>b.id===f.id).x,z:f.z-BASE_FIXTURES.find(b=>b.id===f.id).z,angle:(f.angle??0)*180/Math.PI}]));
 if(!layout||typeof layout!=='object'||Object.entries(layout).some(([id,v])=>!BASE_FIXTURES.some(f=>f.id===id)||typeof v!=='object'||!Number.isFinite(v.x??0)||!Number.isFinite(v.z??0)||!Number.isFinite(v.angle??0)||Math.abs(v.x??0)>.9||Math.abs(v.z??0)>.9||(v.angle??0)<0||(v.angle??0)>=360||(v.angle??0)%15!==0))return false;
 installLayout(layout);if(!validateLayout(layout,actor)){installLayout(old);return false;}return true;
}
