import {weatherFor,sunPhase,seasonIndex,skyMood} from './weather-state.js?v=look37';
import {SEA,SEA_SPOTS,sandAt,waterAt} from './sea-data.js?v=look37';
// A day by the sea: what there is to do, what she keeps from it, and when she wants to go there or home again. No picture in here.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
export const SHELLS=[{id:'fan',name:'หอยพัด'},{id:'spiral',name:'หอยสังข์จิ๋ว'},{id:'star',name:'ดาวทรายสีส้ม'},{id:'moon',name:'หอยขาวกลม ๆ'},{id:'pink',name:'เปลือกหอยสีชมพู'}];
export const initialSea=()=>({castle:0,stage:0,shells:{},came:0,hour:0});
export function restoreSea(v){const h=initialSea(),n=(x,max)=>Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;if(!v||typeof v!=='object')return h;h.castle=n(v.castle,1e5);h.stage=n(v.stage,CASTLE_STAGES);h.came=n(v.came,1e5);h.hour=n(v.hour,1440);for(const {id}of SHELLS)if(n(v.shells?.[id],999))h.shells[id]=n(v.shells[id],999);return h;}
export const CASTLE_STAGES=4;
// The tide takes it in the night.
export const castleStage=s=>s.home.sea.castle===s.day?s.home.sea.stage:0;
export function buildCastle(s,stage=CASTLE_STAGES){const h=s.home.sea;h.castle=s.day;h.stage=Math.min(CASTLE_STAGES,Math.max(castleStage(s),stage));}
export function findShells(s,random=Math.random){const got=[];for(let i=0;i<3;i++){const k=SHELLS[Math.floor(random()*SHELLS.length)];got.push(k);s.home.sea.shells[k.id]=Math.min(999,(s.home.sea.shells[k.id]??0)+1);}return got;}
export const shellCount=s=>Object.values(s.home?.sea?.shells??{}).reduce((a,b)=>a+b,0);
// ---- everything one can do there. `wet`: in her swimming things; `sun`: only while it is light
export const ACTS={
 swim:{name:'ทะเล',action:'เล่นน้ำทะเล',seconds:46,joy:16,energy:-7,food:-3,wet:true,sun:true,said:'น้ำทะเลเย็นสดชื่นสุด ๆ',told:'ใส่ห่วงยางเล่นคลื่นที่ทะเล'},
 castle:{name:'ปราสาททราย',action:'ก่อปราสาททราย',seconds:36,joy:11,energy:-3,sun:true,said:'ปราสาทของหนูเสร็จแล้ว!',told:'ก่อปราสาททรายที่ชายหาด'},
 shell:{name:'ริมน้ำ',action:'เดินเก็บเปลือกหอย',seconds:33,joy:9,energy:-2,sun:true,said:'ได้เปลือกหอยสวย ๆ กลับบ้านด้วย',told:'เดินเก็บเปลือกหอยริมทะเล'},
 kite:{name:'ชายหาด',action:'เล่นว่าว',seconds:34,joy:11,energy:-3,sun:true,said:'ว่าวขึ้นสูงมากเลย!',told:'เล่นว่าวที่ชายหาด'},
 lie:{name:'เก้าอี้ชายหาด',action:'นอนเล่นใต้ร่ม',seconds:38,joy:9,energy:12,said:'ฟังเสียงคลื่นแล้วสบายใจจัง',told:'นอนฟังเสียงคลื่นใต้ร่ม'},
 eat:{name:'ครัวริมเลป้าคลื่น',action:'ซื้อของกินริมหาด',seconds:24,joy:7,energy:4,food:34,said:'อร่อยจัง ขอบคุณนะป้าคลื่น',told:'กินของอร่อยที่ครัวริมเลป้าคลื่น'},
 sit:{name:'ริมทะเล',action:'นั่งดูทะเล',seconds:32,joy:10,energy:5,said:'ทะเลสวยจัง มาอีกนะ',told:'นั่งดูทะเล'},
 crab:{name:'ปูลม',action:'วิ่งไล่ปูลม',seconds:13,joy:6,energy:-1,sun:true,said:'ปูวิ่งลงรูไปแล้ว ไวมาก!',told:'วิ่งไล่ปูลมบนหาด'},
 hello:{name:'เพื่อนริมหาด',action:'ทักทายเพื่อนริมหาด',seconds:8,joy:4,social:9,sun:true,said:'มาเที่ยวเหมือนกันเลย ♡',told:'เจอเพื่อนที่ชายหาด'},
 ball:{name:'ชายหาด',action:'โยนลูกบอลชายหาด',seconds:15,joy:8,energy:-2,sun:true,said:'รับได้ทุกลูกเลย!',told:'โยนลูกบอลเล่นที่ชายหาด'},
 boat:{name:'เรือหางยาว',action:'ดูเรือหางยาว',seconds:11,joy:4,said:'ผ้าสีที่หัวเรือสวยจังเลย',told:'ดูเรือหางยาวที่ชายหาด'}};
export const FOODS=[{id:'coconut',name:'มะพร้าวน้ำหอม',icon:'🥥'},{id:'prawn',name:'กุ้งเผา',icon:'🦐'},{id:'corn',name:'ข้าวโพดปิ้ง',icon:'🌽'}];
export const wetDay=s=>skyMood(s.minute,s.day).rain>.2;
const hourOf=s=>s.minute/60;
export const seaDark=s=>sunPhase(s.minute,s.day).daylight<.12;
// Why she would rather not, or nothing.
export function actBlock(s,id){const a=ACTS[id];if(!a)return 'ไม่รู้จัก';if(wetDay(s)&&id!=='eat')return 'ฝนตกอยู่ รอฝนหยุดก่อนนะ';if(a.sun&&seaDark(s))return id==='swim'?'มืดแล้ว ไม่ลงน้ำดีกว่า':'มืดแล้ว มองไม่เห็นเลย';return '';}
// When the game is opened again she is still there only if it is the same day, and light.
export const staysAtSea=s=>s.home.sea.came===s.day&&!seaDark(s);
export const goldenHour=s=>{const {set}=sunPhase(s.minute,s.day),h=hourOf(s);return h>set-1.15&&h<set+.2;};
const did=(s,id)=>s.living.memories.some(e=>e.ref==='sea-'+id&&e.day===s.day);
export const doneToday=s=>Object.keys(ACTS).filter(id=>did(s,id));
// What next, when she is left to herself: something to eat when hungry, the sunset when there is one, then whatever she has
// not done yet; and home when she has had her day. '' means it is time to go.
export function nextAct(s,random=Math.random){
 const done=doneToday(s),tired=s.energy<30||s.home.health?.ill,{set}=sunPhase(s.minute,s.day),h=hourOf(s);
 if(s.food<45&&!done.includes('eat'))return 'eat';
 // brought here after dark, she looks at the stars first
 if(!tired&&!wetDay(s)&&s.home.sea.came===s.day&&s.home.sea.hour/60>set&&h<23)return ['sit','lie'].find(id=>!done.includes(id))??'';
 if(tired||wetDay(s)||s.food<30||h>set+.15||h<5)return '';
 if(goldenHour(s))return done.includes('sit')?'':'sit';
 const big=['swim','castle','shell','kite','lie','eat'],left=big.filter(id=>!done.includes(id)&&!actBlock(s,id)&&!(id==='swim'&&(s.energy<45||seasonIndex(s.day)===3))&&!(id==='eat'&&s.food>82));
 if(done.length>=6||!left.length)return done.includes('sit')?'':'sit';
 if(!done.length&&left.includes('swim')&&random()<.6)return 'swim';
 if(random()<.14&&!done.includes('crab'))return 'crab';if(random()<.12&&!done.includes('hello'))return 'hello';
 return left[Math.floor(random()*left.length)];
}
// On a fine day, when she is rested and fed, and has not been for a few days.
export function wantsSea(s,random=Math.random){
 const {set}=sunPhase(s.minute,s.day),h=hourOf(s);
 if(weatherFor(s.day).rain||wetDay(s)||h<8.5||h>set-1.4||s.energy<58||s.food<50||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>e.ref==='trip-sea'&&s.day-e.day<3))return false;
 return random()<(seasonIndex(s.day)===1?.16:.09);
}
// ---- one time in the water with her float ring: where she is and what holds her up, at any moment of it
export const SWIM={wade:[1.6,7.4],float:[7.4,36],back:[36,42],shake:[42,46]},CHEST=.53;
export function seaSwimAt(t){
 const {x,z}=SEA_SPOTS.swim.anchor,x0=x-SEA.x,far=-8.7;t=clamp(t,0,ACTS.swim.seconds);
 const go=ease(t,1.6,7.4),round=clamp((t-7.4)/28.6),a=ease(round,0,1)*Math.PI*2;let o={stage:t<1.6?'ring':t<7.4?'in':t<36?'float':t<42?'out':'shake'};
 const lane=t<36?mix(z,far,go):mix(far,z,ease(t,36,42));
 o.x=x0+(o.stage==='float'?1.7*Math.sin(a):0);o.z=lane+(o.stage==='float'?-.9*(1-Math.cos(a))*.5:0);
 // out to the sea, once and a half round, so that her face shows now and then, and back to the land
 o.yaw=o.stage==='float'?Math.PI+Math.PI*3*ease(round,.04,.96):o.stage==='ring'||o.stage==='in'?Math.PI:0;
 o.pace=o.stage==='in'||o.stage==='out'?1:0;return o;}
// The height of her feet: on the bottom as long as she can stand, carried by the ring where she cannot.
export const feetAt=(x,z,time)=>Math.max(sandAt(x,z),waterAt(x,z,time)-CHEST);
