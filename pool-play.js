import {POOL} from './house-layout.js?v=look31';
import {SWIM,swimBlock,wantsSwim} from './pool-state.js?v=look31';
// Tap the water and she goes for a swim; on a fine day she thinks of it herself. Afterwards she rinses off.
export function setupPool(s,{start,say,remember,rinse}){
 function go(manual=true,reason=''){const blocked=swimBlock(s);if(blocked){if(manual)say(blocked);return false;}
  return start({id:'swim',name:'สระว่ายน้ำ',action:'ว่ายน้ำ',anchor:{...POOL.anchor},look:{...POOL.look},mode:'Idle',emotion:'Happy',duration:SWIM,reason,effects:{joy:16,energy:-7,food:-3},complete:()=>{remember(s,'swim','ลงว่ายน้ำในสระข้างบ้าน','swim');return true;},next:rinse},manual);}
 return {go,auto:()=>wantsSwim(s)&&go(false,'อากาศดีจัง อยากลงว่ายน้ำ')};
}
