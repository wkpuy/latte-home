import {weatherFor,sunPhase,skyMood} from './weather-state.js?v=look43';
// A day at the farm: she picks what is ripe, sits by the waterfall, looks after the animals, and has milk and ice cream made there.
// What she picked goes home with her. No picture in here.
export const FRUIT={orange:{name:'ส้ม',icon:'🍊',food:9},mango:{name:'มะม่วง',icon:'🥭',food:12},rambutan:{name:'เงาะ',icon:'🔴',food:8},durian:{name:'ทุเรียน',icon:'🍈',food:16}};
export const MOST=12;
const count=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const initialOrchard=()=>({came:0,hour:0,fruit:{orange:0,mango:0,rambutan:0,durian:0},eggs:0});
export function restoreOrchard(v){const h=initialOrchard();if(!v||typeof v!=='object')return h;h.came=count(v.came,1e5);h.hour=count(v.hour,1440);h.eggs=count(v.eggs,MOST);for(const k of Object.keys(h.fruit))h.fruit[k]=count(v.fruit?.[k],MOST);return h;}
// ---- everything one can do there. `dry`: not in the rain; `sun`: only while there is light
export const ACTS={
 orange:{name:'สวนส้ม',action:'เก็บส้ม',seconds:46,joy:13,energy:-3,food:6,dry:true,sun:true,said:'ส้มเต็มตะกร้าเลย เอากลับไปกินที่บ้านด้วยนะ',told:'เก็บส้มจากต้นเองที่บ้านสวน'},
 rambutan:{name:'ต้นเงาะ',action:'เก็บเงาะ',seconds:46,joy:13,energy:-3,food:6,dry:true,sun:true,said:'เงาะขนปุยเหมือนหนูเลย หวานด้วย!',told:'เก็บเงาะที่บ้านสวน'},
 mango:{name:'ต้นมะม่วง',action:'สอยมะม่วง',seconds:48,joy:14,energy:-4,food:6,dry:true,sun:true,said:'สอยได้หมดเลย หนูเล็งแม่นไหม',told:'สอยมะม่วงด้วยตะกร้อที่บ้านสวน'},
 durian:{name:'สวนทุเรียน',action:'เก็บทุเรียน',seconds:52,joy:17,energy:-4,food:14,dry:true,sun:true,said:'ทุเรียนเนื้อนุ่ม หวานมันสุด ๆ เลย!',told:'เก็บทุเรียนลงตาข่ายที่บ้านสวน'},
 fall:{name:'น้ำตกอิ่มใจ',action:'แช่เท้าที่น้ำตก',seconds:48,joy:17,energy:8,dry:true,sun:true,said:'น้ำเย็นเจี๊ยบเลย สดชื่นมาก',told:'แช่เท้าเล่นน้ำที่น้ำตก'},
 feed:{name:'แม่วัวลายจุด',action:'ให้หญ้าวัว',seconds:30,joy:11,dry:true,sun:true,said:'ลิ้นวัวสาก ๆ จั๊กจี้มือจัง',told:'ป้อนหญ้าแม่วัวลายจุด'},
 milk:{name:'แม่วัวลายจุด',action:'รีดนมวัว',seconds:44,joy:15,energy:-3,dry:true,sun:true,said:'ได้นมเต็มถังเลย ขอบคุณนะแม่วัว',told:'รีดนมวัวเองที่บ้านสวน'},
 pigs:{name:'คอกหมู',action:'เลี้ยงหมู',seconds:38,joy:13,dry:true,sun:true,said:'น้องหมูหงายพุงให้เกาด้วย น่ารักที่สุด',told:'ให้อาหารหมูแล้วเกาพุงให้'},
 hens:{name:'ลานไก่',action:'ให้อาหารไก่',seconds:38,joy:12,dry:true,sun:true,said:'ไก่วิ่งตามหนูเป็นพรวนเลย',told:'หว่านข้าวให้ไก่ที่บ้านสวน'},
 eggs:{name:'เล้าไก่',action:'เก็บไข่ไก่',seconds:32,joy:11,dry:true,said:'ไข่ยังอุ่น ๆ อยู่เลย เอาไปทำกับข้าวที่บ้านนะ',told:'เก็บไข่ไก่จากเล้า'},
 treat:{name:'นมสดอิ่มใจ',action:'กินไอศกรีมนมสด',seconds:46,joy:16,said:'นมจากแม่วัวตรงโน้นเองเลยนะ อร่อยมาก'},
 eat:{name:'ครัวใต้ถุนป้าละมัย',action:'กินข้าวใต้ถุนบ้าน',seconds:42,joy:11,energy:6,said:'อิ่มใจสมชื่อเลย อร่อยมากค่ะป้า'},
 photo:{name:'ป้ายบ้านสวน',action:'ถ่ายรูปกับป้าย',seconds:16,joy:8,dry:true,said:'มาถึงบ้านสวนแล้ว! ถ่ายไว้เป็นที่ระลึก',told:'ถ่ายรูปกับป้ายบ้านสวนอิ่มใจ'}};
// Made there, of milk from the cows across the way
export const TREATS=[
 {id:'plain',kind:'cone',name:'ไอศกรีมนมสด',icon:'🍦',tone:'#fff8e9',food:18},{id:'durian',kind:'cone',name:'ไอศกรีมทุเรียน',icon:'🍦',tone:'#f6dc8a',food:18},{id:'mango',kind:'cone',name:'ไอศกรีมมะม่วง',icon:'🍦',tone:'#f9b640',food:18},{id:'coconut',kind:'cone',name:'ไอศกรีมกะทิใบเตย',icon:'🍦',tone:'#cfe3a6',food:18},
 {id:'milk',kind:'glass',name:'นมสดเย็น',icon:'🥛',tone:'#fffdf6',food:14},{id:'pinkmilk',kind:'glass',name:'นมเย็นสีชมพู',icon:'🥛',tone:'#f6b3c0',food:14}];
export const DISHES=[{id:'omelet',name:'ข้าวไข่เจียวไข่จากเล้า',icon:'🍳',food:46},{id:'gaengsom',name:'แกงส้มผักสวนครัว',icon:'🍲',food:44},{id:'mangorice',name:'ข้าวเหนียวมะม่วงจากต้น',icon:'🥭',food:40},{id:'stirveg',name:'ผัดผักเก็บสด',icon:'🥬',food:42}];
export const farmDark=s=>sunPhase(s.minute,s.day).daylight<.12;
export const wetFarm=s=>skyMood(s.minute,s.day).rain>.2;
export function actBlock(s,id){const a=ACTS[id];if(!a)return 'ไม่รู้จัก';if(a.dry&&wetFarm(s))return 'ฝนตกอยู่ หลบใต้ถุนบ้านก่อนนะ';if(a.sun&&farmDark(s))return {fall:'มืดแล้ว ลงน้ำตอนนี้อันตรายนะ',feed:'แม่วัวเข้านอนแล้ว',milk:'แม่วัวเข้านอนแล้ว',pigs:'น้องหมูหลับแล้ว',hens:'ไก่เข้าเล้านอนกันหมดแล้ว'}[id]??'มืดแล้ว มองไม่เห็นลูกบนต้นเลย';return '';}
// She stays until late in the afternoon, and never for the night.
export const staysAtOrchard=s=>s.home.orchard.came===s.day&&s.minute<1110;
export const doneToday=s=>Object.keys(ACTS).filter(id=>s.living.memories.some(e=>e.day===s.day&&e.ref==='orchard-'+id));
const PLAN=[['photo'],['orange','rambutan','mango','durian'],['feed','milk','pigs','hens','eggs'],['fall'],['treat']];
// What next, when she is left to herself; '' when it is time to go home.
export function nextAct(s,random=Math.random){
 if(s.home.health?.ill||!staysAtOrchard(s)||s.energy<26)return '';const done=doneToday(s),free=id=>!done.includes(id)&&!actBlock(s,id),been=s.minute-s.home.orchard.hour,pick=list=>list[Math.min(list.length-1,Math.floor(random()*list.length))];
 if(s.food<58&&free('eat'))return 'eat';if(s.food<72&&free('treat'))return 'treat';
 if(been>330)return '';
 if(free('photo')&&been<40)return 'photo';
 // a little of everything first: whichever kind of thing she has done least of
 const left=PLAN.map(l=>({l:l.filter(free),n:l.filter(id=>done.includes(id)).length/l.length})).filter(g=>g.l.length);if(left.length){const least=Math.min(...left.map(g=>g.n));return pick(pick(left.filter(g=>g.n<=least+.3)).l);}
 if(free('eat')&&s.food<90)return 'eat';return '';}
// A morning, now and then, when it is dry.
export function wantsOrchard(s,random=Math.random){
 if(s.minute<500||s.minute>760||weatherFor(s.day).rain||wetFarm(s)||s.energy<50||s.food<40||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>e.ref==='trip-orchard'&&s.day-e.day<6||/^trip-(sea|fair|camp|ski)$/.test(e.ref)&&s.day-e.day<2))return false;
 return random()<.09;}
// ---- what she brings home, and what she eats of it there
export const gather=(s,kind,n)=>{const f=s.home.orchard.fruit;f[kind]=Math.min(MOST,f[kind]+n);};
export const basketOf=s=>Object.entries(s.home.orchard.fruit).filter(([,n])=>n>0).map(([id,n])=>({id,n,...FRUIT[id]}));
export function eatFruit(s,id){const f=s.home.orchard.fruit;if(!(f[id]>0))return false;f[id]--;return true;}
