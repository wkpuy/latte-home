import {ROAD,ROUND,STOPS,BAY,BAYS,stopOf} from './road-data.js?v=look43';
import {CROSS} from './quarter-data.js?v=look43';
import {COAST} from './sea-data.js?v=look43';
import {FAR,isFar,farRoadAt} from './far-places.js?v=look43';
import {weatherFor,sunPhase} from './weather-state.js?v=look43';
// What drives round the ring: a bus that calls at every stop, and two taxis that stop for whoever waves.
export const FLEET=[{id:'bus',kind:'bus',length:4.4,pace:4.6,u:.06},{id:'pink',kind:'taxi',length:2.6,pace:5.4,u:.42},{id:'green',kind:'taxi',length:2.6,pace:5.2,u:.78},{id:'mine',kind:'own',length:2.5,pace:5.6,u:.10}];
// Her own car, where it was left: at a stop, or at a place far off, always beside the road.
export const FARBAY=3.2;
export const initialCar=()=>({at:'home',colour:'mint'});
export function restoreCar(v){const c=initialCar();if(BAYS[v?.at]||isFar(v?.at))c.at=v.at;if(/^(mint|butter|rose|sky|cherry|cream)$/.test(v?.colour))c.colour=v.colour;return c;}
// Where she stands to get into it, and the middle of it.
export const besideCar=at=>isFar(at)?(({x,z})=>({x,z}))(farRoadAt(at,COAST.stop+FARBAY,BAY.step)):{...BAYS[at].at};
export const carAt=at=>isFar(at)?farRoadAt(at,COAST.stop+FARBAY,BAY.side):BAYS[at];
// Where one can be taken from here: only a taxi goes as far as the sea, or the fair.
export const ROUNDTRIP='round';
export const ridesFrom=(kind,from)=>[...(kind!=='bus'?Object.values(FAR).filter(p=>p.id!==from&&!p.closed).map(p=>p.stop):[]),...STOPS.filter(p=>p.id!==from)].map(p=>({id:p.id,label:`${p.icon} ${p.go}`})).concat(isFar(from)?[]:[{id:ROUNDTRIP,label:kind==='car'?'🌿 ขับเล่นรอบหมู่บ้าน':'🌿 ชมวิวรอบหมู่บ้าน'}]);
export const BUS_WAIT=4.5,GAP=1.5;
const ahead=(from,to)=>((to-from)%ROUND+ROUND)%ROUND;
export function createTraffic(){
 const cars=FLEET.map(f=>({...f,u:f.u*ROUND,v:f.pace,side:ROAD.near,yaw:0,pass:false,wait:0,held:false,hail:'',aboard:false,to:'',next:'',went:0,parked:false,hand:null}));
 const byId=id=>cars.find(c=>c.id===id);for(const c of cars)c.next=STOPS.reduce((a,b)=>ahead(c.u,b.u)<ahead(c.u,a.u)?b:a).id;
 const after=id=>{const at=stopOf(id).u;return STOPS.filter(s=>s.id!==id).reduce((a,b)=>ahead(at,b.u)<ahead(at,a.u)?b:a).id;};
 // How far round it halts for a stop: her own car a little apart, in its bay.
 const haltU=(c,id)=>c.kind==='own'?BAYS[id].u:stopOf(id).u,mine=byId('mine'),near=(c,l,dt,rate=.42)=>{const want=l<8?BAY.side:ROAD.near,was=c.side,k=Math.max(rate*c.v,c.v>.05?.2:0)*dt;c.side+=Math.max(-k,Math.min(k,want-c.side));return was;};
 function park(c,at){Object.assign(c,{parked:true,aboard:false,hand:null,to:'',hail:'',held:false,wait:0,v:0,pass:false,yaw:0,side:BAY.side});if(isFar(at))c.coast={place:at,far:COAST.stop+FARBAY,stop:null};else{c.coast=null;c.u=BAYS[at].u;}}
 // where it has to halt next, if anywhere
 const goal=c=>c.kind==='bus'?c.next:c.kind==='own'?c.to:c.aboard?c.to:c.hail;
 // One that drives far off leaves the ring, and is on a road where it meets nobody: whose road, and `far` along it.
 function along(c,dt,rain){const q=c.coast;if(c.kind==='own'){const was=near(c,q.stop===null?99:q.stop-q.far,dt);c.yaw+=(Math.atan2(c.side-was,Math.max(c.v*dt,1e-4))*(c.v>.3?1:0)-c.yaw)*Math.min(1,dt*6);}if(c.wait>0||c.held){c.wait=Math.max(0,c.wait-dt);c.v=0;if(c.wait>0||c.held)return;c.at='';q.stop=null;}
  let top=c.pace*(1-.25*rain)*1.15;if(q.stop!==null){const l=q.stop-q.far;if(l<.06){q.far=q.stop;c.v=0;c.at=q.place;c.wait=.8;return;}top=Math.min(top,Math.sqrt(2*2.2*l)+.06);}
  c.v=top>c.v?Math.min(top,c.v+2.2*dt):Math.max(top,c.v-7*dt);const d=q.stop===null?c.v*dt:Math.min(c.v*dt,q.stop-q.far);q.far+=d;c.went+=d;if(q.far>COAST.to&&!c.aboard)back(c);}
 const room=(c,u)=>cars.every(o=>o===c||o.coast||o.parked||Math.min(ahead(o.u,u),ahead(u,o.u))>(o.length+c.length)/2+3);
 // Onto the ring again, as near to `u` as there is room for it.
 function back(c,u=ROUND*.4){for(let k=0;k<ROUND;k+=1.5)if(room(c,(u-k+ROUND)%ROUND)){u=(u-k+ROUND)%ROUND;break;}Object.assign(c,{coast:null,u,side:ROAD.near,yaw:0,pass:false});}
 function out(c,place,far,stop=null){c.coast={place,far,stop};c.at='';c.pass=false;c.yaw=0;c.side=ROAD.near;}
 function step(dt,{rain=0,crossing=false}={}){
  for(const c of cars){
   if(c.parked){c.v=0;continue;}
   if(c.coast){along(c,dt,rain);continue;}
   const stop=goal(c);
   if(c.wait>0||c.held){c.wait=Math.max(0,c.wait-dt);c.v=0;if(c.wait>0||c.held)continue;if(c.kind==='bus')c.next=after(c.next);else if(c.aboard&&c.to===c.at)c.to='';c.at='';continue;}
   let top=c.pace*(1-.25*rain)*(c.hail&&!c.aboard?1.7:c.aboard?1.25:1);
   if(c.hand)top=c.hand.go<=0?0:c.pace*c.hand.go;
   // out of the bay only when nobody is coming
   if(c.kind==='own'&&c.side>1.75&&c.v<.6&&cars.some(o=>o!==c&&!o.coast&&!o.parked&&o.v>.3&&ahead(o.u,c.u+2)<8))top=0;
   if(stop){const l=ahead(c.u,haltU(c,stop));if(l<.06||l>ROUND-.3){c.u=haltU(c,stop);c.v=0;c.at=stop;c.wait=c.kind==='bus'?BUS_WAIT:.8;continue;}top=Math.min(top,Math.sqrt(2*2.2*l)+.06);}
   // Somebody is walking over the white bars: whoever has not reached them yet stops before them.
   if(crossing&&!c.coast){const l=ahead(c.u,CROSS.u)-c.length/2-1.25;if(l<ROUND/2&&l>-.35)top=l<=.05?0:Math.min(top,Math.sqrt(2*2.4*l));}
   // Whoever waits for a taxi should not wait for the bus in front of it as well: it goes past on the right when there is room.
   const beside=o=>(c.length+o.length)/2+1.6,rest=stop?ahead(c.u,haltU(c,stop)):ROUND;
   if(c.kind!=='bus'){if(!c.pass)c.pass=cars.some(o=>{if(o===c||o.pass||o.coast||o.parked||o.side>1.4)return false;const l=ahead(c.u,o.u)-(c.length+o.length)/2,pace=c.pace*(c.hail&&!c.aboard?1.7:1.2);return l>0&&l<9&&o.v<pace-.8&&rest>(l+o.length+c.length+4)*pace/(pace-o.v)+7;});
    else c.pass=cars.some(o=>{if(o===c||o.coast||o.parked)return false;const l=ahead(o.u,c.u);return l<beside(o)||ROUND-l<beside(o)+7;});}
   const want=c.kind==='own'&&rest<8?BAY.side:c.hand&&c.hand.side!==null?c.hand.side:c.pass?-ROAD.near:ROAD.near,slide=Math.max((c.kind==='own'?.42:.30)*c.v,c.v>.05?.25:0)*dt,was=c.side;c.side+=Math.max(-slide,Math.min(slide,want-c.side));c.yaw+=(Math.atan2(c.side-was,Math.max(c.v*dt,1e-4))*(c.v>.3?1:0)-c.yaw)*Math.min(1,dt*6);
   for(const o of cars)if(o!==c&&!o.coast&&!o.parked&&Math.abs(c.side-o.side)<ROAD.near*2-.14){const l=ahead(c.u,o.u)-(c.length+o.length)/2-(c.pass?.7:GAP);if(l<ROUND/2)top=Math.min(top,l<=0?0:o.v+Math.sqrt(2*2.0*l));}
   c.v=top>c.v?Math.min(top,c.v+2.2*dt):Math.max(top,c.v-7*dt);let d=c.v*dt;if(stop)d=Math.min(d,ahead(c.u,haltU(c,stop)));c.u=(c.u+d)%ROUND;c.went+=d;
  }}
 // Seconds, roughly, until this one could be at that stop.
 const eta=(c,stop)=>ahead(c.u,stopOf(stop).u)/(c.kind==='bus'?c.pace*.8:c.pace*1.6);
 park(mine,'home');
 return {cars,byId,step,eta,mine,park,at:(c,stop)=>c.at===stop&&c.v===0,
  // The empty taxi that is soonest there.
  hail(stop,id=''){if(isFar(stop)){const here=c=>c.coast?.place===stop,c=cars.filter(c=>c.kind==='taxi'&&!c.aboard&&(!id||c.id===id)).sort((a,b)=>here(b)-here(a))[0]??cars.find(c=>c.kind==='taxi'&&!c.aboard);if(!c)return null;c.hail=stop;if(!here(c)||c.coast.far>COAST.stop-.5)out(c,stop,COAST.stop-24,COAST.stop);else c.coast.stop=COAST.stop;c.v=c.pace;return c;}
   const free=cars.filter(c=>c.kind==='taxi'&&!c.aboard&&!c.coast&&(!id||c.id===id)),c=free.sort((a,b)=>eta(a,stop)-eta(b,stop))[0];if(!c)return null;c.hail=stop;return c;},
  bus:()=>byId('bus'),out,back,
  hold(c,on){c.held=on;},
  board(c,to){c.parked=false;c.aboard=true;c.hail='';c.to=to;c.held=false;c.wait=0;if(c.kind==='bus')c.next=after(c.at||c.next);c.at='';},
  // Set down at the first stop there is, wherever she had meant to go.
  soonest(c){return STOPS.reduce((a,b)=>ahead(c.u+3,haltU(c,b.id))<ahead(c.u+3,haltU(c,a.id))?b:a).id;},
  leave(c){c.aboard=false;c.to='';c.hail='';c.held=false;c.wait=.6;if(c.coast)c.coast.stop=null;}};
}
export function rideRefusal(s,from=''){return isFar(from)?'':s.energy<8?'ง่วงมากแล้ว ขอพักก่อนนะ':s.minute<330||s.minute>1410?'ดึกแล้ว รถหมดแล้วล่ะ':'';}
export const inTheDark=s=>1-sunPhase(s.minute,s.day).daylight;
// Some days she takes the bus just to look out of the window.
export function wantsRide(s,random=Math.random){if(rideRefusal(s)||s.minute<540||s.minute>1200||s.energy<35||s.food<35||s.home.health?.ill)return '';if(s.living.memories.some(e=>e.ref==='ride'&&s.day-e.day<2)||random()>(weatherFor(s.day).rain?.25:.12))return '';return random()<.5?'taxi':'bus';}
