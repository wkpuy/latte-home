import * as T from 'three';
import {before,reachHand} from './character-contact.js?v=look42';
// What every place needs to pose her with: standing and sitting, a hand laid on a point, and her own way from one spot to the next.
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function bodyKit(d,actor){
 const b=d.bones,k={b,start:V(),yaw:0,stand:[],sit:[],pair:[['L',1],['R',-1]]};
 const poseOf=(clip,t)=>{d.samplePose(clip,t);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);};
 k.begin=()=>{k.start.copy(actor.position);k.yaw=actor.rotation.y;k.stand=poseOf('Idle',.2);k.sit=poseOf('Sit_Test',.65);};
 k.seated=(u=1)=>{d.samplePose('Idle',.2);k.stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,k.sit[i][1],u);o.quaternion.slerpQuaternions(q,k.sit[i][2],u);});};
 // Down on to a seat from where she stands, and up again to the same place.
 k.down=(u,x,y,z,yaw)=>{k.seated(u);actor.position.lerpVectors(k.start,V(x,y,z),u);actor.position.y+=.14*Math.sin(Math.PI*u);actor.rotation.set(0,k.yaw+turned(k.yaw,yaw)*u,0);};
 k.fresh=()=>d.model.updateWorldMatrix(true,true);k.hand=side=>b['Hand_'+side].getWorldPosition(V());
 k.reach=(side,p,u=1)=>{if(u>.004)reachHand(d,actor,side,k.hand(side).lerp(p,Math.min(1,u)));};
 k.at=(x,y,z)=>actor.localToWorld(V(x,y,z));k.own=(x,y,z,gap)=>before(d,actor,x,y,z,gap);k.blink=t=>t%9<.16;
 k.strides=t=>d.samplePose('Walk_Test',t%(d.clips.Walk_Test?.getClip().duration??1));
 // Along a few points, each with its time; turns as she goes, and stands still between two that are the same.
 k.going=(task,t,way,face,dt)=>{let i=0;while(i<way.length-2&&t>=way[i+1][0])i++;const [t0,x0,z0]=way[i],[t1,x1,z1]=way[i+1],u=T.MathUtils.clamp((t-t0)/(t1-t0),0,1),far=Math.hypot(x1-x0,z1-z0),on=far>.05&&u<1&&u>0;actor.position.set(mix(x0,x1,u),0,mix(z0,z1,u));if(on)k.strides(t);else d.samplePose('Idle',.2);actor.rotation.set(0,actor.rotation.y+turned(actor.rotation.y,on?Math.atan2(x1-x0,z1-z0):face)*Math.min(1,dt*8),0);task.anchor={x:actor.position.x,z:actor.position.z};return on;};
 k.wide=(t,e,by=1.42)=>{const w=innerWidth<innerHeight?by:1;return [V(...t),V(t[0]+(e[0]-t[0])*w,t[1]+(e[1]-t[1])*w,t[2]+(e[2]-t[2])*w)];};
 return k;}
// A strap or a stick between two points.
export function between(o,a,b){o.position.copy(a).lerp(b,.5);const l=a.distanceTo(b);o.scale.set(1,Math.max(.001,l),1);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());}
