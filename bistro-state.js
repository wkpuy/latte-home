import {remember} from './living-state.js?v=look30';
import {mealKey,mealTime,feel} from './daily-life-state.js?v=look30';
import {weatherFor} from './weather-state.js?v=look30';
// Le Latte Bistro, at the end of the row next door: a proper dinner out, now and then.
export const MAINS=[
 {id:'steak',name:'สเต๊กเนื้อซอสไวน์แดง',color:'#7a4128'},
 {id:'salmon',name:'แซลมอนย่างซอสเลมอน',color:'#f0935e'},
 {id:'truffle',name:'พาสต้าเห็ดทรัฟเฟิล',color:'#ead3a0'},
 {id:'pizza',name:'พิซซ่ามาร์เกริต้า',color:'#d9532f'}
],SWEETS=[
 {id:'shortcake',name:'เค้กสตรอว์เบอร์รี',color:'#fbeee0'},
 {id:'macarons',name:'มาการองหลากสี',color:'#e9a9b4'},
 {id:'lavacake',name:'ช็อกโกแลตลาวา',color:'#4a2716'}
];
export const HOURS=[660,1290];
export const serving=s=>s.minute>=HOURS[0]&&s.minute<HOURS[1];
export const tonight=day=>({main:MAINS[(day-1)%MAINS.length],sweet:SWEETS[(day-1)%SWEETS.length]});
// Every third evening, and some noons: often enough to look forward to, seldom enough to be a treat.
export const treatDay=(day,evening)=>evening?day%3===0:day%5===2;
export function fancies(s){return mealTime(s)&&serving(s)&&treatDay(s.day,s.minute>=960)&&s.daily.lastMeal!==mealKey(s)&&s.food<97&&s.energy>35&&!s.home.health.ill&&!weatherFor(s.day).rain;}
export function eatOut(s,id){const m=MAINS.find(m=>m.id===id);if(!m)return false;s.food=Math.min(100,s.food+48);s.joy=Math.min(100,s.joy+14);if(mealTime(s))s.daily.lastMeal=mealKey(s);remember(s,'meal',`ไปกิน${m.name}ที่เลอ ลาเต้ บิสโทร`,id);feel(s,'happy',`อิ่มอร่อยกับ${m.name}`);return true;}
