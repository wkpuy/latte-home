import {POOL} from './house-layout.js?v=look37';
import {weatherFor,sunPhase,seasonIndex} from './weather-state.js?v=look37';
// One swim, from the edge and back to it: where the middle of her is, how far she leans and which way she faces, at any moment of it.
export const WATER=-.14,FLOOR=-1.02,MIDDLE=.55,STAND=-.72,SWIM=54;
export const STAGES=[['in',0,3.6],['swim',3.6,26.5],['climb',26.5,29],['float',29,41.5],['back',41.5,46],['out',46,49],['turn',49,49.8],['shake',49.8,SWIM]];
export const RING={x:12.9,z:5.82};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
const LANE=POOL.anchor.x,IN=2.45,ROUND={x:12,z:3.6,rx:.9,rz:1.35},TURNS=Math.PI*4.5,PRONE=1.12,LYING=-.95;
// the steps, as one slope: what her feet do on them is her own business
export const depthAt=z=>STAND*clamp((z-POOL.z0-.02)/.85);
export const stageAt=t=>(STAGES.find(([,,b])=>t<b)??STAGES.at(-1))[0];
export function swimAt(t){
 t=clamp(t,0,SWIM);const stage=stageAt(t),o={stage,x:LANE,y:MIDDLE,z:POOL.anchor.z,yaw:0,tilt:0,ring:{...RING,y:WATER}};
 if(stage==='in'){o.z=mix(POOL.anchor.z,IN,clamp((t-.3)/3.1));o.y=depthAt(o.z)+MIDDLE;}
 if(stage==='swim'){const down=ease(t,3.6,5);o.y=mix(STAND+MIDDLE,WATER+.03,down);o.tilt=PRONE*down;
  const far=1.15,k=clamp((t-3.9)/22.6),pace=k<.06?k*k/.12:k-.03,at=pace/.97*(far+TURNS*1.14);
  if(at<far)o.z=IN+at;else{const a=(at-far)/1.14;o.x=ROUND.x-ROUND.rx*Math.cos(a);o.z=ROUND.z+ROUND.rz*Math.sin(a);o.yaw=Math.atan2(ROUND.rx*Math.sin(a),ROUND.rz*Math.cos(a));}}
 const end={x:ROUND.x,z:ROUND.z+ROUND.rz,yaw:Math.PI/2},rest={x:12.25,z:4.8},last={x:12,z:3.7},home=Math.atan2(LANE-last.x,IN-last.z)+Math.PI*2;
 if(stage==='climb'){const k=ease(t,26.5,28.8);o.x=mix(end.x,rest.x,k);o.z=mix(end.z,rest.z,k);o.yaw=end.yaw;o.tilt=mix(PRONE,LYING,k);o.y=mix(WATER+.03,WATER+.17,k);const r=ease(t,26.5,28);o.ring={x:mix(RING.x,o.x,r),z:mix(RING.z,o.z,r),y:WATER-.42*Math.sin(Math.PI*ease(t,26.8,28.8))};}
 if(stage==='float'){const k=ease(t,29,41.5);o.x=mix(rest.x,last.x,k);o.z=mix(rest.z,last.z,k);o.yaw=mix(end.yaw,home,k);o.tilt=LYING;o.y=WATER+.17+.015*Math.sin(t*1.5);o.ring={x:o.x,z:o.z,y:WATER+.012*Math.sin(t*1.5)};}
 if(stage==='back'){const k=ease(t,41.5,43.2),go=ease(t,42.4,45.2),up=ease(t,44.7,46);o.x=mix(last.x,LANE,go);o.z=mix(last.z,IN,go);o.yaw=mix(home,Math.PI,ease(t,44,46));o.tilt=mix(LYING,PRONE*.8,k)*(1-up);o.y=mix(mix(WATER+.17,WATER+.03,k),STAND+MIDDLE,up);const r=ease(t,41.6,45);o.ring={x:mix(last.x,RING.x,r),z:mix(last.z,RING.z,r),y:WATER};}
 if(stage==='out'){o.yaw=Math.PI;o.z=mix(IN,POOL.anchor.z,clamp((t-46)/2.9));o.y=depthAt(o.z)+MIDDLE;}
 if(stage==='turn')o.yaw=mix(Math.PI,Math.PI*2,ease(t,49,49.8));
 if(stage==='shake')o.yaw=Math.PI*2;
 return o;
}
// She goes in on a dry day while it is light, and not in winter unless somebody asks her to.
export function swimBlock(s){return weatherFor(s.day).rain?'ฝนตกอยู่ ไว้ฝนหยุดค่อยไปว่ายน้ำนะ':'';}
// Lying on one of the two chairs: in the sun by day, looking at the stars after dark; only rain keeps her off it.
export const REST=38;
export const restBlock=s=>weatherFor(s.day).rain?'ฝนตกอยู่ เก้าอี้เปียกหมดเลย ไว้ฝนหยุดก่อนนะ':'';
export const starry=s=>sunPhase(s.minute,s.day).daylight<.15;
export function wantsSun(s,random=Math.random){
 if(restBlock(s)||seasonIndex(s.day)===3||sunPhase(s.minute,s.day).daylight<.7||s.energy<25||s.food<40||s.home.health.ill)return false;
 if(s.living.memories.some(e=>e.ref==='sunbathe'&&e.day===s.day))return false;
 return random()<.4;
}
export function wantsSwim(s,random=Math.random){
 if(swimBlock(s)||seasonIndex(s.day)===3||sunPhase(s.minute,s.day).daylight<.6||s.energy<50||s.food<45||s.food>96)return false;
 if(s.living.memories.some(e=>e.ref==='swim'&&e.day===s.day))return false;
 return random()<(seasonIndex(s.day)===1?.5:.3);
}
