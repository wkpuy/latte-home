import {FOOD} from './house-layout.js?v=look41';
import {NEIGHBORS} from './town-data.js?v=look41';
import {EATERIES,servingAt,clock,todaysDish,wantsOut,ateAt} from './eatery-state.js?v=look41';
import {createEateries} from './eatery-scene.js?v=look41';
// Tap one of the four and she goes to eat there, alone or with a friend; some days she thinks of it herself.
export const company=(id,spot,at,talk)=>id?{id,spot:{...spot},at,talk}:undefined;
// Alone, or with whom: the same question wherever one can eat.
export const withWhom=(menu,name,go)=>menu(name,[{label:'ไปกินคนเดียว',run:()=>go('')},...NEIGHBORS.map(n=>({label:'ชวน'+n.name,run:()=>go(n.id)}))]);
// Now and then she would rather not go alone.
export const someone=(s,random=Math.random)=>random()<(s.social<70?.75:.4)?NEIGHBORS[Math.floor(random()*NEIGHBORS.length)].id:'';
export function setupEateries(s,d,house,actor,{start,say,followTrip,menu}){
 const scene=createEateries(d,house,actor);
 function eat(id,{friend='',manual=true,reason=''}={}){
  const r=FOOD.rooms.find(r=>r.id===id),e=EATERIES[id],dish=todaysDish(id,s.day),who=NEIGHBORS.find(n=>n.id===friend)?.name;
  if(!servingAt(s,id)){if(manual)say(`${r.name}ยังไม่เปิด เปิด ${clock(e.hours[0])} ถึง ${clock(e.hours[1])} นะ`);return false;}
  return start({id:'eat-'+id,eatery:id,meal:dish.id,name:r.name,action:`ไปกิน${e.verb}${who?'กับ'+who:''}`,anchor:{...r.anchor},look:{...r.look},mode:'Idle',emotion:'',duration:e.seconds,reason,
   company:company(friend,r.friend,{x:r.x+.56,y:.30,z:r.z-.33,yaw:0},id),validate:()=>servingAt(s,id)||s.minute<e.hours[1]+30,complete:()=>ateAt(s,id,dish.id,r.name,friend),message:friend?'กินด้วยกันอร่อยกว่ากินคนเดียวอีก ♡':'อิ่มอร่อยมากเลย ♡'},manual);
 }
 const go=(id,friend='')=>{if(eat(id,{friend})!==false)followTrip?.();};
 return {...scene,eat,go,ask:id=>withWhom(menu,FOOD.rooms.find(r=>r.id===id).name,friend=>go(id,friend)),
  auto(){const id=wantsOut(s);if(!id)return false;const friend=someone(s),who=NEIGHBORS.find(n=>n.id===friend)?.name;return eat(id,{friend,manual:false,reason:who?`ชวน${who}ไปกิน${EATERIES[id].verb}ดีกว่า`:`วันนี้อยากกิน${EATERIES[id].verb}จัง`});}};
}
