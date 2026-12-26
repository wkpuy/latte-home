import {remember,recordBond,metAgain,shareFriend,FRIEND_PREFS} from './living-state.js?v=look37';
import {mealKey,mealTime,feel} from './daily-life-state.js?v=look37';
import {weatherFor} from './weather-state.js?v=look37';
// The four small places across the lane. `way` is how one eats there: with a spoon, out of the hand, or what one
// cooks at the table oneself, on the coals or in the pot. The dish changes from day to day.
export const EATERIES={
 icecream:{way:'spoon',hours:[600,1260],seconds:40,food:18,joy:18,meal:false,verb:'ไอศกรีม',who:'พี่ปุย',dishes:[
  {id:'sundae',name:'ไอศกรีมสามลูก',color:'#f6c6cf'},{id:'bingsu',name:'บิงซูสตรอว์เบอร์รี',color:'#fbeef0'},{id:'wafflecream',name:'วาฟเฟิลไอศกรีม',color:'#f7e6c4'}]},
 burger:{way:'hands',hours:[600,1320],seconds:38,food:44,joy:13,meal:true,verb:'ฟาสต์ฟู้ด',who:'พี่ตูบ',dishes:[
  {id:'cheeseburger',name:'ชีสเบอร์เกอร์',color:'#c98a45'},{id:'drumstick',name:'ไก่ทอดกรอบ',color:'#c9822f'},{id:'hotdog',name:'ฮอตดอก',color:'#c2553a'}]},
 grill:{way:'grill',hours:[660,1320],seconds:48,food:50,joy:15,meal:true,verb:'ปิ้งย่าง',who:'ลุงหมี',dishes:[
  {id:'rawpork',name:'หมูสามชั้นย่าง',color:'#efa9a0',done:'#a9662f'},{id:'rawbeef',name:'เนื้อย่าง',color:'#c4474a',done:'#6f3d25'},{id:'rawprawn',name:'กุ้งย่าง',color:'#b9b4ae',done:'#ee7a45'}]},
 shabu:{way:'pot',hours:[660,1320],seconds:48,food:50,joy:15,meal:true,verb:'ชาบู',who:'น้องส้ม',dishes:[
  {id:'rawpork',name:'ชาบูน้ำใส',broth:'#e8cd92',color:'#efa9a0',done:'#d9b094'},{id:'rawbeef',name:'ชาบูน้ำดำ',broth:'#7a4522',color:'#c4474a',done:'#8a5a45'},{id:'rawprawn',name:'ชาบูต้มยำ',broth:'#dc6a2e',color:'#b9b4ae',done:'#ee7a45'}]}
};
export const servingAt=(s,id)=>{const [a,b]=EATERIES[id].hours;return s.minute>=a&&s.minute<b;};
export const clock=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
export const todaysDish=(id,day)=>EATERIES[id].dishes[(day-1)%3];
// Which days she thinks of which: about every other day somewhere, and never where the bistro has the evening already.
export function craving(day,minute){
 if(minute>=840&&minute<1000)return day%4===1?'icecream':'';
 if(minute>=960)return day%3===1?Math.floor(day/3)%2?'grill':'shabu':'';
 return day%5===4?'burger':'';
}
const ateToday=(s,ref)=>s.living.memories.some(e=>e.day===s.day&&e.ref===ref);
export function wantsOut(s){
 const id=craving(s.day,s.minute),e=EATERIES[id];if(!e||!servingAt(s,id)||s.food>=97||s.energy<=35||s.home.health.ill||weatherFor(s.day).rain||ateToday(s,'eat-'+id))return '';
 return !e.meal||mealTime(s)&&s.daily.lastMeal!==mealKey(s)?id:'';
}
export function ateAt(s,id,dishId,name,friend=''){
 const e=EATERIES[id],dish=e?.dishes.find(m=>m.id===dishId);if(!dish)return false;
 s.food=Math.min(100,s.food+e.food);s.joy=Math.min(100,s.joy+e.joy);if(e.meal&&mealTime(s))s.daily.lastMeal=mealKey(s);
 remember(s,'meal',`ไปกิน${dish.name}ที่${name}`,'eat-'+id);feel(s,'happy',`อิ่มอร่อยกับ${dish.name}`);together(s,friend,dish.name,name);return true;
}
// A meal with a friend counts as time spent with them, wherever it was.
export function together(s,friend,what,where){const f=FRIEND_PREFS[friend];if(!f)return false;shareFriend(s,friend);recordBond(s,friend,`ได้ไปกิน${what}ด้วยกันที่${where}`,'meal');metAgain(s,friend);return true;}
// What the friend says over the food, once.
export const TABLE_TALK={
 milo:{icecream:'รสนี้อร่อยมาก ขอชิมของลาเต้คำหนึ่งนะ',burger:'กัดคำแรกก็ซอสเลอะจมูกเลย',grill:'ชิ้นนั้นสุกแล้ว รีบคีบเร็ว',shabu:'น้ำซุปร้อน ๆ แบบนี้แหละที่คิดถึง',bistro:'หรูจัง เราแต่งตัวมาพอดีเลยไหม',cinema:'ป๊อปคอร์นเหลือครึ่งกล่องแล้วเหรอ',music:'เราเป็นวงดนตรีกันแล้วนะ',karaoke:'ท่อนนี้เธอร้อง ท่อนหน้าเราเอง'},
 poppy:{icecream:'ถ่ายรูปก่อนละลายดีไหม น่ารักมากเลย',burger:'เฟรนช์ฟรายส์แบ่งกันคนละครึ่งนะ',grill:'เราย่างให้เองนะ ลาเต้กินเยอะ ๆ',shabu:'ใส่ผักเยอะ ๆ ด้วยนะ อร่อยดี',bistro:'เชฟมูสส์ทำสวยจนไม่กล้ากินเลย',cinema:'นั่งใกล้ ๆ กันนะ เราขี้ตกใจ',music:'ลาเต้เล่นเก่งจัง เราตามไม่ทันเลย',karaoke:'เพลงนี้เราชอบที่สุดเลย'}
};
