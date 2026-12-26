import {skyMood,weatherFor} from './weather-state.js?v=look43';
import {asleep} from './hood-state.js?v=look43';
import {HOMES} from './hood-data.js?v=look43';
import {FRIEND_PREFS} from './living-state.js?v=look43';
// Supper out of doors: what lies on the grill, who is asked to come, and when she feels like it. No picture in here.
export const SKEWERS=[
 {id:'pork',name:'หมูไม้พริกหวาน',raw:'#e79a92',done:'#9c552c'},{id:'chicken',name:'ไก่หมักขมิ้น',raw:'#f3c39a',done:'#c98032'},{id:'sausage',name:'ไส้กรอกย่าง',raw:'#e08a76',done:'#a8442c'},
 {id:'prawn',name:'กุ้งย่าง',raw:'#a9b4b2',done:'#ef7f4c'},{id:'corn',name:'ข้าวโพดเนย',raw:'#f6dd72',done:'#e0a232'},{id:'mushroom',name:'เห็ดย่างซอส',raw:'#f0e4d0',done:'#b98a58'}];
export const MARSH={id:'marsh',name:'มาร์ชเมลโลว์ย่าง'};
export const COOK_SECONDS=58,EAT_SECONDS=46,TURNS=3;
// Eaten by daylight or lamplight, but the fire is put out before the town goes to bed.
export const HOURS=[9*60,22*60+30];
export const lawnOpen=s=>s.minute>=HOURS[0]&&s.minute<HOURS[1];
export const lawnWet=s=>skyMood(s.minute,s.day).rain>.2;
export const fireBlock=s=>lawnWet(s)?'ฝนตกอยู่ ถ่านเปียกหมดเลย':!lawnOpen(s)?'ดึกแล้ว ลานปิ้งย่างดับเตาหมดแล้ว':'';
export const nameOf=id=>FRIEND_PREFS[id]?.name??HOMES.find(h=>h.id===id)?.name??'';
export const EVERYBODY=['milo','poppy',...HOMES.map(h=>h.id)];
export const canCome=(s,id)=>FRIEND_PREFS[id]?s.minute>420&&s.minute<1380:!asleep(id,s.minute);
// Three at the most: with her that is the whole bench.
export const PARTIES=[{name:'ไมโลกับป๊อปปี้',icon:'🐻🐰',ids:['milo','poppy']},{name:'ยายฝ้าย ลุงดอน น้องเก่ง',icon:'🧶',ids:['yaifai','don','keng']},{name:'พี่พู่กันกับพี่ริน',icon:'🎨',ids:['phukan','rin']},{name:'ไมโล ป๊อปปี้ น้องเก่ง',icon:'🎉',ids:['milo','poppy','keng']}];
export const comers=(s,ids)=>ids.filter(id=>canCome(s,id)).slice(0,3);
export const TALK={
 milo:['ไม้นั้นของเราเนอะ จองแล้ว!','กลิ่นหอมไปถึงบ้านเราเลย'],poppy:['ย่างผักให้เราด้วยนะ','กินข้างนอกแบบนี้อร่อยขึ้นเยอะเลย'],yaifai:['ค่อย ๆ กินนะลูก มันร้อน','ยายเอาน้ำจิ้มมาด้วยนะ'],don:['ถ่านแดงกำลังดีเลยหนู','ข้าวโพดนี่จากสวนลุงเอง'],keng:['ผมขอสามไม้!','เดี๋ยวผมช่วยพัดเอง!'],phukan:['สีสวยน่าวาดเลยไม้นี้','ควันลอยสวยดีนะ'],rin:['ขอฮัมเพลงไปด้วยนะ','เย็นนี้ลมดีจัง']};
// How far done one of them is: so long on each side, and turned as often as it wants.
export const doneness=(turns,heat)=>Math.max(0,Math.min(1,.62*Math.min(turns,TURNS)/TURNS+.38*Math.min(1,heat/14)));
export const toneAt=(kind,k)=>{const f=SKEWERS.find(f=>f.id===kind)??SKEWERS[0],a=parseInt(f.raw.slice(1),16),b=parseInt(f.done.slice(1),16),m=sh=>Math.round(((a>>sh)&255)+(((b>>sh)&255)-((a>>sh)&255))*k);return (m(16)<<16)|(m(8)<<8)|m(0);};
// Late in the afternoon, on a dry day, every few days.
export function wantsBarbecue(s,random=Math.random){
 if(s.minute<980||s.minute>1130||weatherFor(s.day).rain||lawnWet(s)||s.energy<42||s.food>88||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>e.ref==='barbecue'&&s.day-e.day<4))return false;return random()<.16;}
// Whom she asks when nobody tells her: another round each time, and only those who are up.
export function partyFor(s,random=Math.random){const list=PARTIES.map(p=>comers(s,p.ids)).filter(l=>l.length>1);return list.length?list[Math.min(list.length-1,Math.floor(random()*list.length))]:[];}
