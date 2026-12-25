import {weatherFor,sunPhase} from './weather-state.js?v=look35';
// The days the house is dressed up for go by the calendar on the wall of whoever is looking, not by hers.
// [name, first day, last day] as month*100+day; the new year runs over the end of one.
const DAYS=[['christmas',1201,1226],['newyear',1227,1231],['newyear',101,105],['songkran',411,417]];
export const FESTIVALS={
 christmas:{name:'คริสต์มาส',greeting:'สุขสันต์วันคริสต์มาสนะพี่ 🎄',day:d=>d===1225,act:{id:'tree',name:'ดูต้นคริสต์มาส',reason:'ไฟที่ต้นคริสต์มาสสวยจัง ขอไปดูหน่อย'}},
 newyear:{name:'ปีใหม่',greeting:'สวัสดีปีใหม่นะพี่ ♡',day:d=>d===101||d===1231,act:{id:'sparkler',name:'เล่นไฟเย็น',reason:'คืนนี้มีพลุด้วย อยากเล่นไฟเย็นจัง'}},
 songkran:{name:'สงกรานต์',greeting:'สุขสันต์วันสงกรานต์นะพี่ 💦',day:d=>d>=413&&d<=415,act:{id:'splash',name:'เล่นน้ำสงกรานต์',reason:'ร้อนจัง ไปเล่นสาดน้ำกัน'}}
};
const number=date=>(date.getMonth()+1)*100+date.getDate();
export function festivalOn(date=new Date()){const n=number(date);return DAYS.find(([,a,b])=>n>=a&&n<=b)?.[0]??'';}
export const greeting=(date=new Date())=>{const f=FESTIVALS[festivalOn(date)];return f?.day(number(date))?f.greeting:'';};
export const giftDay=date=>{const n=number(date);return n===1225||n===1226;};
// What there is to do about it at this hour of hers, and once a day is enough.
export function festiveWish(s,id,date=new Date()){
 const f=FESTIVALS[id];if(!f)return null;const done=ref=>s.living.memories.some(e=>e.ref===ref&&e.day===s.day),{daylight,hour}=sunPhase(s.minute,s.day),rain=!!weatherFor(s.day).rain;
 if(id==='christmas'){if(giftDay(date)&&!done('gift')&&hour>=7&&hour<21)return {id:'gift',name:'เปิดของขวัญ',reason:'มีของขวัญใต้ต้นคริสต์มาสด้วย!'};return !done('tree')&&hour>=17&&hour<21.5?f.act:null;}
 if(id==='newyear')return !done('sparkler')&&!rain&&daylight<.1&&hour>=18&&hour<21.5?f.act:null;
 return !done('splash')&&!rain&&hour>=11&&hour<16?f.act:null;
}
