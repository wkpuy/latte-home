import {weatherFor,seasonIndex} from './weather-state.js?v=look41';
import {nowOf} from './fur-state.js?v=look41';
// Now and then she is not well. It is never dangerous, never often, and it always passes: sooner with a visit to the clinic in town.
export const ILLS={
 cold:{name:'เป็นหวัด',icon:'🤧',to:'doctor',say:'ฮัดชิ้ว! น้ำมูกไหลแล้ว',rest:.8,face:'Ill'},
 fever:{name:'ตัวร้อนเป็นไข้',icon:'🤒',to:'doctor',say:'ตัวร้อน ๆ หนาว ๆ ไม่มีแรงเลย',rest:1,face:'Fever'},
 tummy:{name:'ปวดท้อง',icon:'😣',to:'doctor',say:'ปวดท้องจัง สงสัยกินเยอะไป',rest:.4,face:'Ache'},
 tooth:{name:'ปวดฟัน',icon:'🦷',to:'dentist',say:'ปวดฟันจังเลย กินขนมเยอะไปหน่อย',rest:0,face:'Ache'}
};
export const OPEN=[480,1320],APART=5,PASSES=3;
export const isOpen=s=>s.minute>=OPEN[0]&&s.minute<OPEN[1];
export const initialHealth=()=>({ill:'',since:0,treated:0,medicine:false,last:0,sweet:0,asked:-1});
const num=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
export function restoreHealth(v){const h=initialHealth();if(!v||typeof v!=='object')return h;h.last=num(v.last,1e6);h.sweet=num(v.sweet,1);if(ILLS[v.ill]){h.ill=v.ill;h.since=num(v.since,1e6);h.treated=num(v.treated,1e6);h.medicine=v.medicine===true;}return h;}
export const illness=s=>ILLS[s.home.health.ill]??null;
export function fallIll(s,id){if(!ILLS[id])return false;Object.assign(s.home.health,{ill:id,since:nowOf(s),treated:0,medicine:false});return true;}
export function treat(s){const h=s.home.health;if(!h.ill)return false;if(h.ill==='tooth'){h.sweet=0;getWell(s);return true;}h.treated=nowOf(s);return true;}
export function getWell(s){const h=s.home.health,was=h.ill;Object.assign(h,{ill:'',since:0,treated:0,medicine:false,last:nowOf(s)});return was;}
// Better by itself in the end, so nobody has to be at the screen for her to get well.
export function recovers(s){const h=s.home.health,i=illness(s);if(!i)return false;const now=nowOf(s);if(h.since>now)h.since=now;return h.treated?now-h.treated>=i.rest:now-h.since>=PASSES;}
// Sweet things add up until she washes; so does nothing else.
const SWEET={fridge:.10,snack:.14,'bring-treat':.05,'festive-gift':.05,'eat-out':.08,'eat-icecream':.12};
export function tasted(s,task){const h=s.home.health;if(task==='sink')h.sweet=Math.max(0,h.sweet-.12);else if(SWEET[task])h.sweet=Math.min(1,h.sweet+SWEET[task]);}
// Asked once in each hour of the day: is it today? Every cause is something one could have seen coming.
export function catches(s,random=Math.random){const h=s.home.health,hour=s.day*24+Math.floor(s.minute/60);if(h.asked===hour)return '';h.asked=hour;
 if(h.last>nowOf(s))h.last=nowOf(s);if(h.ill||!isOpen(s)||nowOf(s)-h.last<APART)return '';
 const chilly=weatherFor(s.day).rain||seasonIndex(s.day)===3,odds=[['tooth',h.sweet>=.8?.2:0],['cold',.007+(chilly&&s.home.wetFur>.1?.12:0)+(s.energy<25?.05:0)],['tummy',.003+(s.food>97?.05:0)],['fever',.004]];
 let at=random();for(const [id,n]of odds)if((at-=n)<0)return id;return '';}
