import * as T from 'three';
import {basketOf,eatFruit,FRUIT} from './orchard-state.js?v=look42';
import {fullBasket,pieceModel} from './fruits.js?v=look42';
import {before,reachHand} from './character-contact.js?v=look42';
import {remember} from './living-state.js?v=look42';
// What she picked at the farm stands on the dining table until it is eaten, one at a time.
export const FRUIT_SPOT={anchor:{x:2.12,z:1.35},look:{x:1.55,z:2.6},on:{x:.33,z:.05}};
const FOOD={orange:9,rambutan:7,mango:14,durian:18},SECONDS=17;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep;
export function setupFruitBasket(s,d,house,actor,{start,say,menu,sound=()=>{},chance=Math.random}){
 const table=house.world.getObjectByName('DiningTable'),stand=new T.Group(),b=d.bones;stand.name='FruitBasket';stand.userData.homeAction='fruit-basket';stand.position.set(FRUIT_SPOT.on.x,.74,FRUIT_SPOT.on.z);table.add(stand);house.targets.push(stand);
 const pieces=Object.fromEntries(Object.keys(FRUIT).map(k=>{const p=pieceModel(k);p.g.visible=false;house.world.add(p.g);return [k,p];}));let shown='',mine=null,bitten=-1;
 // up to a dozen of what there is, the kinds mixed
 function lie(){const have=basketOf(s).map(f=>({id:f.id,n:f.n})),ids=[];while(ids.length<12&&have.some(f=>f.n>0))for(const f of have)if(f.n>0&&ids.length<12){f.n--;ids.push(f.id);}const key=ids.join();if(key===shown)return;shown=key;stand.clear();if(ids.length){const g=fullBasket(ids);g.scale.setScalar(.66);stand.add(g);}}
 function eat(id=basketOf(s)[0]?.id,manual=true,reason=''){const f=FRUIT[id];if(!f||!(s.home.orchard.fruit[id]>0)){if(manual)say('ผลไม้หมดแล้ว ไว้ไปเก็บที่บ้านสวนอีกนะ');return false;}
  return start({id:'fruit-eat',kind:id,name:'ตะกร้าผลไม้',action:'กิน'+f.name,anchor:{...FRUIT_SPOT.anchor},look:{...FRUIT_SPOT.look},mode:'Idle',duration:SECONDS,reason,effects:{food:FOOD[id]??8,joy:4},validate:()=>s.home.orchard.fruit[id]>0,complete:()=>{if(!eatFruit(s,id))return false;remember(s,'orchard',`กิน${f.name}ที่เก็บมาจากบ้านสวน`,'fruit-eat');return true;},message:`${f.name}จากบ้านสวน หวานชื่นใจ`},manual);}
 function tapped(a){if(a!=='fruit-basket')return false;const have=basketOf(s);if(have.length===1)eat(have[0].id);else if(have.length)menu('ผลไม้จากบ้านสวน',have.map(f=>({label:`${f.icon} ${f.name} ${f.n} ลูก`,run:()=>eat(f.id)})));return true;}
 function auto(){const have=basketOf(s);if(!have.length||s.food>82||chance()>.16)return false;return eat(have[Math.floor(chance()*have.length)].id,false,'นึกได้ว่ามีผลไม้จากบ้านสวน');}
 function reset(){if(!mine)return;mine=null;bitten=-1;for(const p of Object.values(pieces))p.g.visible=false;}
 function update(task,dt,time){lie();if(task?.id!=='fruit-eat'||task.phase!=='doing'){if(mine&&task?.phase!=='exiting')reset();return;}
  mine=task;const t=task.duration-task.remaining,D=task.duration,p=pieces[task.kind],reach=(side,q,k)=>{if(k>.004)reachHand(d,actor,side,b['Hand_'+side].getWorldPosition(V()).lerp(q,k));},own=(x,y,z,gap)=>before(d,actor,x,y,z,gap),at=(x,y,z)=>actor.localToWorld(V(x,y,z));
  d.model.updateWorldMatrix(true,true);const box=stand.getWorldPosition(V()).add(V(.05,.17,-.06)),n=3,from=4.2,each=(D-2.6-from)/n,c=((t-from)/each)%1,i=Math.floor((t-from)/each),up=t<from||t>D-2.6?0:ease(c,.05,.32)*(1-ease(c,.55,.82)),left=t<from?1:Math.max(0,1-(i+(c>.45?1:0))/n);
  const take=ease(t,.4,1.2)*(1-ease(t,1.8,2.6)),hold=ease(t,1.6,2.6)*(1-ease(t,D-1.6,D-.8)),q=at(-.02,.40,.38).lerp(own(-.01,.545,.40,.035),up);
  if(take>0)reach('R',box,take);if(hold>0){reach('R',q.clone().add(at(-.06,-.03,-.01).sub(at(0,0,0))),hold);reach('L',q.clone().add(at(.06,-.05,-.01).sub(at(0,0,0))),hold*(1-.7*up));}
  p.g.visible=t>1.3&&left>.02;p.cut(left);p.g.position.lerpVectors(box,q,ease(t,1.7,2.6));p.g.rotation.set(.2,actor.rotation.y,0,'YXZ');if(t>from&&c>.45&&bitten!==i){bitten=i;sound('pop');}
  const chew=t>from&&c>.45&&t<D-2.4;d.setExpression(up>.6?'Eat':chew?'Love':t>D-2.4?'Happy':t<1.6?'Perk':'Fascinated');task.detail=t<from?`หยิบ${FRUIT[task.kind].name}จากตะกร้า`:`${FRUIT[task.kind].name}ที่เก็บมาเอง อร่อยกว่าทุกที`;}
 return {tapped,auto,update,reset,eat,scene:stand};
}
