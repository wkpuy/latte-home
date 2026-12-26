import {createWalk} from './walk-map.js?v=look42';
// The seaside: a long way from the village, with a road of its own. Numbers only. Everything is given from the middle of the
// beach, in metres: x to the right, z from the sea (minus) back to the road (plus); `SEA.x` is where that middle is in the world.
export const SEA={x:300,z:0,name:'หาดทรายนุ่ม'};
export const atSea=p=>p.x>SEA.x-120&&p.x<SEA.x+150;
export const seaPoint=(x,z)=>({x:SEA.x+x,z:SEA.z+z});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=(v,a,b)=>{const k=clamp((v-a)/(b-a),0,1);return k*k*(3-2*k);};
// ---- the lie of the sand, and the water on it. The same sums are done again on the graphics card (sea-scene.js).
export const shoreAt=x=>-3.2+.55*Math.sin(x*.13+1)+.22*Math.sin(x*.37);
export const sandAt=(x,z)=>{const q=shoreAt(x)-z;return q<-1.6?0:q<3?-.045*(q+1.6)*ease(q,-1.6,0):Math.max(-1.7,-.207-.24*(q-3));};
export const LEVEL=-.115,SWASH=.035;
export const levelAt=t=>LEVEL+SWASH*Math.sin(t*.62)+.008*Math.sin(t*1.7);
export const waterAt=(x,z,t)=>{const level=levelAt(t),deep=ease(level-sandAt(x,z),.05,1.1);return level+deep*(.055*Math.sin(z*.95-t*1.15+.5*Math.sin(x*.21))+.022*Math.sin(x*.8+z*.5-t*1.9));};
// ---- the road behind the beach. Cars come from the left, as at the stop before her house, with the beach on their left hand.
export const COAST={z:11.2,from:-46,to:46,stop:.1,near:26};
export const coastAt=(u,left=0)=>({x:SEA.x+u,z:SEA.z+COAST.z-left,yaw:Math.PI/2});
export const SEA_STOP={id:'sea',name:'ชายหาด',go:'ไปทะเล',icon:'🌊',at:seaPoint(.1,9.1),sign:seaPoint(-.9,9.42)};
// ---- what stands there
export const CHAIRS=[{x:-4.9,z:1.4},{x:-2.9,z:1.4}],HUT={x:-8.6,z:3.6},STALL={x:7.7,z:3.3},CASTLE={x:2.3,z:-.55};
export const SEA_SPOTS={
 swim:{anchor:seaPoint(.6,-2.6),look:seaPoint(.6,-9)},chair0:{anchor:seaPoint(-4.9,.1),look:seaPoint(-4.9,-6)},chair1:{anchor:seaPoint(-2.9,.1),look:seaPoint(-2.9,-6)},
 hut:{anchor:seaPoint(-8.6,5.35),look:seaPoint(-8.6,2)},stall:{anchor:seaPoint(5.75,3.3),look:seaPoint(8,3.3)},castle:{anchor:seaPoint(2.3,-1.35),look:seaPoint(2.3,2)},
 shell:{anchor:seaPoint(-7.2,-2.2),look:seaPoint(-2,-2.4)},kite:{anchor:seaPoint(5.2,-.6),look:seaPoint(9,-3.4)},sit:{anchor:seaPoint(-.9,-.9),look:seaPoint(-.4,-9)}};
const box=(p,w,d)=>[SEA.x+p.x-w/2,SEA.x+p.x+w/2,SEA.z+p.z-d/2,SEA.z+p.z+d/2];
const beach=createWalk({grounds:[[SEA.x-14.5,SEA.x+14.5,SEA.z-3.4,SEA.z+9.65]],x0:SEA.x-14.5,z0:SEA.z-3.5,nx:117,nz:54,
 things:[...CHAIRS.map(c=>box(c,.8,1.9)),box({x:-3.9,z:1.75},.5,.5),box({x:-3.9,z:.8},.4,.4),box(HUT,1.9,1.9),box({x:STALL.x,z:STALL.z},2.3,2.9),box(CASTLE,.9,.8),box({x:-.9,z:9.42},.1,.1),box({x:-11.6,z:6.2},.5,.5),box({x:11.4,z:6.3},.5,.5),box({x:12.9,z:3.4},.5,.5),box({x:10.6,z:-1.2},1.5,3.7)]});
export const seaWalkable=beach.walkable,seaPath=beach.findPath,seaLine=beach.clearLine;
