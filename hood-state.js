import {weatherFor} from './weather-state.js?v=look43';
import {HOMES,homeOf} from './hood-data.js?v=look43';
// What the neighbours do with their day, what there is to say, and who has been to see whom.
export const initialHood=()=>({seen:{},outDay:0});
const whole=(v,top=1e6)=>Number.isFinite(v)&&v>0?Math.min(top,Math.floor(v)):0;
export function restoreHood(v){const h=initialHood();h.outDay=whole(v?.outDay);for(const {id}of HOMES){const e=v?.seen?.[id];if(whole(e?.times))h.seen[id]={times:whole(e.times),day:whole(e.day)};}return h;}
export const timesSeen=(s,id)=>s.home.hood.seen[id]?.times??0;
export function visited(s,id){const e=s.home.hood.seen[id]??={times:0,day:0};e.times++;e.day=s.day;return e.times;}
// ---- their day. Early risers and late ones differ by an hour or so; every few minutes they turn to something else.
const DAY=[[0,['sleep']],[6.5,['kitchen','stand']],[8,['garden','own','garden']],[10,['own','stroll','sit']],[12,['kitchen','sit']],[14,['own','sit','own']],[16.5,['garden','stroll','garden']],[18.5,['kitchen','sit']],[19.5,['sit','own','sit']],[21.8,['sleep']]];
const LATE={yaifai:-.6,phukan:.8,keng:-.3,rin:.5,don:0};
const INDOORS={garden:'own',stroll:'sit',park:'sit'};
// Round the track in the park before breakfast or at the end of the afternoon: not everybody, and not every day.
const jogs=(i,hour,day)=>(day+i)%2===0&&hour>=16.9&&hour<18.2||(day+i)%3===0&&hour>=6.9&&hour<7.9;
export function pastime(id,minute,day=1){const hour=(minute/60-(LATE[id]??0)+24)%24,list=(DAY.findLast(([from])=>hour>=from)??DAY[0])[1],turn=Math.floor(minute/14)+HOMES.findIndex(h=>h.id===id),what=jogs(HOMES.findIndex(h=>h.id===id),hour,day)?'park':list[turn%list.length];return weatherFor(day).rain?INDOORS[what]??what:what;}
export const asleep=(id,minute)=>pastime(id,minute)==='sleep';
// Which part of the lane they walk to, so that no two of them stand in the same place.
export const strollTo=(id,minute)=>{const i=HOMES.findIndex(h=>h.id===id),k=Math.floor(minute/14);return {x:Math.max(-6.4,Math.min(14.2,homeOf(id).x+[1.7,-1.7,3.0][(k+i)%3])),z:-12.02};};
// ---- a call on one of them, from the knock on the door to the wave at the end
export function callPlan(){return [{id:'step',seconds:4.5},{id:'hello',seconds:5.5},{id:'look',seconds:11},{id:'sit',seconds:24},{id:'own',seconds:18},{id:'bye',seconds:5}];}
export const DOING={step:'เคาะประตู',hello:'ทักทาย',look:'เดินดูในบ้าน',sit:'นั่งคุยกัน',bye:'ลากลับบ้าน'};
export const LINES={
 yaifai:{hello:'อ้าว ลาเต้มาเหรอลูก เข้ามา ๆ',look:'ไหมพรมพวกนี้ยายเก็บมาหลายปีแล้วนะ',sit:['วันนี้อากาศดี ยายเลยชงชาไว้เผื่อ','เดี๋ยวยายถักผ้าพันคอให้นะ'],own:'ค่อย ๆ สอดเข็มไป แบบนั้นแหละ',bye:'กลับดี ๆ นะลูก แวะมาอีกนะ',meet:'ไปไหนมาจ๊ะลาเต้'},
 phukan:{hello:'ลาเต้! มาพอดีเลย กำลังวาดรูปอยู่',look:'รูปบนผนังนี่เราวาดเองหมดเลยนะ',sit:['เราว่าสีส้มตอนเย็นสวยที่สุดเลย','คราวหน้าขอวาดลาเต้บ้างนะ'],own:'อยากใช้สีไหนหยิบได้เลย',bye:'ไว้มาวาดรูปกันอีกนะ',meet:'แสงตอนนี้สวยจังเลยเนอะ'},
 keng:{hello:'พี่ลาเต้! มาเล่นกัน ๆ',look:'ดูสิ รถไฟของเก่งวิ่งได้จริงด้วยนะ',sit:['เมื่อวานเก่งวิ่งเร็วกว่าลมอีก!','โตขึ้นเก่งจะเป็นคนขับรถไฟ'],own:'ปู๊น ๆ ระวังนะ รถไฟมาแล้ว!',bye:'พรุ่งนี้มาอีกนะ สัญญานะ!',meet:'พี่ลาเต้ ๆ ไปไหนอะ!'},
 rin:{hello:'สวัสดีจ้ะลาเต้ เข้ามาสิ',look:'กีตาร์ตัวนั้นเล่นมาตั้งแต่เด็กเลย',sit:['เมื่อเช้าได้ยินลาเต้ฮัมเพลงด้วย เพราะมาก','ฝนตกทีไร อยากแต่งเพลงทุกที'],own:'ร้องพร้อมกันนะ หนึ่ง สอง สาม',bye:'ไว้มาร้องเพลงกันอีกนะ',meet:'วันนี้มีเพลงติดหูไหมจ๊ะ'},
 don:{hello:'ลาเต้มาแล้วเรอะ เข้ามาดื่มน้ำก่อน',look:'ต้นนี้ลุงเลี้ยงมาตั้งแต่ใบเดียวเลยนะ',sit:['ผักหลังบ้านลาเต้งามดีนะ ลุงเห็นอยู่','ต้นไม้มันรู้นะ ว่าใครใจดีกับมัน'],own:'จับตรงกระถางนะ เดี๋ยวหนามตำ',bye:'แล้วมาใหม่นะ ลุงอยู่บ้านทั้งวัน',meet:'แปลงผักเป็นยังไงบ้างล่ะ'}};
// What they say when they come to her
export const GUEST_LINES={
 yaifai:{greet:'ยายเอาคุกกี้มาฝากด้วยนะ',sofa:'บ้านหนูอุ่นดีจังเลย',tank:'ปลาตัวนั้นว่ายสวยจริง',corner:'จัดบ้านเก่งนะเรา',bye:'ยายกลับก่อนนะลูก'},
 phukan:{greet:'แวะมาหาแรงบันดาลใจ!',sofa:'โกโก้อร่อย ขอสูตรหน่อยสิ',tank:'สีปลาตัวนี้สวยจัง อยากวาดเลย',corner:'มุมนี้น่าวาดมาก',bye:'ไปวาดรูปต่อละ ขอบคุณนะ'},
 keng:{greet:'เก่งมาแล้ว! มีอะไรเล่นบ้าง',sofa:'โกโก้! เก่งขอเพิ่มได้ไหม',tank:'ปลา ๆ ว่ายแข่งกัน!',corner:'อันนี้คืออะไรอะ สวยจัง',bye:'กลับบ้านก่อนนะ เดี๋ยวมืดก่อน'},
 rin:{greet:'ขอนั่งเล่นด้วยคนนะ',sofa:'เงียบสบายดี ฟังเสียงนกเพลินเลย',tank:'ปลาว่ายเป็นจังหวะเพลงเลยนะ',corner:'น่ารักจัง ใครจัดเหรอ',bye:'ขอบคุณสำหรับโกโก้นะ'},
 don:{greet:'ลุงมาดูว่าผักโตถึงไหนแล้ว',sofa:'อืม โกโก้นี่ชื่นใจดีนะ',tank:'เลี้ยงปลาเก่งเหมือนกันนี่เรา',corner:'บ้านน่าอยู่ดีนะ',bye:'ลุงไปรดน้ำต้นไม้ก่อนล่ะ'}};
// On a dry day, by daylight, once: more likely when she has been on her own.
export function wantsCall(s,random=Math.random){if(weatherFor(s.day).rain||s.minute<540||s.minute>1080||s.energy<40||s.food<40||s.home.health?.ill||s.home.hood.outDay===s.day)return '';if(random()>(s.social<70?.5:.16))return '';
 const awake=HOMES.filter(h=>!asleep(h.id,s.minute)).sort((a,b)=>(s.home.hood.seen[a.id]?.day??0)-(s.home.hood.seen[b.id]?.day??0));return awake[Math.floor(random()*Math.min(2,awake.length))]?.id??'';}
