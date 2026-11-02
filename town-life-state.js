import {weatherFor,seasonIndex,sunPhase} from './weather-state.js?v=contact21';
import {remember} from './living-state.js?v=contact21';
// The town is not scenery waiting to be clicked: people keep their own hours, a cart keeps its own route,
// and the tea house changes what it pours when the weather does.
export const TOWNSFOLK=[
 {id:'nim',name:'ป้านิ่ม',species:'แมว',color:'#cbb6a4',route:[[0,8,3.9,14.9],[8,12,-4.5,12.4],[12,17,3.9,14.9],[17,20,3.9,14.9],[20,24,-7.6,16.8]],
  lines:['ชาวันนี้ชงแก่ไปหน่อย แต่ยังพอดื่มได้นะ','แวะมาซื้อของกินได้ทุกวัน ป้าเปิดถึงสองทุ่ม','เห็นเธอเดินผ่านทุกเช้าเลย สบายดีไหม']},
 {id:'bram',name:'ลุงบรัม',species:'หมาป่า',color:'#9a8d7a',route:[[0,6,-1.6,16.4],[6,10,-4.5,12.4],[10,14,1.9,12.9],[14,18,4.5,12.4],[18,24,-1.6,16.4]],
  lines:['เกวียนมาส่งของสายอีกแล้ว รอกันทั้งเช้า','ถนนช่วงนี้คนเยอะขึ้นนะ ดีเหมือนกัน','ของที่ร้านของชำวันนี้เข้าใหม่หมดเลย']},
 {id:'juno',name:'จูโน่',species:'นกกระจอก',color:'#d3c0a0',route:[[0,8,-7.6,12.6],[8,12,-2.2,13.9],[12,17,-0.6,17.2],[17,21,-4.5,13.6],[21,24,-7.6,12.6]],
  lines:['เมื่อกี้เห็นแมวนอนอยู่กลางลานเลย ไม่ยอมลุก','กระดานออเดอร์วันนี้มีของใหม่ด้วยนะ','เดินเล่นเฉย ๆ ก็ดีเหมือนกันเนอะ']}
];
export const folkRoutine=(id,minute=480)=>{const f=TOWNSFOLK.find(f=>f.id===id);if(!f)return null;const h=(minute/60)%24;
 const leg=f.route.find(([from,to])=>h>=from&&h<to)??f.route[0];return {x:leg[2],z:leg[3]};};
// Rain and the dark send everyone home, so an empty square at eight in the evening means something.
export function folkOut(s,id){const f=TOWNSFOLK.find(f=>f.id===id);if(!f)return false;const h=(s.minute/60)%24,sun=sunPhase(s.minute,s.day);
 if(sun.daylight<=0&&(h>=20||h<sun.rise))return false;return !(weatherFor(s.day).rain&&h>=17);}
// She hears a different remark each time she passes, so the same neighbour is not a signpost repeating one line.
export function folkLine(s,id){const f=TOWNSFOLK.find(f=>f.id===id);if(!f)return '';const heard=s.living?.heard?.[id]??0;
 const pool=weatherFor(s.day).rain?['ฝนลงแบบนี้คนหายไปหมดเลย แต่ก็เงียบดีนะ',...f.lines]:f.lines;
 return `${f.name}: ${pool[heard%pool.length]}`;}
// She hears something new every time, but the journal keeps one line per person per day rather than a wall of the same entry.
export function overhear(s,id){const f=TOWNSFOLK.find(f=>f.id===id);if(!f||!s.living)return '';const line=folkLine(s,id);
 s.living.heard[id]=(s.living.heard[id]??0)+1;s.social=Math.min(100,s.social+6);
 if(!s.living.memories.some(e=>e.day===s.day&&e.ref===id))remember(s,'town',`ทักทาย${f.name}ระหว่างเดินในเมือง`,id);return line;}
// A cart that only exists when you look at it is a prop; this one is somewhere definite at every minute of her day.
export const CART={from:-8.6,to:8.6,z:12,period:60,gap:140};
export function cartAt(minute){const cycle=CART.period+CART.gap,t=((minute*60)%cycle+cycle)%cycle;
 if(t>=CART.period)return null;const run=t/CART.period,back=Math.floor(((minute*60)/cycle))%2===1;
 const span=CART.to-CART.from,x=back?CART.to-run*span:CART.from+run*span;return {x,z:CART.z,heading:back?-1:1};}
export const SNACKS=[
 {id:'blossomTea',name:'ชาดอกไม้เย็น',icon:'🌸',price:8,food:16,joy:12},
 {id:'greenIce',name:'ไอศกรีมชาเขียว',icon:'🍧',price:10,food:14,joy:16},
 {id:'chestnutBun',name:'ซาลาเปาเกาลัดอุ่น',icon:'🥮',price:9,food:22,joy:10},
 {id:'pumpkinSoup',name:'ซุปฟักทองร้อน',icon:'🍲',price:11,food:26,joy:12}
];
// What the tea house pours follows the season, so a winter errand into town tastes different from a summer one.
export const snackFor=day=>SNACKS[seasonIndex(day)];
export function teahouseOpen(s){const h=(s.minute/60)%24;return h>=8&&h<20;}
export function buySnack(s){if(!teahouseOpen(s))return null;const snack=snackFor(s.day);if(s.coins<snack.price)return null;
 s.coins-=snack.price;s.food=Math.min(100,s.food+snack.food);s.joy=Math.min(100,s.joy+snack.joy);s.social=Math.min(100,s.social+5);
 remember(s,'town',`แวะกิน${snack.name}ที่ร้านน้ำชา`,snack.id);return snack;}
