import {findPath,walkable} from './house-layout.js?v=look38';
import {LANE,BIKE_STAND} from './grounds.js?v=look38';
import {weatherFor,sunPhase} from './weather-state.js?v=look38';
// Where the bicycle goes, worked out before she sets off: the whole way with its bends, her speed and how far she leans.
export const STEP=.05,MOUNT=1.5,OFF=.7;
const round=LANE.filter((_,i)=>i%6===0).map(({x,z})=>[x,z]);
export const TRIPS={
 around:{name:'ปั่นรอบบ้าน',pace:3.0,way:[[-.05,6.7],[-.05,7.7],[-1.2,8.36],...round.slice(1),[1.1,8.34],[-.05,7.7],[-.05,6.7]]},
 town:{name:'ปั่นเข้าเมือง',pace:2.8,way:[[-.05,6.7],[-.05,7.7],[-3,8.4],[-7.4,8.75],[-11.2,8.8],[-18.6,8.85],[-25.4,8.9],[-25.4,12.2],[-22.6,15.4],[-22.6,22.4],[-21.2,23.5],[-9.6,23.5],[-8.15,22.2],[-8.15,17.4],[-6.6,13.2],[-3,9.0],[-.05,7.7],[-.05,6.7]],bells:[[-11.2,8.8],[-25.4,12.2],[-16,23.5]]},
 home:{name:'ปั่นกลับบ้าน',pace:2.8,way:[[-.05,7.7],[-.05,6.7]]}
};
const len=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),lerp=(a,b,t)=>a+(b-a)*t,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Every corner becomes a bend, as wide as there is room for.
function bends(way){const out=[way[0]];for(let i=1;i<way.length-1;i++){const a=way[i-1],p=way[i],b=way[i+1],la=len(a,p),lb=len(p,b);if(la<.02||lb<.02)continue;let bent=null;
  for(let r=Math.min(1.5,la*.48,lb*.48);r>.05&&!bent;r*=.7){const s={x:lerp(p.x,a.x,r/la),z:lerp(p.z,a.z,r/la)},e={x:lerp(p.x,b.x,r/lb),z:lerp(p.z,b.z,r/lb)},c=[];for(let k=0;k<=10;k++){const t=k/10,u=1-t;c.push({x:u*u*s.x+2*u*t*p.x+t*t*e.x,z:u*u*s.z+2*u*t*p.z+t*t*e.z});}if(c.every(walkable))bent=c;}
  out.push(...(bent??[p]));}out.push(way.at(-1));return out;}
// Any way at all, from place to place, at a pace: what the mower goes by too.
export function planWay([from,...places],pace,{end=.3}={}){
 let way=[{x:from.x,z:from.z}];
 for(const w of places){const leg=findPath(way.at(-1),w);if(!leg)return null;way.push(...leg);}
 way=bends(way.filter((p,i)=>!i||len(p,way[i-1])>.02));
 // the same way again in even steps of a hand's breadth
 const D=.08,pts=[];let left=0;for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],l=len(a,b);while(left<l){pts.push({x:lerp(a.x,b.x,left/l),z:lerp(a.z,b.z,left/l)});left+=D;}left-=l;}pts.push(way.at(-1));
 const n=pts.length,W=5,yaw=pts.map((_,i)=>{const a=pts[Math.max(0,i-W)],b=pts[Math.min(n-1,i+W)];return Math.atan2(b.x-a.x,b.z-a.z);}),bend=yaw.map((_,i)=>{const a=Math.max(0,i-W),b=Math.min(n-1,i+W);return turned(yaw[a],yaw[b])/((b-a)*D);});
 // slower into a bend, gently off and gently to a stop
 const v=bend.map(k=>Math.min(pace,Math.sqrt(1.9/Math.max(.05,Math.abs(k)))));v[0]=.35;v[n-1]=end;for(let i=1;i<n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*1.1*D));for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*1.4*D));
 const samples=[];let i=0,t=0,next=0,went=0;while(i<n-1){const dt=D/Math.max(.2,(v[i]+v[i+1])/2);while(next<=t+dt){const k=(next-t)/dt;samples.push({x:lerp(pts[i].x,pts[i+1].x,k),z:lerp(pts[i].z,pts[i+1].z,k),yaw:yaw[i]+turned(yaw[i],yaw[i+1])*k,v:lerp(v[i],v[i+1],k),bend:lerp(bend[i],bend[i+1],k),went:went+D*k});next+=STEP;}t+=dt;went+=D;i++;}
 samples.push({...pts.at(-1),yaw:yaw.at(-1),v:0,bend:0,went});
 return {samples,seconds:(samples.length-1)*STEP,length:went};
}
export function planRide(from,kind){
 const trip=TRIPS[kind];if(!trip)return null;const ride=planWay([from,...trip.way.map(([x,z])=>({x,z})),{x:BIKE_STAND.x,z:BIKE_STAND.z}],trip.pace);if(!ride)return null;const {samples}=ride;
 const bells=(trip.bells??[]).map(([x,z])=>samples.reduce((best,p,i)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(samples[best].x-x,samples[best].z-z)?i:best,0)*STEP);
 return {...ride,bells};
}
export function rideAt(ride,t){const f=Math.max(0,Math.min(ride.samples.length-1,t/STEP)),i=Math.min(ride.samples.length-2,Math.floor(f)),k=f-i,a=ride.samples[i],b=ride.samples[i+1];return {x:lerp(a.x,b.x,k),z:lerp(a.z,b.z,k),yaw:a.yaw+turned(a.yaw,b.yaw)*k,v:lerp(a.v,b.v,k),bend:lerp(a.bend,b.bend,k),went:lerp(a.went,b.went,k)};}
// A place beside it to get on from, and to stand on after getting off.
export function beside(b){for(const far of [.52,.42,.62])for(const s of [-1,1])for(const back of [0,-.3,.3]){const q={x:b.x+Math.cos(b.yaw)*far*s+Math.sin(b.yaw)*back,z:b.z-Math.sin(b.yaw)*far*s+Math.cos(b.yaw)*back};if(walkable(q))return q;}return walkable(b)?{x:b.x,z:b.z}:null;}
export const atHome=b=>Math.hypot(b.x-BIKE_STAND.x,b.z-BIKE_STAND.z)<.6;
export function rideBlock(s){return weatherFor(s.day).rain?'ฝนตก ถนนลื่น ไว้ฝนหยุดค่อยปั่นนะ':sunPhase(s.minute,s.day).daylight<.25?'มืดแล้ว ปั่นตอนกลางวันดีกว่า':s.energy<15?'เหนื่อยจัง ขอพักก่อนค่อยปั่นนะ':'';}
// Once on a fine day, twice when she is bored.
export function wantsRide(s,random=Math.random){if(rideBlock(s)||s.energy<45||s.food<35)return '';const today=s.living.memories.filter(e=>e.ref==='bike'&&e.day===s.day).length;if(today>=(s.joy<60?2:1)||random()>.35)return '';return random()<.5?'town':'around';}
