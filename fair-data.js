import {createWalk} from './walk-map.js?v=look42';
// The night market: a temple fair on a field of its own, reached by taxi like the sea. Numbers only, given from the middle
// of the field in metres: x to the right, z from the wheel at the back (minus) to the road (plus). `FAIR.x` is where that is.
export const FAIR={x:-300,z:0,name:'ตลาดนัดดาวพราว'};
export const atFair=p=>p.x<FAIR.x+120&&p.x>FAIR.x-150;
export const fairPoint=(x,z)=>({x:FAIR.x+x,z:FAIR.z+z});
export const FAIR_STOP={id:'fair',name:'ตลาดนัดดาวพราว',go:'ไปตลาดนัดกลางคืน',icon:'🎡',at:fairPoint(.1,9.1),sign:fairPoint(-.9,9.42)};
// ---- what stands there. The stalls look towards the road, with a lane before them; the rides are behind.
export const COUNTER=1.62,LANE=2.55;
export const STALLS=[
 {id:'balls',x:-12.4,w:2.3,name:'ลูกชิ้นลุงชิ้น',icon:'🍢',ink:'#b5402f',paper:'#fff1d6',cloth:['#d8513f','#fff4e2'],who:'chin',keeper:'ลุงชิ้น'},
 {id:'floss',x:-9.6,w:2.3,name:'สายไหมป้าฟู',icon:'🍭',ink:'#b84a7c',paper:'#fff0f5',cloth:['#ee9cba','#fff6f8'],who:'fu',keeper:'ป้าฟู'},
 {id:'krok',x:-6.8,w:2.3,name:'ขนมครกยายแป้ง',icon:'🥥',ink:'#4d7a4a',paper:'#f8f6e2',cloth:['#7fb070','#fbf8e6'],who:'pang',keeper:'ยายแป้ง'},
 {id:'squid',x:-4,w:2.3,name:'หมึกย่างพี่หนวด',icon:'🦑',ink:'#8a4a24',paper:'#fff0dc',cloth:['#ef9a4c','#fff3e0'],who:'nuat',keeper:'พี่หนวด'},
 {id:'drink',x:3.7,w:2.3,name:'น้ำหวานเจ๊เย็น',icon:'🧋',ink:'#2f6f8c',paper:'#eefaf9',cloth:['#59b3bd','#f4fdfb'],who:'yen',keeper:'เจ๊เย็น'},
 {id:'darts',x:7.2,w:3.1,name:'ปาลูกโป่งน้าเป้า',icon:'🎯',ink:'#a83252',paper:'#fff2e6',cloth:['#d6486a','#ffd766'],who:'pao',keeper:'น้าเป้า'},
 {id:'shoot',x:11.3,w:3.5,name:'ยิงปืนจุกก๊อกพี่แม่น',icon:'🧸',ink:'#3a4a8c',paper:'#fff6dc',cloth:['#4d62b5','#ffd766'],who:'maen',keeper:'พี่แม่น'}];
export const stallOf=id=>STALLS.find(p=>p.id===id);
export const TABLES=[{x:-8.5,z:6.9},{x:-6.1,z:6.9},{x:-3.8,z:6.9}],CART={x:-11.4,z:6.5},STOOL={back:.62,high:.30},TABLE={r:.44,high:.42};
export const POND={x:5.3,z:6.6,r:1},MOON={x:10.9,z:6.1};
export const WHEEL={x:0,z:-11.4,r:3.95,hub:5.9,cabins:10,hang:1.62},ROUNDABOUT={x:-9.6,z:-6.3,r:2.7,ring:1.95,seats:8,high:.22},ARENA={x:9.6,z:-6.3,w:8.2,d:5,floor:.12};
// the lotus pond to the right of it all, the jetty into it, and the table where krathongs are sold
export const POND2={x:21.4,z:1.2,rx:4.3,rz:3.5},JETTY={x:21.4,w:1.36,z0:-3.0,z1:-.1,high:.17},LEAF_STALL={x:18.9,z:-4.3};
export const GATE={x:0,z:7.7,half:1.95};
const stand=(id,z=LANE)=>{const p=stallOf(id);return {anchor:fairPoint(p.x,z),look:fairPoint(p.x,z-2)};};
export const FAIR_SPOTS={...Object.fromEntries(STALLS.map(p=>[p.id,stand(p.id,p.id==='darts'||p.id==='shoot'?2.85:LANE)])),
 noodle:{anchor:fairPoint(TABLES[1].x,5.55),look:fairPoint(TABLES[1].x,9)},ducks:{anchor:fairPoint(POND.x,POND.z-1.42),look:fairPoint(POND.x,POND.z+2)},moon:{anchor:fairPoint(MOON.x,MOON.z+1.15),look:fairPoint(MOON.x,MOON.z+5)},
 pond:{anchor:fairPoint(JETTY.x,JETTY.z0-.45),look:fairPoint(JETTY.x,JETTY.z1)},krathong:{anchor:fairPoint(LEAF_STALL.x,LEAF_STALL.z+.78),look:fairPoint(LEAF_STALL.x,LEAF_STALL.z)},
 wheel:{anchor:fairPoint(WHEEL.x,WHEEL.z+1.95),look:fairPoint(WHEEL.x,WHEEL.z)},carousel:{anchor:fairPoint(ROUNDABOUT.x,ROUNDABOUT.z+3.2),look:fairPoint(ROUNDABOUT.x,ROUNDABOUT.z)},bumper:{anchor:fairPoint(ARENA.x,ARENA.z+3.2),look:fairPoint(ARENA.x,ARENA.z)},lights:{anchor:fairPoint(.1,6.1),look:fairPoint(0,-2)}};
// Along here she strolls with what she has bought: down the lane, to where it is wide, and round to look at the rides.
export const STROLL=[[0,3.6],[0,.2],[-1.2,-2.0],[1.4,-2.4],[.4,2.2],[.2,4.6]].map(p=>fairPoint(...p));
const box=(x,z,w,d)=>[FAIR.x+x-w/2,FAIR.x+x+w/2,FAIR.z+z-d/2,FAIR.z+z+d/2];
const field=createWalk({grounds:[[FAIR.x-15.6,FAIR.x+15.6,FAIR.z-13.6,FAIR.z+9.65],[FAIR.x+14.6,FAIR.x+24.2,FAIR.z-6.2,FAIR.z-2.95]],x0:FAIR.x-15.5,z0:FAIR.z-13.5,nx:159,nz:94,
 things:[box(LEAF_STALL.x,LEAF_STALL.z-.1,1.55,.8),...STALLS.map(p=>box(p.x,1.15,p.w+.1,1.6)),...TABLES.map(t=>box(t.x,t.z-.1,.86,1.5)),box(CART.x,CART.z-.25,1.9,1.5),box(POND.x,POND.z,2*POND.r+.1,2*POND.r+.1),box(POND.x+1.75,POND.z-.1,.6,.6),box(MOON.x,MOON.z,2.5,1.1),
  box(WHEEL.x,WHEEL.z,5.2,2.7),box(2.2,-9.6,.5,.5),box(ROUNDABOUT.x,ROUNDABOUT.z,2*ROUNDABOUT.r+.2,2*ROUNDABOUT.r+.2),box(-6.4,-3.4,.5,.5),box(ARENA.x,ARENA.z,ARENA.w+.3,ARENA.d+.3),box(4.9,-3.3,.5,.5),...[-1,1].map(s=>box(s*GATE.half,GATE.z,.3,.3)),box(-.9,9.42,.1,.1)]});
export const fairWalkable=field.walkable,fairPath=field.findPath,fairLine=field.clearLine;
