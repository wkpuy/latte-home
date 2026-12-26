import * as T from 'three';
import {findPath} from './house-layout.js?v=look39';
import {stretch} from './staff.js?v=look39';
// Somebody other than her, walking from one place to another on their own two feet, and saying hello.
const turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function createWalker(v,pace=1.6){
 const g=v.g,tall=g.scale.y;let path=[];
 const swing=(i,x)=>{const a=i?v.otherArm:v.arm;a.scale.set(1,1,1);a.rotation.copy(v.rests[i]);a.rotation.x+=x;};
 const face=(x,z,dt,k=8)=>{g.rotation.y+=turned(g.rotation.y,Math.atan2(x-g.position.x,z-g.position.z))*(1-Math.exp(-dt*k));};
 const w={v,g,swing,face,
  go(to){path=findPath({x:g.position.x,z:g.position.z},to)??[{...to}];return w;},stop(){path=[];},get walking(){return path.length>0;},get end(){return path.at(-1);},
  // The joints as they hang, a blink, ears. Call this first in every frame.
  rest(time,phase=0){v.blink((time*.9+phase)%4.1<.12);v.ears?.(time,3+phase);v.speak(0);g.scale.y=tall;v.torso.rotation.set(0,0,0);v.head.rotation.set(0,0,0);swing(0,0);swing(1,0);v.legs.forEach(l=>{l.rotation.x=0;l.rotation.y=0;});v.torso.scale.y=1+.008*Math.sin(time*2+phase);},
  legs(time,k=1){v.legs.forEach((l,i)=>l.rotation.x=.62*k*Math.sin(time*9+(i?Math.PI:0)));g.position.y=.02+.03*k*Math.abs(Math.sin(time*9));},
  // True while there is still some way to go.
  step(dt,time){if(!path.length){g.position.y=.02;return false;}let travel=dt*pace;while(travel>0&&path.length){const p=path[0],x=p.x-g.position.x,z=p.z-g.position.z,l=Math.hypot(x,z);if(l>.001)face(p.x,p.z,dt,12);if(l<=travel){g.position.x=p.x;g.position.z=p.z;path.shift();travel-=l;}else{g.position.x+=x/l*travel;g.position.z+=z/l*travel;travel=0;}}
   w.legs(time);swing(0,.5*Math.sin(time*9+Math.PI));swing(1,.5*Math.sin(time*9));if(!path.length)g.position.y=.02;return true;},
  wave(time,k=1){v.arm.rotation.set(-.75*k,0,-(2.0+.3*Math.sin(time*9))*k);},
  talk(time,on=true){v.speak(on?Math.max(0,Math.sin(time*9)):0);if(on)v.head.rotation.x=.05*Math.sin(time*4.3);},
  bow(k){v.torso.rotation.x=.3*Math.sin(Math.PI*T.MathUtils.clamp(k,0,1));},
  reach(i,to,k=1){stretch(v,i,to,k);}
 };
 return w;
}
