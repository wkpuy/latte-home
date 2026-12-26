import {weatherFor} from './weather-state.js?v=look42';
import {BAKING_STOCK} from './home-life-state.js?v=look42';
// The shop that never closes, and the house of wellness beside it: what is to be had, when, and when she feels like it.
// ---- the shop
export const MART_FOOD=[
 {id:'dimsum',icon:'🥟',name:'ขนมจีบซาลาเปา',way:'pieces',food:22,at:'steamer',line:'อุ่นร้อน ๆ เลยนะคะ'},
 {id:'toastie',icon:'🥪',name:'แซนด์วิชอบร้อน',way:'bite',food:24,at:'steamer',line:'เวฟให้แล้วค่ะ ระวังชีสร้อนนะคะ'},
 {id:'roll',icon:'🌭',name:'ไส้กรอกย่าง',way:'bite',food:20,at:'roller',line:'รับซอสเพิ่มไหมคะ'},
 {id:'noodles',icon:'🍜',name:'บะหมี่ถ้วย',way:'sip',food:28,at:'steamer',line:'น้ำร้อนอยู่ทางขวาค่ะ รอสามนาทีนะคะ'},
 {id:'tea',icon:'🧋',name:'ชานมเย็น',way:'sip',food:9,at:'till',line:'หวานน้อยได้แล้วค่ะ'},
 {id:'ice',icon:'🍦',name:'ไอศกรีมแท่ง',way:'bite',food:10,at:'till',line:'รีบกินก่อนละลายนะคะ'}];
export const ORDER_SECONDS=11,MART_EAT=32,BASKET_SECONDS=34;
// Two of them share the day.
export const clerkNow=s=>s.minute>=420&&s.minute<1140?'waew':'muen';
export const CLERKS={waew:'พี่แวว',muen:'พี่หมื่น'};
export function fillLarder(s){const h=s.home;h.provisions=Math.min(100,h.provisions+6);for(const k of Object.keys(s.ingredients))s.ingredients[k]=Math.max(s.ingredients[k],BAKING_STOCK);}
const since=(s,ref)=>{const e=s.living.memories.filter(e=>e.ref===ref);return e.length?s.day-Math.max(...e.map(e=>e.day)):99;};
export const daysSince=since;
// By day something to nibble on the way; late at night, now and then, when the kitchen is asleep and she is not.
export function wantsMart(s,random=Math.random){if(s.energy<35||s.home.health?.ill||weatherFor(s.day).rain)return '';const m=s.minute;
 if(m>1290&&m<1400)return s.food<62&&random()<.10?(random()<.6?'noodles':'dimsum'):'';
 if(m>560&&m<1080&&s.food<74&&since(s,'mart')>=2&&random()<.10)return MART_FOOD[(s.day*5+Math.floor(m/60))%MART_FOOD.length].id;return '';}
// ---- the house of wellness
export const SERVICES=[
 {id:'yoga',icon:'🧘',name:'โยคะกับครูลม',seconds:0},
 {id:'pilates',icon:'🤸',name:'พิลาทิสบนเครื่อง',seconds:44,effects:{joy:9,energy:-7,hygiene:-4}},
 {id:'massage',icon:'💆',name:'นวดแผนไทย',seconds:52,effects:{joy:14,energy:16}},
 {id:'sauna',icon:'🧖',name:'ซาวน่าไม้สน',seconds:46,effects:{joy:10,energy:4,hygiene:-5}},
 {id:'ice',icon:'🧊',name:'แช่ไอซ์บาธ',seconds:44,effects:{joy:12,energy:9,hygiene:4}}];
export const service=id=>SERVICES.find(f=>f.id===id);
export const spaOpen=s=>s.minute>=540&&s.minute<1260;
export function spaBlock(s,id){if(!spaOpen(s))return 'สบายตัว เวลเนส เปิดเก้าโมงเช้าถึงสามทุ่มนะ';if(s.home.health?.ill&&id!=='massage')return 'ไม่สบายอยู่ พักก่อนนะ หายแล้วค่อยมา';if((id==='yoga'||id==='pilates')&&s.energy<22)return 'หมดแรงแล้ว ขอนวดแทนได้ไหม';return '';}
// Tired, she thinks of being kneaded; on a cold day of the warm room; and once in a while of something brave.
export function wantsSpa(s,random=Math.random){if(!spaOpen(s)||s.minute>1190||weatherFor(s.day).rain||s.home.health?.ill||s.food<35||since(s,'spa')<3)return '';
 if(random()>.10)return '';if(s.energy<48)return 'massage';if(s.minute<720)return s.day%2?'yoga':'pilates';if(s.minute>1020)return s.day%3===0?'ice':'sauna';return ['massage','pilates','sauna'][s.day%3];}
export const COUNT=['หนึ่ง','สอง','สาม','สี่','ห้า','หก','เจ็ด','แปด','เก้า','สิบ!'];
