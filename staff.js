import * as T from 'three';
import {bakeColours} from './rooms.js?v=look41';
import {createNeighbor,nightThings} from './neighbor-models.js?v=look41';
// Those who work in the shops: one of them put in place, and an arm that can stretch out to anything in the world.
const DOWN=new T.Vector3(0,-1,0),A=new T.Vector3(),B=new T.Vector3(),Q=new T.Quaternion();
export function hire(who,parent,[x,z,turn]){const v=createNeighbor(who.id?who:{id:who});if(who.night)v.night=nightThings(who.id).cloth;v.g.position.set(x,.02,z);v.g.rotation.y=turn;parent.add(v.g);v.home=[x,z,turn];v.g.updateMatrixWorld(true);
 // One mesh for each colour on a joint; the joints themselves stay free to turn.
 for(const j of [v.head,v.torso,v.arm,v.otherArm,...v.legs])j.userData.moves=true;v.head.children.forEach(o=>{if(o.isGroup||o.scale.y<.001)o.userData.moves=true;});for(const j of [v.head,v.torso,v.arm,v.otherArm,...v.legs])bakeColours(j);
 v.rests=[v.arm,v.otherArm].map(a=>a.rotation.clone());return v;}
export function atEase(v){for(const [i,a]of [v.arm,v.otherArm].entries()){a.rotation.copy(v.rests[i]);a.scale.set(1,1,1);}v.legs.forEach(l=>l.rotation.x=0);v.g.position.set(v.home[0],.02,v.home[1]);v.g.rotation.set(0,v.home[2],0);}
export function stretch(v,i,to,k=1){const a=i?v.otherArm:v.arm;a.rotation.copy(v.rests[i]);if(k<=0){a.scale.set(1,1,1);return;}a.parent.updateWorldMatrix(true,false);A.copy(a.parent.worldToLocal(B.copy(to))).sub(a.position);const l=A.length(),q=Q.setFromUnitVectors(DOWN,A.normalize());a.quaternion.slerp(q,k);a.scale.set(1,1+(T.MathUtils.clamp(l/.29,.8,1.75)-1)*k,1);}
export const handOf=(v,i)=>{const a=i?v.otherArm:v.arm;a.updateWorldMatrix(true,true);return a.hand.getWorldPosition(new T.Vector3());};
