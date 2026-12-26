import {dialogue,daysApart} from './living-state.js?v=look40';
import {snackFor,teahouseOpen,haveSnack} from './town-life-state.js?v=look40';
import {RECIPES,TOWN_PLACES,NEIGHBORS,WISHES,wishesFor} from './town-data.js?v=look40';
import {canBake,bake,bringTreat,nextTreat,chat,giftPastry} from './bakery-state.js?v=look40';
import {CROPS} from './room-state.js?v=look40';
import {FIXTURES,walkable,findPath} from './house-layout.js?v=look40';
import {weatherFor} from './weather-state.js?v=look40';
import {slips} from './growth-state.js?v=look40';
const SEEDS=3;   // a trip to the seed shop leaves at least this many of each in her pocket
export function setupTownPlay(s,{start,say,restock,followTrip,getPosition,getNeighborPosition}){
 const place=id=>TOWN_PLACES.find(p=>p.id===id),friend=id=>NEIGHBORS.find(n=>n.id===id);
 function neighborTarget(n){const p=getNeighborPosition?.(n.id)??{x:n.x,z:n.z};const candidates=[{x:p.x,z:p.z-1.2},{x:p.x+1.2,z:p.z},{x:p.x-1.2,z:p.z},{x:p.x,z:p.z+1.2}];return candidates.find(q=>walkable(q)&&findPath(getPosition(),q))??candidates[0];}
 const beside=n=>({neighborId:n.id,name:n.name,anchor:neighborTarget(n),look:getNeighborPosition?.(n.id)??{x:n.x,z:n.z},mode:'Wave_Test'});
 const canBakeAny=()=>RECIPES.some(r=>canBake(s,r.id)),hasTreat=()=>RECIPES.some(r=>s.pastries[r.id]>0);
 // Left to choose, she bakes whatever she has baked least of.
 function cook(id=RECIPES.filter(r=>canBake(s,r.id)).sort((a,b)=>s.pastries[a.id]-s.pastries[b.id])[0]?.id,manual=true,reason=''){if(!canBake(s,id)){if(manual)say('ของทำขนมยังไม่ครบ เดี๋ยวไปหามาก่อนนะ');return false;}const r=RECIPES.find(r=>r.id===id),counter=FIXTURES.find(f=>f.id==='counter');return start({...counter,reason,recipe:id,name:r.name,action:`ทำ${r.name}`,duration:20,effects:{},slip:slips(s,'bake')?'bake':'',complete:()=>bake(s,id),message:`${r.name}เสร็จแล้ว หอมทั้งบ้านเลย`},manual);}
 function bring(w,manual=true,reason=''){const n=friend(w.neighbor);if(!n)return false;return start({...beside(n),id:'bring-treat',action:`เอาขนมไปฝาก${n.name}`,emotion:'Happy',duration:3,reason,validate:()=>!s.ordersDone.includes(w.id)&&s.pastries[w.recipe]>=w.quantity,complete:()=>bringTreat(s,w.id),message:`${n.name}ดีใจมากเลย ได้กินของที่อยากกินพอดี ♡`},manual);}
 function gift(id){const n=friend(id);return start({...beside(n),id:'gift',action:`ให้ขนม${n.name}`,emotion:'Happy',duration:4,validate:hasTreat,complete:()=>!!giftPastry(s,id),message:`${n.name}ชอบขนมที่ทำให้มากเลย ♡`});}
 function talkTo(id,manual=false,reason='คิดถึงเพื่อน'){const n=friend(id);if(!n)return false;const away=daysApart(s,id);return start({...beside(n),id:'chat',action:'คุยกับ'+n.name,emotion:'Talk',duration:13,reason:away>2?`ไม่ได้เจอ${n.name}ตั้ง ${away} วันแล้ว`:reason,complete:()=>chat(s,id),message:dialogue(s,id)},manual);}
 function seeds(manual=true){const shop=place('seedShop');return start({id:'seeds',name:shop.name,action:'เลือกเมล็ด',anchor:shop.anchor,look:shop,mode:'Idle',emotion:'Happy',duration:5,reason:'เมล็ดหมดแล้ว ไปเลือกมาปลูกใหม่ดีกว่า',complete:()=>{for(const c of CROPS)s.seeds[c.id]=Math.max(s.seeds[c.id],SEEDS);return true;},message:'ได้เมล็ดมาปลูกแล้ว'},manual);}
 function tea(manual=true){const shop=place('teahouse'),snack=snackFor(s.day);if(!teahouseOpen(s)){say('ร้านป้านิ่มปิดแล้ว ไว้มาใหม่ตอนเช้านะ');return false;}return start({id:'snack',name:shop.name,action:'นั่งกิน'+snack.name,anchor:shop.anchor,look:shop,mode:'Idle',emotion:'Happy',duration:9,complete:()=>!!haveSnack(s),message:`${snack.name}อุ่นกำลังดี หมดแล้ว`},manual);}
 function readBoard(){const w=wishesFor(s.day).find(w=>!s.ordersDone.includes(w.id)),n=w&&friend(w.neighbor),r=w&&RECIPES.find(r=>r.id===w.recipe);return start({id:'board',name:'กระดานข่าว',action:'อ่านกระดานข่าว',anchor:WISHES.anchor,look:WISHES,mode:'Idle',emotion:'Wide',duration:4,message:w?`${n.name}เขียนไว้ว่าอยากกิน${r.name}`:'วันนี้ไม่มีใครเขียนอะไรใหม่เลย'});}
 // A tap on a place sends her there to do what one does there.
 function visit(id){const go={market:()=>restock(true),seedShop:()=>seeds(),teahouse:()=>tea(),wishes:readBoard}[id];if(go?.())followTrip();}
 // Nobody asks her to: on a dry day she thinks of what a friend felt like eating, and sees it through a step at a time.
 function auto(){const h=s.minute/60;if(h<9||h>=18||weatherFor(s.day).rain||s.energy<=45||Math.random()>.45)return false;const next=nextTreat(s);if(!next)return false;const n=friend(next.wish.neighbor),r=RECIPES.find(r=>r.id===next.wish.recipe);
  if(next.kind==='bring')return bring(next.wish,false,`ทำ${r.name}เสร็จแล้ว อยากเอาไปฝาก${n.name}`);
  if(next.kind==='bake')return cook(r.id,false,`${n.name}อยากกิน${r.name} ทำไปฝากดีกว่า`);
  return restock(false);}
 return {visit,cook,gift,talkTo,seeds,auto,canBakeAny,hasTreat};
}
