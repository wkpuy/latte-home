import {weatherFor,sunPhase,skyMood} from './weather-state.js?v=look43';
// A night on the mountain: she pitches her tent, toasts marshmallows, looks at the stars, sleeps there, and in the morning the
// valley is full of mist. No picture in here.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
export const initialCamp=()=>({came:0,hour:0,pitched:false});
export function restoreCamp(v){const h=initialCamp(),n=(x,max)=>Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;if(!v||typeof v!=='object')return h;h.came=n(v.came,1e5);h.hour=n(v.hour,1440);h.pitched=v.pitched===true;return h;}
// ---- everything one can do there. `dry`: not in the rain; `sun` / `dark`: only by day / after dark; `tent`: once it is up
export const ACTS={
 pitch:{name:'เต็นท์ของลาเต้',action:'กางเต็นท์',seconds:33,joy:12,energy:-4,said:'เต็นท์ของหนูเสร็จแล้ว! คืนนี้นอนที่นี่นะ',told:'กางเต็นท์เองบนดอย'},
 fire:{name:'กองไฟ',action:'ย่างมาร์ชเมลโลว์',seconds:52,joy:16,food:12,dry:true,said:'ข้างนอกกรอบ ข้างในยืดเลย อร่อยมาก',told:'ย่างมาร์ชเมลโลว์ที่กองไฟ'},
 stars:{name:'เสื่อดูดาว',action:'นอนดูดาว',seconds:46,joy:16,energy:5,dry:true,said:'เห็นดาวตกด้วย หนูขอพรทันนะ ♡',told:'นอนดูดาวบนดอย'},
 scope:{name:'กล้องดูดาว',action:'ส่องกล้อง',seconds:26,joy:10,dry:true,said:'ในกล้องใหญ่ขึ้นเยอะเลย!',told:'ส่องกล้องบนดอย'},
 sleep:{name:'เต็นท์ของลาเต้',action:'นอนในเต็นท์',seconds:24,joy:8,energy:60,tent:true,dark:true,said:'อรุณสวัสดิ์ หอมกลิ่นหมอกเลย',told:'นอนค้างในเต็นท์บนดอย'},
 rest:{name:'เต็นท์ของลาเต้',action:'นอนเล่นในเต็นท์',seconds:30,joy:7,energy:12,tent:true,said:'ในเต็นท์อุ่นสบายจัง',told:'นอนเล่นในเต็นท์'},
 mist:{name:'ลานชมหมอก',action:'ดูทะเลหมอก',seconds:46,joy:20,energy:3,food:4,dry:true,said:'หมอกเหมือนทะเลนุ่ม ๆ เลย สวยที่สุด',told:'ตื่นมาดูทะเลหมอกตอนเช้า'},
 view:{name:'ลานชมวิว',action:'ดูวิวภูเขา',seconds:28,joy:10,energy:3,dry:true,said:'ภูเขาซ้อนกันไกลสุดตาเลย',told:'ดูวิวภูเขาที่ดอยหมอกนุ่ม'},
 photo:{name:'ป้ายดอยหมอกนุ่ม',action:'ถ่ายรูปกับป้าย',seconds:16,joy:8,dry:true,said:'มาถึงแล้วนะ! ถ่ายไว้เป็นที่ระลึก',told:'ถ่ายรูปกับป้ายดอยหมอกนุ่ม'},
 hammock:{name:'เปลใต้ต้นสน',action:'นั่งแกว่งเปล',seconds:34,joy:10,energy:8,dry:true,said:'ลมเย็นจนไม่อยากลุกเลย',told:'นั่งแกว่งเปลใต้ต้นสน'},
 eat:{name:'ครัวลุงดอย',action:'กินข้าวบนดอย',seconds:42,joy:9,energy:6,said:'ร้อน ๆ ตอนอากาศเย็นนี่อร่อยที่สุดเลย'},
 flowers:{name:'ทุ่งดอกคอสมอส',action:'ดมดอกไม้',seconds:18,joy:8,dry:true,sun:true,said:'ดอกไม้โดนน้ำค้าง หอมจัง',told:'เดินเล่นในทุ่งดอกคอสมอส'},
 hello:{name:'เพื่อนชาวดอย',action:'ทักทายเพื่อนที่มากางเต็นท์',seconds:8,joy:4,social:10,said:'มีเพื่อนมากางเต็นท์ด้วย อุ่นใจเลย',told:'เจอเพื่อนที่มากางเต็นท์'}};
export const DISHES=[{id:'porridge',name:'ข้าวต้มร้อน ๆ',icon:'🥣',food:44},{id:'eggs',name:'ไข่กระทะ',icon:'🍳',food:42},{id:'soup',name:'ต้มจืดฟักทองดอย',icon:'🎃',food:44}];
export const campDark=s=>sunPhase(s.minute,s.day).daylight<.12;
export const wetCamp=s=>skyMood(s.minute,s.day).rain>.2;
export const campNight=s=>s.minute>=1290||s.minute<sunPhase(s.minute,s.day).rise*60;
// How full of mist the valley is, 0 to 1: it gathers in the night, is deepest when the sun comes up, and is gone by eleven.
export const mistAt=s=>{const {rise}=sunPhase(s.minute,s.day),h=s.minute/60;return Math.max(.10,ease(h,rise-3.2,rise-.6)*(1-ease(h,rise+2.6,rise+5)),.32*ease(h,20,23.5));};
export const misty=s=>{const {rise}=sunPhase(s.minute,s.day),h=s.minute/60;return h>=rise-.35&&h<rise+3.4;};
export const golden=s=>{const {set}=sunPhase(s.minute,s.day),h=s.minute/60;return h>set-1.1&&h<set+.15;};
export function actBlock(s,id){const a=ACTS[id];if(!a)return 'ไม่รู้จัก';if(a.dry&&wetCamp(s))return 'ฝนตกอยู่ รอในเต็นท์ก่อนนะ';if(a.tent&&!s.home.camp.pitched)return 'กางเต็นท์ก่อนนะ จะได้มีที่นอน';if(id==='pitch'&&s.home.camp.pitched)return 'กางเสร็จแล้วไง ♡';
 if(a.sun&&campDark(s))return 'มืดแล้ว มองไม่เห็นดอกไม้เลย';if(id==='stars'&&!campDark(s))return 'ฟ้ายังสว่างอยู่ รอค่ำก่อนนะ ดาวจะเต็มฟ้าเลย';if(id==='sleep'&&!campNight(s))return 'ยังไม่ดึกเลย';if(id==='mist'&&!misty(s))return 'ทะเลหมอกมาตอนเช้านะ';return '';}
// Which night it is: the first day she arrives, sees the evening and sleeps; the next morning is still the same trip.
export const nights=s=>s.home.camp.came?s.day-s.home.camp.came:0;
export const staysAtCamp=s=>s.home.camp.came>0&&(nights(s)===0||nights(s)===1&&s.minute<720);
const did=(s,id)=>s.living.memories.some(e=>e.day===s.day&&e.ref==='camp-'+id);
export const doneToday=s=>Object.keys(ACTS).filter(id=>did(s,id));
// What next, when she is left to herself; '' when it is time to go home.
export function nextAct(s,random=Math.random){
 const done=doneToday(s),wet=wetCamp(s),free=id=>!done.includes(id)&&!actBlock(s,id),first=nights(s)<=0;
 if(s.home.health?.ill&&!campNight(s))return '';
 if(!first){                                                          // the morning after
  if(campNight(s)&&s.home.camp.pitched&&s.minute<720)return 'sleep';
  if(s.minute>=690)return '';
  if(free('mist'))return 'mist';if(s.food<86&&free('eat'))return 'eat';if(free('photo'))return 'photo';if(free('flowers')&&random()<.7)return 'flowers';return '';}
 if(!s.home.camp.pitched)return 'pitch';
 if(campNight(s)&&(s.minute<720||s.minute>=1320||s.energy<34||wet||['fire','stars'].every(id=>done.includes(id))))return 'sleep';
 if(s.food<62&&free('eat'))return 'eat';if(wet)return done.includes('rest')&&free('eat')&&s.food<92?'eat':'rest';
 if(golden(s)&&free('view'))return 'view';
 if(campDark(s)){for(const id of ['fire','stars','scope','hello'])if(free(id))return id;return 'fire';}
 const can=['photo','hammock','flowers','scope','view','hello'].filter(free).filter(id=>id!=='view'||done.length>3);
 const again=can.length?can:['hammock','view','rest','hello','scope'].filter(id=>!actBlock(s,id));return again[Math.min(again.length-1,Math.floor(random()*again.length))]??'rest';
}
// An afternoon, now and then, when the sky is clear, the next day is dry, and she is rested.
export function wantsCamp(s,random=Math.random){
 if(s.minute<800||s.minute>950||weatherFor(s.day).id!=='clear'||weatherFor(s.day+1).rain||wetCamp(s)||s.energy<55||s.food<45||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>e.ref==='trip-camp'&&s.day-e.day<7||/^trip-(sea|fair|orchard)$/.test(e.ref)&&s.day-e.day<1))return false;
 return random()<.10;
}
// ---- the marshmallow: raw, golden, burnt, by how long it has been over the fire
export const TOAST={first:3.4,each:22,over:10.5};
export const toasted=t=>t<4.2?'pale':t<9.6?'golden':'burnt';
// ---- the tent going up: a heap of cloth, then the poles, then the sides
export const raised=t=>({cloth:ease(t,1.5,5),up:ease(t,8,13.5),pegs:clamp((t-14.5)/10)*4,awning:ease(t,25.5,29)});
export {ease as campEase};
