import {POOL} from './house-layout.js?v=look39';
import {SWIM,swimBlock,wantsSwim,REST,restBlock,wantsSun,starry} from './pool-state.js?v=look39';
// Tap the water and she goes for a swim, tap a chair and she lies down on it; on a fine day she thinks of either herself.
export function setupPool(s,{start,say,remember,rinse}){
 function go(manual=true,reason=''){const blocked=swimBlock(s);if(blocked){if(manual)say(blocked);return false;}
  return start({id:'swim',name:'สระว่ายน้ำ',action:'ว่ายน้ำ',anchor:{...POOL.anchor},look:{...POOL.look},mode:'Idle',emotion:'Happy',duration:SWIM,reason,effects:{joy:16,energy:-7,food:-3},complete:()=>{remember(s,'swim','ลงว่ายน้ำในสระข้างบ้าน','swim');return true;},next:rinse},manual);}
 function lie(chair=0,manual=true,reason=''){const blocked=restBlock(s),l=POOL.loungers[chair]??POOL.loungers[0],stars=starry(s);if(blocked){if(manual)say(blocked);return false;}
  return start({id:'sunbathe',chair:POOL.loungers.indexOf(l),stars,name:'เก้าอี้ริมสระ',action:stars?'นอนดูดาวริมสระ':'นอนอาบแดด',anchor:{...l.anchor},look:{x:l.anchor.x,z:l.anchor.z+2},mode:'Idle',emotion:'Happy',duration:REST,reason,effects:{joy:12,energy:10,food:-1},message:stars?'ดาวสวยจัง นอนดูเพลินเลย ♡':'อุ่นสบายไปทั้งตัวเลย ♡',complete:()=>{remember(s,'swim',stars?'นอนดูดาวที่เก้าอี้ริมสระ':'นอนอาบแดดริมสระ จิบน้ำส้ม','sunbathe');return true;}},manual);}
 return {go,lie,auto:()=>wantsSwim(s)&&go(false,'อากาศดีจัง อยากลงว่ายน้ำ')||wantsSun(s)&&lie(Math.floor(Math.random()*2),false,'แดดอุ่นกำลังดี ไปนอนริมสระดีกว่า')};
}
