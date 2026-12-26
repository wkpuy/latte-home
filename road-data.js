// The road: one ring round the whole neighbourhood, past the green before her house, the park, the cinema and the town.
// Traffic keeps to the left, so it goes round the way that puts every stop on its left hand. Numbers only, in metres.
const TURNS=[[-4.6,19.6,2.6],[22,19.6,3.4],[22,-22.3,3.4],[-34.9,-22.3,3.4],[-34.9,52.3,3.4],[-4.6,52.3,3.4]];
export const ROAD={wide:2.7,near:.62,y:-.034};
export const RING=(()=>{const n=TURNS.length,out=[],unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l];};
 TURNS.forEach((p,i)=>{const a=TURNS[(i+n-1)%n],b=TURNS[(i+1)%n],r=p[2],u=unit(p,a),v=unit(p,b);for(let k=0;k<=16;k++){const t=k/16*Math.PI/2,s=1-Math.sin(t),c=1-Math.cos(t);out.push({x:p[0]+u[0]*r*s+v[0]*r*c,z:p[1]+u[1]*r*s+v[1]*r*c});}});return out;})();
const legs=RING.map((p,i)=>{const q=RING[(i+1)%RING.length];return Math.hypot(q.x-p.x,q.z-p.z);});
export const ROUND=legs.reduce((a,b)=>a+b,0);
const starts=legs.reduce((l,n)=>(l.push(l.at(-1)+n),l),[0]);
const turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function leg(u){u=((u%ROUND)+ROUND)%ROUND;let a=0,b=legs.length-1;while(a<b){const m=a+b+1>>1;if(starts[m]<=u)a=m;else b=m-1;}return [a,(u-starts[a])/(legs[a]||1)];}
const yaws=RING.map((p,i)=>{const q=RING[(i+1)%RING.length];return Math.atan2(q.x-p.x,q.z-p.z);});
// So far along the middle of the road, and `left` metres to the left of it: where that is, and which way one faces there.
export function ringAt(u,left=0){const [i,k]=leg(u),p=RING[i],q=RING[(i+1)%RING.length],n=RING.length,before=yaws[i]+turned(yaws[i],yaws[(i+n-1)%n])/2,after=yaws[i]+turned(yaws[i],yaws[(i+1)%n])/2,yaw=before+turned(before,after)*k;return {x:p.x+(q.x-p.x)*k+Math.cos(yaw)*left,z:p.z+(q.z-p.z)*k-Math.sin(yaw)*left,yaw};}
export function nearestU(p){let best=0,far=1e9;for(let u=0;u<ROUND;u+=.25){const q=ringAt(u),l=(q.x-p.x)**2+(q.z-p.z)**2;if(l<far){far=l;best=u;}}return best;}
export function offRoad(x,z){let best=1e9;for(let i=0;i<RING.length;i++){const p=RING[i],q=RING[(i+1)%RING.length],dx=q.x-p.x,dz=q.z-p.z,l=dx*dx+dz*dz||1,k=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/l));best=Math.min(best,Math.hypot(p.x+dx*k-x,p.z+dz*k-z));}return best;}
// Where one waits; the sign stands beside it.
export const STOPS=[
 {id:'home',name:'หน้าบ้าน',go:'กลับบ้าน',icon:'🏡',at:{x:1.6,z:17.5},sign:{x:.7,z:17.85}},
 {id:'park',name:'สวนสาธารณะ',go:'ไปสวน',icon:'🌳',at:{x:-32.4,z:-7.6},sign:{x:-32.95,z:-6.8}},
 {id:'cinema',name:'โรงหนังกับร้านสัตว์เลี้ยง',go:'ไปโรงหนัง',icon:'🎬',at:{x:-16.05,z:50.05},sign:{x:-17.05,z:50.5}},
 {id:'town',name:'ถนนร้านค้า',go:'ไปเดินดูร้าน',icon:'🛍️',at:{x:-6.65,z:23.3},sign:{x:-6.35,z:24.35}}].map(s=>({...s,u:nearestU(s.at)}));
export const stopOf=id=>STOPS.find(s=>s.id===id);
export const nearestStop=p=>STOPS.reduce((a,b)=>Math.hypot(b.at.x-p.x,b.at.z-p.z)<Math.hypot(a.at.x-p.x,a.at.z-p.z)?b:a);
export const ROAD_GROUND=[[-8.9,-6.05,22.6,24.2]];
// Beside each stop a bay for her own car: `side` metres to the left of the middle of the road, off it altogether.
export const BAY={side:2.25,step:3.24};
export const BAYS=Object.fromEntries([['home',3.6],['park',3.6],['cinema',3.6],['town',-6]].map(([id,by])=>{const u=((stopOf(id).u+by)%ROUND+ROUND)%ROUND,c=ringAt(u,BAY.side),p=ringAt(u,BAY.step);return [id,{id,u,x:c.x,z:c.z,yaw:c.yaw,at:{x:p.x,z:p.z}}];}));
const baySpace=({x,z,yaw})=>{const s=Math.abs(Math.sin(yaw)),c=Math.abs(Math.cos(yaw)),w=1.2*s+.46*c,d=1.2*c+.46*s;return [x-w,x+w,z-d,z+d];};
export const ROAD_THINGS=[...STOPS.map(({sign:{x,z}})=>[x-.05,x+.05,z-.05,z+.05]),...Object.values(BAYS).map(baySpace)];
